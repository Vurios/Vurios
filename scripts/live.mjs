// Draws the pictures that change every day: telemetry and the sky.
// Run by .github/workflows/sky.yml each morning; the results are pushed to
// the `output` branch, which the README links to.
//
//   GITHUB_TOKEN=... node scripts/live.mjs [--out dist] [--freeze 12]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { scriptsDir } from "./lib/svg.mjs";
import { setFreeze } from "./lib/anim.mjs";
import { githubStats } from "./lib/github.mjs";
import { portfolioRecord } from "./lib/portfolio.mjs";

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
if (opt("--freeze") != null) setFreeze(Number(opt("--freeze")));
const out = opt("--out") ?? join(scriptsDir, "..", "dist");
const login = process.env.PROFILE_LOGIN ?? "Vurios";
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.error("Set GITHUB_TOKEN (in Actions it is provided; locally: GITHUB_TOKEN=$(gh auth token)).");
  process.exit(1);
}

const { telemetry } = await import("./art/telemetry.mjs");
const { sky } = await import("./art/sky.mjs");

const [gh, record] = await Promise.all([githubStats(login, token), portfolioRecord()]);
const now = new Date();

mkdirSync(out, { recursive: true });
const files = {
  "telemetry-night.svg": telemetry("night", { record, gh, now }),
  "telemetry-day.svg": telemetry("day", { record, gh, now }),
  "sky-night.svg": sky("night", { gh }),
  "sky-day.svg": sky("day", { gh }),
};
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(out, name), svg);
  console.log(`${name.padEnd(24)} ${(svg.length / 1024).toFixed(1)} KB`);
}
const { weeks, ...summary } = gh;
writeFileSync(join(out, "stats.json"), JSON.stringify({ at: now.toISOString(), portfolio: record, github: summary }, null, 2) + "\n");
console.log(`portfolio numbers: ${record.source}; ${gh.total} contributions (${gh.private} private); ${gh.publicRepos} public repos`);
