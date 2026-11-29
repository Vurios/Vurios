// One card per project: a screenshot in a little CRT frame on one side,
// the mission brief on the other. Covers alternate sides down the page.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, n2, measure, wrap, scriptsDir } from "../lib/svg.mjs";
import { anim, reducedMotion } from "../lib/anim.mjs";
import { THEME } from "../lib/theme.mjs";
import { missions } from "../lib/content.mjs";

const W = 1000;
const H = 318;
const COVER = { w: 432, h: 270 };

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

function cover(slug) {
  return readFileSync(join(scriptsDir, "data", "covers", `${slug}.jpg`)).toString("base64");
}

/** Largest title size (<= 40) that fits `width` on one line, else two lines at 32. */
function titleLines(name, width) {
  const text = name.toUpperCase();
  for (let size = 40; size >= 26; size -= 2) if (measure(text, size) <= width) return { size, lines: [text] };
  const words = text.split(" ");
  const half = Math.ceil(words.length / 2);
  return { size: 32, lines: [words.slice(0, half).join(" "), words.slice(half).join(" ")] };
}

export function missionCard(mode, index) {
  const t = THEME[mode];
  const m = missions[index];
  const night = mode === "night";
  const left = index % 2 === 0; // cover on the left for 01, 03, 05
  const cx = left ? 22 : W - 22 - COVER.w;
  const tx = left ? cx + COVER.w + 38 : 38;
  const tw = W - COVER.w - 22 - 38 - 38;
  const num = String(index + 1).padStart(2, "0");

  let y = 56;
  let text =
    `<text class="m" x="${tx}" y="${y}" font-size="13" letter-spacing="2.4" fill="${t.accent}">MISSION ${num}</text>` +
    `<rect x="${tx + 132}" y="${y - 5}" width="${tw - 132 - 40}" height="1" fill="${t.line2}"/>` +
    `<text class="m" x="${tx + tw}" y="${y}" text-anchor="end" font-size="13" letter-spacing="2" fill="${t.faint}">${m.code}</text>`;

  const title = titleLines(m.name, tw);
  y += 14;
  for (const line of title.lines) {
    y += title.size;
    text += `<text class="m" x="${tx}" y="${y}" font-size="${title.size}" fill="${t.ink}">${esc(line)}</text>`;
  }
  y += 26;
  text += `<text class="m" x="${tx}" y="${y}" font-size="11.5" letter-spacing="1.4" fill="${t.mute}">${esc(m.kind)}</text>`;

  y += 12;
  const lines = wrap(m.line, 17, tw, "sans").slice(0, 3);
  for (const l of lines) {
    y += 24;
    text += `<text class="s" x="${tx}" y="${y}" font-size="17" fill="${t.ink}" opacity=".88">${esc(l)}</text>`;
  }

  // the stack, as little tags
  y += 22;
  let chipX = tx;
  for (const s of m.stack) {
    const label = s.toUpperCase();
    const w = measure(label, 11) + label.length * 1.2 + 18;
    if (chipX + w > tx + tw) break;
    text +=
      `<rect x="${n2(chipX)}" y="${y}" width="${n2(w)}" height="22" rx="11" fill="${t.chip}" stroke="${t.line2}"/>` +
      `<text class="m" x="${n2(chipX + 9)}" y="${y + 15}" font-size="11" letter-spacing="1.2" fill="${t.mute}">${esc(label)}</text>`;
    chipX += w + 8;
  }

  // the honour (if any) and the way in
  const by = H - 30;
  if (m.award) {
    const px = new Pixels(9, 8);
    px.sprite(0, 0, MEDAL, { R: night ? "#5aa0ff" : "#2f5fbf", Y: night ? "#ffc861" : "#d99a1e", H: "#fff6d6" });
    text +=
      `<g shape-rendering="crispEdges">${px.toSVG(2, { x: tx, y: by - 14 })}</g>` +
      `<text class="m" x="${tx + 26}" y="${by}" font-size="12.5" letter-spacing="1.6" fill="${t.accent}">${esc(m.award)}</text>`;
  }
  const cta = `${m.cta} ↗`;
  const used = (m.award ? 26 + measure(m.award, 12.5) + m.award.length * 1.6 : 0) + measure(cta, 12.5) + cta.length * 1.6;
  if (used + 24 > tw) throw new Error(`mission ${m.slug}: honour and link overlap (${Math.round(used)}px of ${tw}px)`);
  text += `<text class="m" x="${tx + tw}" y="${by}" text-anchor="end" font-size="12.5" letter-spacing="1.6" fill="${t.ink}">${esc(cta)}</text>`;

  const b64 = cover(m.slug);
  const coverSVG =
    `<g clip-path="url(#cover-clip)">` +
    `<image href="data:image/jpeg;base64,${b64}" x="${cx}" y="24" width="${COVER.w}" height="${COVER.h}" preserveAspectRatio="xMidYMid slice"/>` +
    `<rect x="${cx}" y="24" width="${COVER.w}" height="${COVER.h}" fill="url(#scan)"/>` +
    `<rect x="${cx}" y="24" width="${COVER.w}" height="${COVER.h}" fill="url(#vignette)"/>` +
    `<g style="${anim("sweep", 7, { delay: -index * 1.3, timing: "linear" })}"><rect x="${cx}" y="20" width="${COVER.w}" height="10" fill="#fff" opacity=".06"/></g>` +
    `</g>` +
    `<rect x="${cx + 0.5}" y="24.5" width="${COVER.w - 1}" height="${COVER.h - 1}" rx="12" fill="none" stroke="${t.line2}"/>` +
    // a mission number stamped in the corner of the screen
    `<rect x="${cx + 12}" y="36" width="44" height="24" rx="4" fill="${night ? "#0b1029" : "#141a3a"}" opacity=".82"/>` +
    `<text class="m" x="${cx + 34}" y="53" text-anchor="middle" font-size="14" letter-spacing="1" fill="${night ? t.accent : "#ffd27a"}">${num}</text>`;

  return svgDoc({
    width: W,
    height: H,
    title: `Mission ${num}: ${m.name}`,
    desc: `${m.name}. ${m.kind}. ${m.line} Built with ${m.stack.join(", ")}.${m.award ? ` ${m.award}.` : ""} ${m.cta}.`,
    css:
      fontCSS(["mono", "sans"]) +
      `@keyframes sweep{0%{transform:translateY(0)}100%{transform:translateY(${COVER.h}px)}}` +
      reducedMotion,
    defs:
      `<clipPath id="cover-clip"><rect x="${cx}" y="24" width="${COVER.w}" height="${COVER.h}" rx="12"/></clipPath>` +
      `<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".12"/></pattern>` +
      `<radialGradient id="vignette" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>`,
    body:
      `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" fill="${t.bg}" stroke="${t.line}" stroke-width="1.5"/>` +
      coverSVG +
      text,
  });
}
