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
const { pad, button, tail, BUTTON } = await import("./art/foot.mjs");
const { keyboardSVG } = await import("./art/keyboard.mjs");
const { linkButton } = await import("./art/links.mjs");
const { footer } = await import("./art/footer.mjs");
const { missions, links, contact } = await import("./lib/content.mjs");

const jobs = {
  "hero-night.svg": () => hero("night"),
  "hero-day.svg": () => hero("day"),
  "about-night.svg": () => aboutCard("night"),
  "about-day.svg": () => aboutCard("day"),
  "services-night.svg": () => servicesCard("night"),
  "services-day.svg": () => servicesCard("day"),
  "patches.svg": () => patchesSVG(),
  "keyboard-night.svg": () => keyboardSVG("night"),
  "keyboard-day.svg": () => keyboardSVG("day"),
  "footer-night.svg": () => footer("night"),
  "footer-day.svg": () => footer("day"),
};
// The rows with buttons in them: blank edge, button, tail (see art/foot.mjs).
const EDGE = 32;
const WIDE = 300; // the sign-off's button sits under its words
for (const mode of ["night", "day"]) {
  missions.forEach((m, i) => {
    jobs[`mission-${m.slug}-${mode}.svg`] = () => missionCard(mode, i);
    jobs[`button-${m.slug}-${mode}.svg`] = () => button(mode, m.cta);
    jobs[`tail-${m.slug}-${mode}.svg`] = () => tail(mode, EDGE + BUTTON, { tools: m.stack, from: EDGE + BUTTON + 30 });
  });
  jobs[`edge-${mode}.svg`] = () => pad(mode, EDGE);
  jobs[`edge-wide-${mode}.svg`] = () => pad(mode, WIDE);
  jobs[`button-start-${mode}.svg`] = () => button(mode, "START A PROJECT");
  jobs[`button-email-${mode}.svg`] = () => button(mode, "EMAIL ME");
  jobs[`tail-start-${mode}.svg`] = () => tail(mode, EDGE + BUTTON, { text: contact.email, from: EDGE + BUTTON + 24 });
  jobs[`tail-email-${mode}.svg`] = () => tail(mode, WIDE + BUTTON, { text: contact.email, from: WIDE + BUTTON + 24 });
}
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
