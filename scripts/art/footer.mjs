// The sign-off: Kuro asleep on a crescent moon (or a cloud, by day), and an
// invitation to drop an idea in the mailbox. The README links it to email.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, rng, measure } from "../lib/svg.mjs";
import { anim, reducedMotion } from "../lib/anim.mjs";
import { THEME } from "../lib/theme.mjs";
import { kuroSymbols, ACTS } from "../lib/kuro.mjs";
import { contact } from "../lib/content.mjs";

const W = 1000;
const H = 168;

const CRESCENT = art(`
  ..........MMMM.......
  ......MMMMMM.........
  ....MMMMMM...........
  ...MMMMM.............
  ..MMMMM..............
  .MMMMM...............
  .MMMMM...............
  MMMMMM...............
  MMMMMM..............M
  MMMMMMM............MM
  .MMMMMMM..........MM.
  .MMMMMMMMM.....MMMMM.
  ..MMMMMMMMMMMMMMMMM..
  ....MMMMMMMMMMMMMM...
  ......MMMMMMMMMM.....
`);

const CLOUD = art(`
  ........WWWWW..........
  .....WWWWWWWWWW..WWW...
  ...WWWWWWWWWWWWWWWWWW..
  .WWWWWWWWWWWWWWWWWWWWW.
  WWWWWWWWWWWWWWWWWWWWWWW
  .SSSSSSSSSSSSSSSSSSSSS.
`);

export function footer(mode) {
  const t = THEME[mode];
  const night = mode === "night";
  const r = rng(31);
  let dots = "";
  for (let i = 0; i < 40; i++) {
    const x = Math.round(r() * (W - 60)) + 30;
    const y = Math.round(r() * (H - 40)) + 20;
    if (x < 260) continue;
    dots += `<rect x="${x}" y="${y}" width="2" height="2" fill="${night ? t.dust : t.line2}"/>`;
  }
  const bed = new Pixels(23, 15);
  if (night) bed.sprite(0, 0, CRESCENT, { M: "#efe6c8" });
  else bed.sprite(0, 2, CLOUD, { W: "#d6eaf8", S: "#b3d3ec" });
  const [s0, s1] = ACTS.sleep;
  const css =
    `@keyframes s0{0%{opacity:1}50%{opacity:0}}@keyframes s1{0%{opacity:0}50%{opacity:1}}` +
    `@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`;
  const lines = [
    "GOT AN IDEA? DROP IT IN THE MAILBOX.",
    night ? "Kuro is on night watch. Write me a few lines and let's build it." : "Kuro is napping in the sun. Write me a few lines and let's build it.",
  ];
  if (measure(lines[1], 16, "sans") > W - 330) throw new Error("footer line too long");
  return svgDoc({
    width: W,
    height: H,
    title: "Got an idea?",
    desc: `${lines[0]} ${lines[1]} ${contact.email}, kim-deguzman.vercel.app`,
    css: fontCSS(["mono", "sans"]) + css + reducedMotion,
    defs: kuroSymbols("f", { rim: night ? "#3e4a96" : null, cells: ACTS.sleep }),
    body:
      `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" fill="${t.bg}" stroke="${t.line}" stroke-width="1.5"/>` +
      dots +
      `<g style="${anim("bob", 5, { timing: "ease-in-out" })}">` +
      `<g shape-rendering="crispEdges">${bed.toSVG(6, { x: 46, y: 50 })}</g>` +
      `<g transform="translate(${night ? 84 : 78} ${night ? 0 : 6})">` +
      `<use href="#f-${s0.replace(",", "-")}" width="96" height="96" y="10" style="${anim("s0", 1.6, { timing: "step-end" })}"/>` +
      `<use href="#f-${s1.replace(",", "-")}" width="96" height="96" y="10" style="opacity:0;${anim("s1", 1.6, { timing: "step-end" })}"/>` +
      `</g></g>` +
      `<text class="m" x="300" y="66" font-size="18" letter-spacing="2" fill="${t.ink}">${esc(lines[0])}</text>` +
      `<text class="s" x="300" y="98" font-size="16" fill="${t.mute}">${esc(lines[1])}</text>` +
      `<text class="m" x="300" y="132" font-size="12.5" letter-spacing="2" fill="${t.accent}">${esc(contact.email.toUpperCase())} ↗  ·  KIM-DEGUZMAN.VERCEL.APP</text>`,
  });
}
