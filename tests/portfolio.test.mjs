import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ui } from "../src/i18n/ui.ts";
import { computeLanguageShares, extractRepoSlug } from "../src/lib/github.ts";
import {
  calculateYearsOfExperience,
  formatMonthYear,
  groupWorkByCompany,
} from "../src/lib/resume.ts";

test("i18n en and id dictionaries have identical keys", () => {
  const enKeys = Object.keys(ui.en).sort();
  const idKeys = Object.keys(ui.id).sort();
  assert.deepEqual(idKeys, enKeys);
});

test("en and id resume JSONs have matching work and project counts", () => {
  const en = JSON.parse(
    readFileSync(new URL("../src/data/resume/en.json", import.meta.url), "utf8"),
  );
  const id = JSON.parse(
    readFileSync(new URL("../src/data/resume/id.json", import.meta.url), "utf8"),
  );

  assert.equal(en.work.length, id.work.length);
  assert.equal(en.projects.length, id.projects.length);
  assert.ok(en.work.every((job) => !Number.isNaN(Date.parse(job.startDate))));
});

test("calculateYearsOfExperience returns non-negative integer years", () => {
  const en = JSON.parse(
    readFileSync(new URL("../src/data/resume/en.json", import.meta.url), "utf8"),
  );
  const years = calculateYearsOfExperience(en.work);

  assert.equal(calculateYearsOfExperience([]), 0);
  assert.ok(Number.isInteger(years));
  assert.ok(years >= 1);
});

test("groupWorkByCompany groups roles by company and aggregates skills", () => {
  const grouped = groupWorkByCompany([
    {
      name: "Acme Corp",
      position: "Senior Engineer",
      startDate: "2023-01-01",
      endDate: null,
      summary: "Leading frontend",
      highlights: ["Shipped v2"],
      skills: ["Vue", "TypeScript"],
    },
    {
      name: "Acme Corp",
      position: "Engineer",
      startDate: "2021-06-01",
      endDate: "2022-12-31",
      summary: "Built core UI",
      highlights: [],
      skills: ["TypeScript", "Astro"],
    },
  ]);

  assert.equal(grouped.length, 1);
  assert.equal(grouped[0].roles.length, 2);
  assert.equal(grouped[0].startDate, "2021-06-01");
  assert.equal(grouped[0].endDate, "");
  assert.equal(grouped[0].hasHighlights, true);
  assert.deepEqual(grouped[0].allSkills, ["Vue", "TypeScript", "Astro"]);
});

test("formatMonthYear formats dates in UTC without shifting months", () => {
  assert.equal(formatMonthYear("2025-11-01", "en"), "Nov 2025");
  assert.equal(formatMonthYear("2025-01-01", "en"), "Jan 2025");
});

test("computeLanguageShares normalizes percentages to 100 and handles empty input", () => {
  assert.deepEqual(computeLanguageShares(new Map()), []);

  const shares = computeLanguageShares(
    new Map([
      ["TypeScript", 500],
      ["Go", 300],
      ["Vue", 200],
    ]),
  );

  assert.equal(shares.length, 3);
  assert.equal(shares[0].name, "TypeScript");
  assert.equal(
    shares.reduce((sum, item) => sum + item.percent, 0),
    100,
  );

  const skewed = computeLanguageShares(
    new Map([
      ["TypeScript", 40],
      ["Vue", 40],
      ["Go", 40],
      ["CSS", 1],
      ["Shell", 1],
    ]),
  );
  assert.equal(
    skewed.reduce((sum, item) => sum + item.percent, 0),
    100,
  );
});

test("extractRepoSlug parses github.com, github.io, and rejects non-repo URLs", () => {
  const cases = [
    ["https://github.com/deanufriana/sistem_skripsi", "sistem_skripsi"],
    ["https://github.com/deanufriana/MyRepo/tree/main", "myrepo"],
    ["https://deanufriana.github.io/resume-lab/", "resume-lab"],
    ["https://tunaique.app", null],
    ["not-a-url", null],
  ];

  for (const [url, expected] of cases) {
    assert.equal(extractRepoSlug(url), expected, `Failed for ${url}`);
  }
});
