// One card per project: its little world across the top (see scenes.mjs),
// then its name and what it does. The button under it is a picture of its
// own (see foot.mjs), so that only the button is a link.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, measure, wrap } from "../lib/svg.mjs";
import { reducedMotion } from "../lib/anim.mjs";
import { THEME } from "../lib/theme.mjs";
import { missions } from "../lib/content.mjs";
import { scene, SCENE } from "./scenes.mjs";
import { topEdge } from "./foot.mjs";

const W = SCENE.w;
const H = SCENE.h + 108;
export const COLUMN = 500; // where the right column starts, also in the row below

const MEDAL = art(`
  .RR...RR.
  ..RR.RR..
  ...RRR...
  ..YYYYY..
  .YYHYYYY.
  .YHYYYYY.
  .YYYYYYY.
  ..YYYYY..
`);

export function missionCard(mode, index) {
  const t = THEME[mode];
  const m = missions[index];
  const night = mode === "night";
  const y = SCENE.h;
  const x = 32;
  const room = COLUMN - x - 24;

  // what it won, or what it is; then the name
  const over = m.award ?? m.kind;
  const ox = m.award ? x + 26 : x;
  if (measure(over, 12) + over.length * 1 + ox - x > room + 12) throw new Error(`mission ${m.slug}: "${over}" is too wide`);
  let text = `<text class="m" x="${ox}" y="${y + 38}" font-size="12" letter-spacing="1" fill="${m.award ? t.accent : t.mute}">${esc(over)}</text>`;
  if (m.award) {
    const px = new Pixels(9, 8);
    px.sprite(0, 0, MEDAL, { R: night ? "#5aa0ff" : "#2f5fbf", Y: night ? "#ffc861" : "#d99a1e", H: "#fff6d6" });
    text += `<g shape-rendering="crispEdges">${px.toSVG(2, { x, y: y + 24 })}</g>`;
  }
  const name = m.name.toUpperCase();
  let size = 38;
  while (measure(name, size) > room) size--;
  text += `<text class="m" x="${x}" y="${y + 80}" font-size="${size}" fill="${t.ink}">${esc(name)}</text>`;

  const lines = wrap(m.line, 18, W - COLUMN - 32, "sans");
  if (lines.length > 3) throw new Error(`mission ${m.slug}: the brief runs to ${lines.length} lines`);
  const first = y + 41 + (3 - lines.length) * 8;
  lines.forEach((l, i) => {
    text += `<text class="s" x="${COLUMN}" y="${first + i * 25}" font-size="18" fill="${t.ink}" opacity=".9">${esc(l)}</text>`;
  });

  const s = scene(m.slug);
  return svgDoc({
    width: W,
    height: H,
    title: m.name,
    desc: `${m.name}. ${m.kind}. ${m.line}${m.award ? ` ${m.award}.` : ""} ${m.scene}`,
    slice: true,
    css: fontCSS(["mono", "sans"]) + s.css + reducedMotion,
    defs: `<clipPath id="stage"><path d="M1 ${y}V19a18 18 0 0 1 18 -18H${W - 19}a18 18 0 0 1 18 18V${y}z"/></clipPath>` + s.defs,
    body:
      topEdge(t, H) +
      `<g clip-path="url(#stage)">${s.body}</g>` +
      `<path d="M1 ${H + 2}V19a18 18 0 0 1 18 -18H${W - 19}a18 18 0 0 1 18 18V${H + 2}" fill="none" stroke="${t.line}" stroke-width="1.5"/>` +
      text,
  });
}
