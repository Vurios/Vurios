// One building per project (see street.mjs), and beside it the words: what it
// won or what it is, and one line about it. The button under it is a picture
// of its own (see foot.mjs), so that only the button is a link.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, balance } from "../lib/svg.mjs";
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
  const { panel: p, textX: x, textW } = street(m.slug, m.name, mode, index % 2 === 0);

  // the words, over the far roofs
  let y = 50;
  let words = "";
  let over = balance(m.award ?? m.kind, 14, textW - (m.award ? 30 : 0), "mono");
  if (over.length > 1) over = (m.award ?? m.kind).split(" · "); // break at the dot, not beside it
  if (m.award) {
    const px = new Pixels(9, 8);
    px.sprite(0, 0, MEDAL, { R: night ? "#5aa0ff" : "#2f5fbf", Y: night ? "#ffc861" : "#d99a1e", H: "#fff6d6" });
    words += `<g shape-rendering="crispEdges">${px.toSVG(2, { x, y: y - 14 })}</g>`;
  }
  over.forEach((l, i) => (words += `<text class="m" x="${x + (m.award ? 28 : 0)}" y="${y + i * 20}" font-size="14" fill="${m.award ? t.accent : t.mute}">${esc(l)}</text>`));
  y += over.length * 20 + 18;
  const lines = balance(m.line, 19, textW, "sansBold");
  if (lines.length > 7) throw new Error(`mission ${m.slug}: the line runs to ${lines.length} lines`);
  lines.forEach((l, i) => (words += `<text class="s" x="${x}" y="${y + i * 26}" font-size="19" font-weight="600" fill="${t.ink}">${esc(l)}</text>`));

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
