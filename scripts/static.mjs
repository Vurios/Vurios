// Draws the pictures that change only when the content does, into assets/.
//
//   node scripts/static.mjs                 write assets/*.svg
//   node scripts/static.mjs --freeze 12     hold every animation at 12s (previews)
//   node scripts/static.mjs --out some/dir  write somewhere else
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { scriptsDir } from "./lib/svg.mjs";
import { setFreeze } from "./lib/anim.mjs";

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
if (opt("--freeze") != null) setFreeze(Number(opt("--freeze")));
const out = opt("--out") ?? join(scriptsDir, "..", "assets");
const only = opt("--only");

const { hero } = await import("./art/hero.mjs");
const { aboutCard } = await import("./art/about.mjs");
const { servicesCard } = await import("./art/services.mjs");
const { patchesSVG } = await import("./art/patches.mjs");
const { missionCard } = await import("./art/missions.mjs");
const { manifestSVG } = await import("./art/manifest.mjs");
const { linkButton } = await import("./art/links.mjs");
const { footer } = await import("./art/footer.mjs");
const { missions, links } = await import("./lib/content.mjs");

const jobs = {
  "hero-night.svg": () => hero("night"),
  "hero-day.svg": () => hero("day"),
  "about-night.svg": () => aboutCard("night"),
  "about-day.svg": () => aboutCard("day"),
  "services-night.svg": () => servicesCard("night"),
  "services-day.svg": () => servicesCard("day"),
  "patches.svg": () => patchesSVG(),
  "manifest-night.svg": () => manifestSVG("night"),
  "manifest-day.svg": () => manifestSVG("day"),
  "footer-night.svg": () => footer("night"),
  "footer-day.svg": () => footer("day"),
};
missions.forEach((m, i) => {
  jobs[`mission-${m.slug}-night.svg`] = () => missionCard("night", i);
  jobs[`mission-${m.slug}-day.svg`] = () => missionCard("day", i);
});
for (const l of links) {
  jobs[`link-${l.id}-night.svg`] = () => linkButton("night", l.id);
  jobs[`link-${l.id}-day.svg`] = () => linkButton("day", l.id);
}

mkdirSync(out, { recursive: true });
for (const [file, draw] of Object.entries(jobs)) {
  if (only && !file.includes(only)) continue;
  const svg = draw();
  writeFileSync(join(out, file), svg);
  console.log(`${file.padEnd(28)} ${(svg.length / 1024).toFixed(1)} KB`);
}
