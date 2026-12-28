interface AnalyticsWindow extends Window {
  __trackingInitialized?: boolean;
  gtag?: (...args: unknown[]) => void;
}

const win = window as AnalyticsWindow;

if (!win.__trackingInitialized) {
  win.__trackingInitialized = true;

  win.dataLayer = win.dataLayer || [];
  win.gtag =
    win.gtag ||
    function (...args: unknown[]) {
      (win.dataLayer as unknown[]).push(args);
    };

  const trackEvent = (eventName: string, params: Record<string, unknown>) => {
    win.gtag?.("event", eventName, params);
  };

  // --- Scroll Milestone Tracking ---
  const milestones = [25, 50, 75, 90];
  const trackedMilestones = new Set<number>();

  document.addEventListener("astro:page-load", () => {
    trackedMilestones.clear();
  });

  window.addEventListener(
    "scroll",
    () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight <= 0) return;

      const scrollPercent = Math.round((window.scrollY / scrollHeight) * 100);

      milestones.forEach((m) => {
        if (scrollPercent >= m && !trackedMilestones.has(m)) {
          trackedMilestones.add(m);
          trackEvent("scroll", {
            percent_scrolled: m,
          });
        }
      });
    },
    { passive: true },
  );

  // --- Global Click & Portfolio Event Tracking ---
  document.addEventListener("click", (e) => {
    const targetEl = e.target instanceof Element ? e.target.closest("button, a") : null;
    if (!targetEl) return;

    const anchor = targetEl instanceof HTMLAnchorElement ? targetEl : null;
    const label =
      targetEl.textContent?.trim() ||
      targetEl.getAttribute("aria-label") ||
      targetEl.getAttribute("title") ||
      "unlabeled";
    const type = targetEl.tagName.toLowerCase();
    const isHttpLink =
      Boolean(anchor?.href) && (anchor?.protocol === "http:" || anchor?.protocol === "https:");
    const isOutbound =
      Boolean(anchor) && isHttpLink && !anchor.href.includes(window.location.hostname);

    trackEvent("ui_click", {
      element_type: type,
      element_text: label,
      element_url: anchor?.href || null,
      element_id: targetEl.id || null,
      outbound: isOutbound,
    });

    const lang = document.documentElement.lang || "en";
    if (targetEl.matches("[data-resume-download]")) {
      trackEvent("resume_download", { lang, link_url: anchor?.href ?? null });
    } else if (targetEl.matches("[data-lang-switch]")) {
      const toLang = targetEl.getAttribute("href")?.includes("/id") ? "id" : "en";
      trackEvent("language_switch", { from_lang: lang, to_lang: toLang });
    } else if (targetEl.matches("[data-social-link]")) {
      trackEvent("social_click", {
        network: targetEl.getAttribute("data-social-link"),
        link_url: anchor?.href ?? null,
      });
    } else if (targetEl.matches("[data-nav-section]")) {
      trackEvent("section_nav", {
        section: targetEl.getAttribute("data-nav-section"),
        lang,
      });
    } else if (isOutbound && anchor) {
      trackEvent("outbound_click", {
        link_text: label,
        link_url: anchor.href,
      });
    }
  });

  // --- Core Web Vitals: Largest Contentful Paint (LCP) ---
  if (
    "PerformanceObserver" in window &&
    PerformanceObserver.supportedEntryTypes?.includes("largest-contentful-paint")
  ) {
    let lastLcpEntry: (PerformanceEntry & { element?: Element | null }) | null = null;
    let lcpReported = false;

    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      if (entries.length > 0) {
        lastLcpEntry = entries[entries.length - 1] as PerformanceEntry & {
          element?: Element | null;
        };
      }
    });

    const reportLcp = () => {
      if (lcpReported || !lastLcpEntry) return;
      lcpReported = true;
      lcpObserver.disconnect();

      const value = Math.round(lastLcpEntry.startTime);
      const rating: "good" | "needs-improvement" | "poor" =
        value <= 2500 ? "good" : value <= 4000 ? "needs-improvement" : "poor";
      const el = lastLcpEntry.element;
      const element = el ? el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") : "unknown";

      win.__lcpMetric = { value, rating, element };
      trackEvent("web_vitals", {
        metric_name: "LCP",
        metric_value: value,
        metric_rating: rating,
        lcp_element: element,
      });
    };

    try {
      lcpObserver.observe({ type: "largest-contentful-paint", buffered: true });

      if (document.readyState === "complete") {
        requestAnimationFrame(reportLcp);
      } else {
        window.addEventListener("load", () => requestAnimationFrame(reportLcp), {
          once: true,
        });
      }

      window.addEventListener("keydown", reportLcp, { once: true, capture: true });
      window.addEventListener("pointerdown", reportLcp, { once: true, capture: true });
      window.addEventListener("pagehide", reportLcp, { once: true });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
          reportLcp();
        }
      });
    } catch {
      // Ignore unsupported observer options in older browsers
    }
  }
}
