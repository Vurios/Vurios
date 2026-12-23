// One comic strip per project (see comics.mjs): its name for a masthead, then
// three panels. The button under it is a picture of its own (see foot.mjs),
// so that only the button is a link.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, n2, measure, balance } from "../lib/svg.mjs";
import { reducedMotion } from "../lib/anim.mjs";
import { THEME } from "../lib/theme.mjs";
import { missions } from "../lib/content.mjs";
import { comic } from "./comics.mjs";
import { topEdge } from "./foot.mjs";

const W = 1000;
const EDGE = 16;
const GUTTER = 12;
const TOP = 96; // the panels start here
const PANEL = 300;
const H = TOP + PANEL + 18;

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
  const line = night ? "#eef0ff" : "#141a3a";
  const colour = m.colour[mode];

  // the masthead: the name in big letters with a printed shadow
  const name = m.name.toUpperCase();
  const size = 38;
  let head =
    `<text class="m" x="35" y="60" font-size="${size}" fill="${colour}">${esc(name)}</text>` +
    `<text class="m" x="32" y="57" font-size="${size}" fill="${t.ink}">${esc(name)}</text>`;
  const over = m.award ?? m.kind;
  const ow = measure(over, 12) + over.length;
  if (32 + measure(name, size) + ow + 60 > W - 32) throw new Error(`mission ${m.slug}: the masthead is too long`);
  head += `<text class="m" x="${n2(W - 32 - ow)}" y="55" font-size="12" letter-spacing="1" fill="${m.award ? t.accent : t.mute}">${esc(over)}</text>`;
  if (m.award) {
    const px = new Pixels(9, 8);
    px.sprite(0, 0, MEDAL, { R: night ? "#5aa0ff" : "#2f5fbf", Y: night ? "#ffc861" : "#d99a1e", H: "#fff6d6" });
    head += `<g shape-rendering="crispEdges">${px.toSVG(2, { x: Math.round(W - 32 - ow - 26), y: 41 })}</g>`;
  }

  // the panels, each with its line of the story over the top edge
  const panels = comic(m.slug);
  let x = EDGE;
  let defs = "";
  let css = "";
  let strip = "";
  let boxes = "";
  panels.forEach((p, i) => {
    defs += `<clipPath id="${p.id}-frame"><rect width="${p.w}" height="${p.h}" rx="3"/></clipPath>${p.defs}`;
    css += p.css;
    strip +=
      `<g transform="translate(${x} ${TOP})"><g clip-path="url(#${p.id}-frame)">${p.body}</g>` +
      `<rect width="${p.w}" height="${p.h}" rx="3" fill="none" stroke="${line}" stroke-width="4"/></g>`;
    const lines = balance(m.story[i], 15, i === 1 ? 400 : 184, "sansBold");
    if (lines.length > (i === 1 ? 1 : 2)) throw new Error(`mission ${m.slug}: "${m.story[i]}" runs to ${lines.length} lines`);
    const bw = Math.ceil(Math.max(...lines.map((l) => measure(l, 15, "sansBold")))) + 24;
    const bh = lines.length * 19 + 13;
    boxes +=
      `<g transform="translate(${x + 10} ${TOP - 16})"><rect x="3" y="3" width="${bw}" height="${bh}" fill="#141a3a"/>` +
      `<rect width="${bw}" height="${bh}" fill="#fff3cf" stroke="#141a3a" stroke-width="2.5"/>` +
      lines.map((l, j) => `<text class="s" x="12" y="${21 + j * 19}" font-size="15" font-weight="600" fill="#141a3a">${esc(l)}</text>`).join("") +
      `</g>`;
    x += p.w + GUTTER;
  });

  return svgDoc({
    width: W,
    height: H,
    title: m.name,
    desc: `${m.name}. ${m.line}${m.award ? ` ${m.award}.` : ""} ${m.scene}`,
    slice: true,
    css: fontCSS(["mono", "sansBold"]) + css + reducedMotion,
    defs,
    body: topEdge(t, H) + head + strip + boxes,
  });
}
