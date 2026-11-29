// Mission patches: one embroidered patch per honour, the way a crew wears
// them. Transparent background, so the same file works on light and dark.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, measure } from "../lib/svg.mjs";
import { anim, reducedMotion } from "../lib/anim.mjs";
import { patches as PATCHES } from "../lib/content.mjs";

const W = 1000;
const H = 300;

const ICONS = {
  moon: art(`
    ................
    .....MMMM.......
    ...MMMMM........
    ..MMMM......R...
    .MMMM......RRR..
    .MMM.......RWR..
    MMMM.......RRR..
    MMMM......RRRRR.
    MMMM......R.R.R.
    MMMM........F...
    .MMMM.......F...
    .MMMMM..........
    ..MMMMMM....MMMM
    ...MMMMMMMMMMMM.
    .....MMMMMMMM...
    ................
  `),
  volcano: art(`
    ................
    ......SS.SS.....
    .....SSSSSSS....
    ......SSSSS.....
    .......LL.......
    .......VV.......
    ......VLVV......
    .....VVLVVV.....
    ....VVVVLVVV....
    ...VVVVVVVVVV...
    ..VVVVVVVVVVVV..
    .VVVVVVVVVVVVVV.
    VVVVVVVVVVVVVVVV
    ................
  `),
  pin: art(`
    .....PPPPPP.....
    ....PPPPPPPP....
    ...PPPPWWPPPP...
    ...PPPWWWWPPP...
    ...PPPWWWWPPP...
    ...PPPPWWPPPP...
    ....PPPPPPPP....
    .....PPPPPP.....
    ......PPPP......
    .......PP.......
    ................
    ..A.........A...
    .AAA.......AAA..
    ..A.........A...
  `),
  star: art(`
    L..............L
    LL.....YY.....LL
    .L....YYYY....L.
    LL..YYYYYYYY..LL
    .L...YYYYYY...L.
    LL...YYYYYY...LL
    .L..YYY..YYY..L.
    .LL.YY....YY.LL.
    ..LL........LL..
    ...LLL....LLL...
    .....LLLLLL.....
  `),
};

const STYLES = [
  { field: "#13205a", border: "#e3b04b", edge: "#a87a22", thread: "#f7e9bf", banner: "#e3b04b", bannerInk: "#13205a",
    colors: { M: "#f3e7c2", R: "#e8ecff", W: "#5aa0ff", F: "#ff8a3d" } },
  { field: "#6a1d1d", border: "#c98a4b", edge: "#8e5726", thread: "#ffe3c2", banner: "#c98a4b", bannerInk: "#3d0f0f",
    colors: { S: "#d9c7c2", L: "#ffb347", V: "#2d0c0c" } },
  { field: "#0f4040", border: "#c4ccdb", edge: "#8590a6", thread: "#dbfff4", banner: "#c4ccdb", bannerInk: "#0b2f2f",
    colors: { P: "#5ef2c4", W: "#0f4040", A: "#fff2a8" } },
  { field: "#2b2157", border: "#e3b04b", edge: "#a87a22", thread: "#fff2cc", banner: "#e3b04b", bannerInk: "#2b2157",
    colors: { Y: "#ffd25e", L: "#8fd18b" } },
];

function patch(p, s, i) {
  const id = `p${i}`;
  const { top, bottom } = p;
  const icon = ICONS[p.icon];
  const px = new Pixels(16, 16);
  px.sprite(0, 0, icon, s.colors);
  const iconSize = 4;
  const iconW = icon[0].length * iconSize;
  const iconH = icon.length * iconSize;
  const bannerText = p.banner;
  const bw = Math.max(150, measure(bannerText, 14) + bannerText.length * 1.2 + 40);
  const by = 12;
  return (
    `<g filter="url(#shadow)">` +
    // merrowed border: a thick dashed stroke reads as overlock stitching
    `<circle r="112" fill="${s.border}"/>` +
    `<circle r="107" fill="none" stroke="${s.edge}" stroke-width="9" stroke-dasharray="1.3 2.1" opacity=".55"/>` +
    `<circle r="100" fill="${s.field}"/>` +
    `<circle r="100" fill="url(#twill)"/>` +
    `<circle r="95" fill="none" stroke="${s.thread}" stroke-width="1.6" stroke-dasharray="5 4" opacity=".7"/>` +
    `<path id="${id}t" d="M-80 0A80 80 0 0 1 80 0" fill="none"/>` +
    `<path id="${id}b" d="M-90 0A90 90 0 0 0 90 0" fill="none"/>` +
    `<text class="m" font-size="12.5" letter-spacing="1.2" fill="${s.thread}" text-anchor="middle"><textPath href="#${id}t" startOffset="50%">${esc(top)}</textPath></text>` +
    `<text class="m" font-size="12" letter-spacing="1.2" fill="${s.thread}" text-anchor="middle"><textPath href="#${id}b" startOffset="50%">${esc(bottom)}</textPath></text>` +
    `<g shape-rendering="crispEdges">${px.toSVG(iconSize, { x: -iconW / 2, y: -iconH / 2 - 30 })}</g>` +
    // the banner across the lower third, tails folded behind
    `<path d="M${-bw / 2 - 26} ${by + 6}h30v26h-30l10-13z" fill="${s.edge}"/>` +
    `<path d="M${bw / 2 + 26} ${by + 6}h-30v26h30l-10-13z" fill="${s.edge}"/>` +
    `<rect x="${-bw / 2}" y="${by}" width="${bw}" height="30" rx="3" fill="${s.banner}"/>` +
    `<rect x="${-bw / 2 + 4}" y="${by + 4}" width="${bw - 8}" height="22" rx="2" fill="none" stroke="${s.bannerInk}" stroke-width="1" stroke-dasharray="3 3" opacity=".45"/>` +
    `<text class="m" y="${by + 20}" text-anchor="middle" font-size="14" letter-spacing="1.2" fill="${s.bannerInk}">${esc(bannerText)}</text>` +
    `</g>` +
    // a glint that sweeps across now and then
    `<g clip-path="url(#clip-patch)"><g style="${anim("shine", 9, { delay: i * 2.2 - 9, timing: "ease-in-out" })}"><rect x="-40" y="-140" width="26" height="280" fill="#fff" opacity=".18" transform="rotate(24)"/></g></g>`
  );
}

export function patchesSVG() {
  const tilt = [-5, 3, -3, 5];
  const css = [
    `@keyframes sway{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}`,
    `@keyframes shine{0%{transform:translateX(-200px)}35%,100%{transform:translateX(220px)}}`,
  ];
  const body = PATCHES.map((p, i) => {
    const cx = 128 + i * 248;
    return `<g transform="translate(${cx} 150) rotate(${tilt[i]})"><g style="${anim("sway", 6 + i * 0.9, { delay: -i * 1.7, timing: "ease-in-out" })}">${patch(p, STYLES[i], i)}</g></g>`;
  }).join("");
  return svgDoc({
    width: W,
    height: H,
    title: "Mission patches",
    desc: PATCHES.map((p) => `${p.top}: ${p.banner}, ${p.bottom}.`).join(" "),
    css: fontCSS(["mono"]) + css.join("") + reducedMotion,
    defs:
      `<filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".35"/></filter>` +
      `<pattern id="twill" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="#fff" opacity=".05"/></pattern>` +
      `<clipPath id="clip-patch"><circle r="112"/></clipPath>`,
    body,
  });
}
