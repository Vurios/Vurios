// About: who Kim is in two sentences, and the NASA Space Apps win in a
// trophy case on the right, with slow rays and a few twinkles behind it.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, n2, measure, wrap } from "../lib/svg.mjs";
import { anim, reducedMotion } from "../lib/anim.mjs";
import { THEME, frame, frameDefs } from "../lib/theme.mjs";
import { about } from "../lib/content.mjs";

const W = 1000;
const H = 340;
const CASE = { x: 628, y: 62, w: 344, h: 250 };

const TROPHY = art(`
  ....YYYYYYYYYYYYYY....
  ..yyHHYYYYYYYYYYYYyy..
  .y..YHHYYYYYYYYYYYs.y.
  y...YHYYYYYYYYYYYYs..y
  y...YHYYYYSYYYYYYYs..y
  y...YHYYYSSSYYYYYYs..y
  .y..YHYSSSSSSSYYYYs.y.
  ..y.YYYYSSSSSYYYYYsy..
  ...yYYYYSSYSSYYYYss...
  .....YYYYYYYYYYYYs....
  ......YYYYYYYYYYs.....
  .......YYYYYYYYs......
  ........YYYYYYs.......
  .........YYYYs........
  ..........YYs.........
  ..........YYs.........
  .........YYYss........
  ........YYYYYss.......
  .....BBBBBBBBBBBB.....
  .....BbbbbbbbbbbB.....
  .....BbWWWWWWWWbB.....
  .....BbbbbbbbbbbB.....
  ....BBBBBBBBBBBBBB....
`);

const SPARK = art(`
  ...W...
  ...W...
  ..WWW..
  WWWWWWW
  ..WWW..
  ...W...
  ...W...
`);

export function aboutCard(mode) {
  const t = THEME[mode];
  const night = mode === "night";
  const css = [];

  // left: a kicker, the headline, the paragraph, who it is for
  const x = 40;
  const width = CASE.x - x - 44;
  const head = wrap(about.headline, 34, width, "sansBold");
  const body = wrap(about.body, 18, width, "sans");
  if (head.length > 2 || body.length > 4) throw new Error(`about: headline ${head.length} lines, body ${body.length} lines`);
  let y = 104;
  let left = "";
  for (const line of head) {
    left += `<text class="s" x="${x}" y="${y}" font-size="34" font-weight="600" fill="${t.ink}">${esc(line)}</text>`;
    y += 42;
  }
  y += 10;
  for (const line of body) {
    left += `<text class="s" x="${x}" y="${y}" font-size="18" fill="${t.ink}" opacity=".82">${esc(line)}</text>`;
    y += 27;
  }
  // open-to tags along the bottom
  let tx = x;
  const ty = H - 58;
  left += `<circle cx="${tx + 5}" cy="${ty + 11}" r="5" fill="${t.live}" class="pulse"/>`;
  left += `<text class="m" x="${tx + 18}" y="${ty + 15.5}" font-size="12" letter-spacing="1.8" fill="${t.mute}">OPEN TO</text>`;
  tx += 18 + measure("OPEN TO", 12) + 7 * 1.8 + 14;
  for (const tag of about.openTo) {
    const w = measure(tag, 11.5) + tag.length * 1.4 + 22;
    left +=
      `<rect x="${n2(tx)}" y="${ty}" width="${n2(w)}" height="22" rx="11" fill="${t.chip}" stroke="${t.line2}"/>` +
      `<text class="m" x="${n2(tx + 11)}" y="${ty + 15}" font-size="11.5" letter-spacing="1.4" fill="${t.ink}">${esc(tag)}</text>`;
    tx += w + 8;
  }
  if (tx > CASE.x - 20) throw new Error("about: tags run into the trophy case");

  // right: the trophy case
  const cx = CASE.x + CASE.w / 2;
  const ty0 = CASE.y + 22;
  const trophy = new Pixels(22, 23);
  trophy.sprite(0, 0, TROPHY, {
    Y: night ? "#ffc861" : "#e3a21a",
    H: "#fff1b8",
    y: night ? "#e0a93a" : "#c98a12",
    s: night ? "#d9952a" : "#b8790c",
    S: night ? "#fff1b8" : "#fff6d6",
    B: night ? "#3a4791" : "#3a4570",
    b: night ? "#2a336e" : "#56618c",
    W: night ? "#c9cff7" : "#e9eef8",
  });
  const scale = 4;
  const tw = 22 * scale;
  const trophyX = cx - tw / 2;
  css.push(`@keyframes spin{to{transform:rotate(360deg)}}`);
  css.push(`@keyframes tw{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.15;transform:scale(.6)}}`);
  let rays = "";
  for (let i = 0; i < 12; i++) rays += `<path d="M0 0L-9 -150L9 -150Z" transform="rotate(${i * 30})"/>`;
  const sparkles = [[-118, -20, 0], [104, -48, -0.8], [124, 26, -1.6], [-96, 40, -2.2], [70, 58, -0.4]]
    .map(([dx, dy, delay]) => {
      const px = new Pixels(7, 7);
      px.sprite(0, 0, SPARK, { W: night ? "#fff1b8" : "#e3a21a" });
      return `<g transform="translate(${n2(cx + dx)} ${n2(ty0 + 46 + dy)})"><g style="${anim("tw", 2.6, { delay, timing: "ease-in-out" })}">${px.toSVG(2, { x: -7, y: -7 })}</g></g>`;
    })
    .join("");
  const award = about.award;
  const chipW = measure(award.chip, 12) + award.chip.length * 1.6 + 26;
  const right =
    `<rect x="${CASE.x}" y="${CASE.y}" width="${CASE.w}" height="${CASE.h}" rx="14" fill="${t.bg2}" stroke="${t.line2}"/>` +
    `<g clip-path="url(#case)">` +
    `<circle cx="${cx}" cy="${ty0 + 46}" r="150" fill="url(#case-glow)"/>` +
    `<g transform="translate(${cx} ${ty0 + 46})"><g fill="${night ? "#ffc861" : "#e3a21a"}" opacity="${night ? 0.07 : 0.1}" style="${anim("spin", 60)}">${rays}</g></g>` +
    `</g>` +
    sparkles +
    `<g shape-rendering="crispEdges">${trophy.toSVG(scale, { x: n2(trophyX), y: ty0 })}</g>` +
    `<text class="m" x="${cx}" y="${ty0 + 132}" text-anchor="middle" font-size="27" fill="${t.ink}">${esc(award.title)}</text>` +
    `<text class="m" x="${cx}" y="${ty0 + 156}" text-anchor="middle" font-size="12" letter-spacing="2" fill="${t.accent}">${esc(award.event)}</text>` +
    `<text class="m" x="${cx}" y="${ty0 + 175}" text-anchor="middle" font-size="11.5" letter-spacing="1.8" fill="${t.mute}">${esc(award.where)}</text>` +
    `<rect x="${n2(cx - chipW / 2)}" y="${ty0 + 189}" width="${n2(chipW)}" height="26" rx="13" fill="${t.accent}"/>` +
    `<text class="m" x="${cx}" y="${ty0 + 206.5}" text-anchor="middle" font-size="12" letter-spacing="1.6" fill="${t.bg}">${esc(award.chip)}</text>`;
  if (measure(award.title, 27) > CASE.w - 40) throw new Error("about: award title too wide");

  return svgDoc({
    width: W,
    height: H,
    title: "About Kim",
    desc: `${about.headline} ${about.body} ${award.title}, ${award.event}, ${award.where}; ${award.chip.toLowerCase()}. Open to ${about.openTo.join(", ").toLowerCase()}.`,
    css:
      fontCSS(["mono", "sans", "sansBold"]) +
      `@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}.pulse{${anim("pulse", 1.8, { timing: "ease-in-out" })}}` +
      css.join("") +
      reducedMotion,
    defs:
      frameDefs(t) +
      `<clipPath id="case"><rect x="${CASE.x}" y="${CASE.y}" width="${CASE.w}" height="${CASE.h}" rx="14"/></clipPath>` +
      `<radialGradient id="case-glow"><stop offset="0" stop-color="${night ? "#ffc861" : "#f3c25a"}" stop-opacity="${night ? 0.22 : 0.3}"/><stop offset="1" stop-color="${night ? "#ffc861" : "#f3c25a"}" stop-opacity="0"/></radialGradient>`,
    body:
      frame(t, W, H, { label: about.kicker, meta: about.meta, seed: 4, clear: [CASE.x - 10, CASE.y - 10, CASE.w + 20, CASE.h + 20] }) +
      left +
      right,
  });
}
