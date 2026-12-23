// One card per project: its little world on one side (see scenes.mjs), the
// mission brief on the other. The scenes alternate sides down the page.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, n2, measure, wrap, readJSON } from "../lib/svg.mjs";
import { reducedMotion } from "../lib/anim.mjs";
import { THEME, brand } from "../lib/theme.mjs";
import { missions } from "../lib/content.mjs";
import { scene, SCENE } from "./scenes.mjs";

const W = 1000;
const PAD = 20;
const H = SCENE.h + PAD * 2;
const icons = readJSON("data/icons.json").icons;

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

/** Largest title size (<= 42) that fits `width` on one line, else two lines at 32. */
function titleLines(name, width) {
  const text = name.toUpperCase();
  for (let size = 42; size >= 30; size -= 2) if (measure(text, size) <= width) return { size, lines: [text] };
  const words = text.split(" ");
  const half = Math.ceil(words.length / 2);
  return { size: 32, lines: [words.slice(0, half).join(" "), words.slice(half).join(" ")] };
}

export function missionCard(mode, index) {
  const t = THEME[mode];
  const m = missions[index];
  const night = mode === "night";
  const left = index % 2 === 0; // scene on the left for 01, 03, 05
  const cx = left ? PAD : W - PAD - SCENE.w;
  const tx = left ? cx + SCENE.w + 32 : 36;
  const tw = W - SCENE.w - PAD - 32 - 36;
  const num = String(index + 1).padStart(2, "0");

  let y = 34;
  let text =
    `<text class="m" x="${tx}" y="${y}" font-size="13" letter-spacing="2.4" fill="${t.accent}">MISSION ${num}</text>` +
    `<rect x="${tx + 132}" y="${y - 5}" width="${tw - 132}" height="1" fill="${t.line2}"/>`;

  const title = titleLines(m.name, tw);
  y += title.lines.length > 1 ? 6 : 10;
  for (const line of title.lines) {
    y += title.size;
    text += `<text class="m" x="${tx}" y="${y}" font-size="${title.size}" fill="${t.ink}">${esc(line)}</text>`;
  }
  y += 24;
  if (measure(m.kind, 11.5) + m.kind.length * 1.2 > tw) throw new Error(`mission ${m.slug}: "${m.kind}" is too wide`);
  text += `<text class="m" x="${tx}" y="${y}" font-size="11.5" letter-spacing="1.2" fill="${t.mute}">${esc(m.kind)}</text>`;

  y += 8;
  const lines = wrap(m.line, 17, tw, "sans");
  if (lines.length > 4) throw new Error(`mission ${m.slug}: the brief runs to ${lines.length} lines`);
  for (const l of lines) {
    y += 22;
    text += `<text class="s" x="${tx}" y="${y}" font-size="17" fill="${t.ink}" opacity=".9">${esc(l)}</text>`;
  }

  // what it is built with, by logo and name, two to a row
  const by = H - PAD - 36; // the button's top edge
  const awardY = by - 14;
  const rows = [m.stack.slice(0, 2), m.stack.slice(2)];
  let sy = (m.award ? awardY - 22 : by - 12) - 2 * 24;
  if (sy < y + 8) throw new Error(`mission ${m.slug}: the stack runs into the brief (${Math.round(y + 8 - sy)}px)`);
  sy = Math.min(sy, y + 18);
  rows.forEach((row, j) =>
    row.forEach((s, i) => {
      const x = tx + i * (tw / 2);
      text +=
        `<g transform="translate(${n2(x)} ${sy + j * 26}) scale(.7)" fill="${brand(icons[s.icon], s.icon, t)}"><path d="${icons[s.icon].d}"/></g>` +
        `<text class="m" x="${n2(x + 25)}" y="${sy + j * 26 + 13}" font-size="13" fill="${t.ink}">${esc(s.name)}</text>`;
    }),
  );

  if (m.award) {
    const px = new Pixels(9, 8);
    px.sprite(0, 0, MEDAL, { R: night ? "#5aa0ff" : "#2f5fbf", Y: night ? "#ffc861" : "#d99a1e", H: "#fff6d6" });
    if (26 + measure(m.award, 12.5) + m.award.length * 1.4 > tw) throw new Error(`mission ${m.slug}: the honour is too wide`);
    text +=
      `<g shape-rendering="crispEdges">${px.toSVG(2, { x: tx, y: awardY - 14 })}</g>` +
      `<text class="m" x="${tx + 26}" y="${awardY}" font-size="12.5" letter-spacing="1.4" fill="${t.accent}">${esc(m.award)}</text>`;
  }

  // the way in: a pixel button
  const cta = `${m.cta} ↗`;
  const bw = Math.round(measure(cta, 14) + cta.length * 1.4 + 34);
  const [face, lip, ink] = night ? ["#ffc861", "#a8701f", "#1a1230"] : ["#b8460f", "#6e2606", "#fffaf0"];
  text +=
    `<g shape-rendering="crispEdges"><path fill="${lip}" d="M${tx + 2} ${by + 4}h${bw - 4}v2h2v28h-2v2h${4 - bw}v-2h-2v-28h2z"/>` +
    `<path fill="${face}" d="M${tx + 2} ${by}h${bw - 4}v2h2v28h-2v2h${4 - bw}v-2h-2v-28h2z"/>` +
    `<rect x="${tx + 2}" y="${by}" width="${bw - 4}" height="2" fill="#fff" opacity=".45"/></g>` +
    `<text class="m" x="${tx + 17}" y="${by + 21}" font-size="14" letter-spacing="1.4" fill="${ink}">${esc(cta)}</text>`;

  const s = scene(m.slug);
  return svgDoc({
    width: W,
    height: H,
    title: `Mission ${num}: ${m.name}`,
    desc: `${m.name}. ${m.kind}. ${m.line} Built with ${m.stack.map((k) => k.name).join(", ")}.${m.award ? ` ${m.award}.` : ""} ${m.scene} ${m.cta}.`,
    css: fontCSS(["mono", "sans"]) + s.css + reducedMotion,
    defs: `<clipPath id="stage"><rect width="${SCENE.w}" height="${SCENE.h}" rx="12"/></clipPath>` + s.defs,
    body:
      `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" fill="${t.bg}" stroke="${t.line}" stroke-width="1.5"/>` +
      `<g transform="translate(${cx} ${PAD})"><g clip-path="url(#stage)">${s.body}</g>` +
      `<rect x=".5" y=".5" width="${SCENE.w - 1}" height="${SCENE.h - 1}" rx="12" fill="none" stroke="${night ? "#ffffff" : "#141a3a"}" stroke-opacity=".16"/></g>` +
      text,
  });
}
