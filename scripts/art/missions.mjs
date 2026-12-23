// One building per project (see street.mjs), and beside it, on open sky, the
// words: the project's name, what it won or what it is, and one line about it.
// The button under it is a picture of its own (see foot.mjs), so that only the
// button is a link.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, balance, measure, n2 } from "../lib/svg.mjs";
import { reducedMotion } from "../lib/anim.mjs";
import { THEME } from "../lib/theme.mjs";
import { missions } from "../lib/content.mjs";
import { street, WIDE, TALL, CURB } from "./street.mjs";
import { topEdge } from "./foot.mjs";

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
  const { panel: p, textX: x, textW } = street(m.slug, mode, index % 2 === 0);

  // the name as large as its room allows, then the rest at one size
  const name = m.name.toUpperCase();
  const size = Math.min(34, Math.floor((textW / measure(name, 100)) * 100));
  let words = `<text class="m" x="${x}" y="62" font-size="${size}" fill="${t.ink}">${esc(name)}</text>`;
  if (m.award) {
    const px = new Pixels(9, 8);
    px.sprite(0, 0, MEDAL, { R: night ? "#5aa0ff" : "#2f5fbf", Y: night ? "#ffc861" : "#d99a1e", H: "#fff6d6" });
    words += `<g shape-rendering="crispEdges">${px.toSVG(2, { x, y: 78 })}</g>`;
  }
  const over = m.award ?? m.kind;
  const indent = m.award ? 26 : 0;
  if (measure(over, 14) > textW - indent) throw new Error(`mission ${m.slug}: "${over}" is too wide`);
  words += `<text class="m" x="${n2(x + indent)}" y="91" font-size="14" fill="${m.award ? t.accent : t.mute}">${esc(over)}</text>`;
  const lines = balance(m.line, 18, textW, "sansBold");
  if (lines.length > 3) throw new Error(`mission ${m.slug}: the line runs to ${lines.length} lines`);
  lines.forEach((l, i) => (words += `<text class="s" x="${x}" y="${123 + i * 25}" font-size="18" font-weight="600" fill="${t.ink}">${esc(l)}</text>`));

  return svgDoc({
    width: WIDE,
    height: TALL,
    title: m.name,
    desc: `${m.name}. ${m.line}${m.award ? ` ${m.award}.` : ""} ${m.scene}`,
    slice: true,
    css: fontCSS(["mono", "sansBold"]) + p.css + reducedMotion,
    defs: `<clipPath id="card"><path d="M2 ${CURB}V19a17 17 0 0 1 17 -17H${WIDE - 19}a17 17 0 0 1 17 17V${CURB}z"/></clipPath>${p.defs}`,
    body: topEdge(t, TALL) + `<g clip-path="url(#card)">${p.body}</g>` + words,
  });
}
