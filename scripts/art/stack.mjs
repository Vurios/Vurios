// The tech stack: four plain shelves in the workshop, one per kind of tool.
// Nothing moves and nothing glows; a logo, its name, and the shelf it is on.
import { svgDoc, fontCSS, esc, n2, measure, readJSON } from "../lib/svg.mjs";
import { THEME, brand } from "../lib/theme.mjs";
import { shelves } from "../lib/content.mjs";

const W = 1000;
const TOP = 74;
const ROW = 112;
const X = 184; // where the shelves start; the names of the shelves stand left of it
const END = W - 32;
const ICON = 44;
const icons = readJSON("data/icons.json").icons;

const WOOD = {
  night: { top: "#c98a55", face: "#8a5638", under: "#4a2d22" },
  day: { top: "#e0b07c", face: "#b87a4a", under: "#8a5638" },
};

export function stack(mode) {
  const t = THEME[mode];
  const w = WOOD[mode];
  const H = TOP + shelves.length * ROW + 2;
  let body =
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" fill="${t.bg}" stroke="${t.line}" stroke-width="1.5"/>` +
    `<text class="m" x="32" y="42" font-size="13" letter-spacing="2.4" fill="${t.accent}">TECH STACK &amp; TOOLS</text>`;
  shelves.forEach((s, i) => {
    const y = TOP + i * ROW; // the top of the logos
    const plank = y + ICON + 6;
    s.title.forEach((line, j) => {
      const mid = y + ICON / 2 + 5 + (j - (s.title.length - 1) / 2) * 20;
      body += `<text class="m" x="32" y="${mid}" font-size="15" letter-spacing=".6" fill="${t.ink}">${esc(line)}</text>`;
    });
    body +=
      `<g shape-rendering="crispEdges"><rect x="${X}" y="${plank}" width="${END - X}" height="2" fill="${w.top}"/>` +
      `<rect x="${X}" y="${plank + 2}" width="${END - X}" height="5" fill="${w.face}"/>` +
      `<rect x="${X}" y="${plank + 7}" width="${END - X}" height="2" fill="${w.under}"/></g>`;
    const cell = (END - X) / s.tools.length;
    s.tools.forEach((tool, j) => {
      const cx = X + cell * (j + 0.5);
      const icon = icons[tool.icon];
      if (measure(tool.name, 12.5) > cell - 2) throw new Error(`stack: "${tool.name}" is too wide for its place`);
      body +=
        `<g transform="translate(${n2(cx - ICON / 2)} ${y}) scale(${n2(ICON / 24)})" fill="${brand(icon, tool.icon, t)}"><path d="${icon.d}"/></g>` +
        `<text class="m" x="${n2(cx)}" y="${plank + 28}" text-anchor="middle" font-size="12.5" fill="${t.ink}">${esc(tool.name)}</text>`;
    });
  });
  return svgDoc({
    width: W,
    height: H,
    title: "Tech stack and tools",
    desc: shelves.map((s) => `${s.title.join(" ").toLowerCase()}: ${s.tools.map((k) => k.name).join(", ")}.`).join(" "),
    css: fontCSS(["mono"]),
    body,
  });
}
