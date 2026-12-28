export interface GitHubRepoMeta {
  name: string;
  description: string | null;
  htmlUrl: string;
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string;
}

export interface GitHubLanguageShare {
  name: string;
  count: number;
  percent: number;
  color: string;
}

export interface GitHubPortfolioData {
  repos: Record<string, GitHubRepoMeta>;
  latestPush: GitHubRepoMeta | null;
  languages: GitHubLanguageShare[];
  recentRepos: GitHubRepoMeta[];
}

interface RawGitHubRepo {
  name: string;
  description: string | null;
  html_url: string;
  fork: boolean;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  languages_url: string;
  pushed_at: string;
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  Vue: "#41b883",
  JavaScript: "#eab308",
  Go: "#00add8",
  Dart: "#00b4ab",
  PHP: "#777bb4",
  HTML: "#e34c26",
  CSS: "#563d7c",
  SCSS: "#c6538c",
  Astro: "#ff5d01",
  Shell: "#89e051",
  Python: "#3572a5",
  Java: "#b07219",
  Kotlin: "#a97bff",
  Dockerfile: "#384d54",
};

const EMPTY_DATA: GitHubPortfolioData = {
  repos: {},
  latestPush: null,
  languages: [],
  recentRepos: [],
};

const cache = new Map<string, Promise<GitHubPortfolioData>>();

export function fetchGitHubPortfolioData(username = "deanufriana"): Promise<GitHubPortfolioData> {
  const existing = cache.get(username);
  if (existing) return existing;

  const task = loadGitHubData(username);
  cache.set(username, task);
  return task;
}

function toRepoMeta(repo: RawGitHubRepo): GitHubRepoMeta {
  return {
    name: repo.name,
    description: repo.description,
    htmlUrl: repo.html_url,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    language: repo.language,
    pushedAt: repo.pushed_at,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRawGitHubRepo(value: unknown): value is RawGitHubRepo {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    (typeof value.description === "string" || value.description === null) &&
    typeof value.html_url === "string" &&
    typeof value.fork === "boolean" &&
    typeof value.stargazers_count === "number" &&
    typeof value.forks_count === "number" &&
    (typeof value.language === "string" || value.language === null) &&
    typeof value.languages_url === "string" &&
    typeof value.pushed_at === "string"
  );
}

async function fetchRepoByteCounts(
  repos: RawGitHubRepo[],
  headers: Record<string, string>,
): Promise<Map<string, number>> {
  const byteTotals = new Map<string, number>();
  const targets = repos.slice(0, 10);

  const results = await Promise.allSettled(
    targets.map(async (repo) => {
      const res = await fetch(repo.languages_url, {
        headers,
        signal: AbortSignal.timeout(4000),
      });
      if (!res.ok) return null;
      const data: unknown = await res.json();
      return isRecord(data) ? data : null;
    }),
  );

  for (const result of results) {
    if (result.status !== "fulfilled" || !result.value) continue;
    for (const [lang, bytes] of Object.entries(result.value)) {
      if (typeof bytes === "number" && bytes > 0) {
        byteTotals.set(lang, (byteTotals.get(lang) ?? 0) + bytes);
      }
    }
  }

  return byteTotals;
}

export function extractRepoSlug(url: string): string | null {
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parsed.hostname.includes("github.com") && parts[1]) {
      return parts[1].toLowerCase();
    }
    if (parsed.hostname.endsWith("github.io") && parts[0]) {
      return parts[0].toLowerCase();
    }
    return null;
  } catch {
    return null;
  }
}

export function computeLanguageShares(weightSource: Map<string, number>): GitHubLanguageShare[] {
  const topLangs = Array.from(weightSource.entries())
    .filter(([, weight]) => weight > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (topLangs.length === 0) return [];

  const total = topLangs.reduce((sum, [, weight]) => sum + weight, 0);
  const raw = topLangs.map(([name, count], idx) => {
    const exact = (count / total) * 100;
    const floor = Math.floor(exact);
    return {
      name,
      count,
      idx,
      percent: floor,
      remainder: exact - floor,
    };
  });

  const remaining = 100 - raw.reduce((sum, item) => sum + item.percent, 0);
  const byRemainder = [...raw].sort((a, b) => b.remainder - a.remainder || a.idx - b.idx);
  for (let i = 0; i < remaining; i++) {
    const entry = byRemainder[i];
    if (entry) entry.percent += 1;
  }

  return raw.map(({ name, count, percent }) => ({
    name,
    count,
    percent,
    color: LANGUAGE_COLORS[name] ?? "#64748b",
  }));
}

async function loadGitHubData(username: string): Promise<GitHubPortfolioData> {
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "deanufriana-portfolio",
    };

    const token = typeof process !== "undefined" ? process.env?.GITHUB_TOKEN : undefined;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed&type=owner`,
      {
        headers,
        signal: AbortSignal.timeout(5000),
      },
    );

    if (!response.ok) {
      console.warn(`[github] Failed to fetch repos for ${username}: HTTP ${response.status}`);
      return EMPTY_DATA;
    }

    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) return EMPTY_DATA;

    const ownedRepos = payload.filter(isRawGitHubRepo).filter((repo) => !repo.fork);
    if (ownedRepos.length === 0) return EMPTY_DATA;

    const repos: Record<string, GitHubRepoMeta> = {};
    const primaryLangCounts = new Map<string, number>();

    for (const repo of ownedRepos) {
      repos[repo.name.toLowerCase()] = toRepoMeta(repo);
      if (repo.language) {
        primaryLangCounts.set(repo.language, (primaryLangCounts.get(repo.language) ?? 0) + 1);
      }
    }

    const firstRepo = ownedRepos[0];
    if (!firstRepo) return EMPTY_DATA;

    const latestPush = toRepoMeta(firstRepo);
    const recentRepos = ownedRepos
      .filter((repo) => repo.name.toLowerCase() !== username.toLowerCase())
      .slice(0, 8)
      .map(toRepoMeta);

    const byteTotals = await fetchRepoByteCounts(ownedRepos, headers);
    const weightSource = byteTotals.size > 0 ? byteTotals : primaryLangCounts;
    const languages = computeLanguageShares(weightSource);

    return {
      repos,
      latestPush,
      languages,
      recentRepos,
    };
  } catch (error) {
    console.warn(`[github] Failed to load portfolio data for ${username}:`, error);
    return EMPTY_DATA;
  }
}
