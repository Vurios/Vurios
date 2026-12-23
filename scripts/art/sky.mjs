// The last year of contributions as a real sky: a planetarium dome over the
// workshop's hill. Every day is a star. The weeks rise on the left horizon a
// year ago and set on the right one today; the seven rings are the days of
// the week. Busier days burn brighter, busier weeks light up the Milky Way
// behind them, and a line joins the best night of each week into one long
// constellation. A telescope sweeps the year from end to end: stars come out
// as its beam passes and the counter reads out each month, then the total.
import { svgDoc, fontCSS, esc, n2, rng } from "../lib/svg.mjs";
import { anim, stepKeyframes, timedKeyframes, reducedMotion } from "../lib/anim.mjs";
import { THEME, frame, frameDefs, pulseCSS } from "../lib/theme.mjs";
import { kuroSymbols, kuroActor } from "../lib/kuro.mjs";
import { MONTHS } from "../lib/github.mjs";

const W = 1000;
const H = 596;
const C = { x: 500, y: 492 }; // the telescope's pivot, and the middle of the dome
const RING = { first: 246, pitch: 27 }; // Sunday's ring, then outwards to Saturday's
const RIM = RING.first + 6 * RING.pitch + 18;
const EDGE = 176; // degrees: the first week, just above the left horizon
const GROUND = 520;
const LOOP = 28;
const SWEEP = [1, 16]; // the telescope crosses the year between these seconds

const LONG = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
const fmt = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
const num = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ",");
const rad = (deg) => (deg * Math.PI) / 180;

const LOOK = {
  night: {
    dome: ["#1d2566", "#131a4a", "#0d1335"], domeOp: 1, ring: "#2b3472", tick: "#4a5596",
    mag: ["#46508f", "#8d9cf0", "#cdd8ff", "#ffffff", "#ffe6a8"], flare: ["", "", "#9fb0ff", "#cdd8ff", "#ffc861"],
    neb: ["#8b6bff", "#4f8dff", "#ff6fa8"], nebOp: 0.5, line: "#ffc861", beam: "#fff1b8", beamOp: 0.42,
    glow: "#ff9a5c", far: "#1b2358", near: "#080c22", edge: "#3a4791", tree: "#0c1130",
    tube: ["#e9ecff", "#9aa5dc", "#ffc861"], leg: "#6b76b0", rim: "#4a58b0", dim: 0.36,
  },
  day: {
    dome: ["#dfe6f2", "#eef0ee", "#f6f3e8"], domeOp: 1, ring: "#cfc8b4", tick: "#9a917a",
    mag: ["#c9c0a8", "#6f7db8", "#3b4a94", "#1b2355", "#b8460f"], flare: ["", "", "#8d99cc", "#4a59a4", "#e07a3a"],
    neb: ["#8f9bdc", "#7fb4e0", "#e9a48f"], nebOp: 0.42, line: "#b8460f", beam: "#ffb52e", beamOp: 0.4,
    glow: "#ffd9a0", far: "#c9c4b4", near: "#2a335f", edge: "#141a3a", tree: "#3b4573",
    tube: ["#26305e", "#4a5490", "#b8460f"], leg: "#4a5379", rim: "#7d88c8", dim: 0.4,
  },
};

/** A star in pixels, centred on (x, y); brighter levels grow a flare. */
function star(k, level, x, y, boost = 0) {
  x = Math.round(x);
  y = Math.round(y);
  const r = (a, b, w, h) => `<rect x="${x + a}" y="${y + b}" width="${w}" height="${h}"/>`;
  if (level === 0) return `<g fill="${k.mag[0]}">${r(-1, -1, 2, 2)}</g>`;
  if (level === 1) return `<g fill="${k.mag[1]}">${r(-2, -2, 4, 4)}</g>`;
  const arm = [0, 0, 5, 7, 9][level] + boost;
  const core = level === 4 ? 3 : 2;
  return (
    `<g fill="${k.flare[level]}" opacity=".75">${r(-arm, -1, arm * 2, 2)}${r(-1, -arm, 2, arm * 2)}</g>` +
    `<g fill="${k.mag[level]}"${level === 4 ? ' class="tw"' : ""}>${r(-core, -core, core * 2, core * 2)}${level > 2 ? r(-core - 2, -1, core * 2 + 4, 2) + r(-1, -core - 2, 2, core * 2 + 4) : ""}</g>`
  );
}

export function sky(mode, { gh }) {
  const t = THEME[mode];
  const k = LOOK[mode];
  const night = mode === "night";
  const css = [];
  const n = gh.weeks.length;
  const angle = (w) => EDGE - ((w + 0.5) / n) * (EDGE - (180 - EDGE)); // degrees, 180 left, 0 right
  const on = (r, deg) => [C.x + Math.cos(rad(deg)) * r, C.y - Math.sin(rad(deg)) * r];
  const when = (w) => SWEEP[0] + ((w + 0.5) / n) * (SWEEP[1] - SWEEP[0]);
  const ringOf = (weekday) => RING.first + weekday * RING.pitch;

  // ------------------------------------------------ the dome and its chart
  const half = (r) => `M${C.x - r} ${GROUND + 10}V${C.y}A${r} ${r} 0 0 1 ${C.x + r} ${C.y}V${GROUND + 10}z`; // down to the hills
  const arc = (r) => `M${n2(on(r, EDGE + 1)[0])} ${n2(on(r, EDGE + 1)[1])}A${r} ${r} 0 0 1 ${n2(on(r, 179 - EDGE)[0])} ${n2(on(r, 179 - EDGE)[1])}`;
  let chart =
    `<path d="${half(RIM)}" fill="url(#dome)"/>` +
    `<path d="${half(RIM)}" fill="url(#dusk)"/>` +
    `<g fill="none" stroke="${k.ring}" stroke-width="1">` +
    [0, 1, 2, 3, 4, 5, 6].map((d) => `<path d="${arc(ringOf(d))}" stroke-dasharray="1 5"/>`).join("") +
    `<path d="M${C.x - RIM} ${GROUND + 6}V${C.y}A${RIM} ${RIM} 0 0 1 ${C.x + RIM} ${C.y}V${GROUND + 6}" stroke-width="2"/><path d="${arc(RING.first - 18)}"/></g>`;

  // months round the rim, each over the middle of its own weeks
  const marks = [];
  gh.weeks.forEach((week, w) => {
    const m = week[0].date.slice(0, 7);
    if (w === 0 || m !== gh.weeks[w - 1][0].date.slice(0, 7)) marks.push({ w, m });
  });
  marks.forEach((mark, i) => {
    const end = marks[i + 1]?.w ?? n;
    if (i) {
      const [x1, y1] = on(RIM - 7, angle(mark.w - 0.5));
      const [x2, y2] = on(RIM + 5, angle(mark.w - 0.5));
      chart += `<path d="M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}" stroke="${k.tick}" stroke-width="2"/>`;
    }
    if (end - mark.w < 3) return;
    const mid = angle((mark.w + end - 1) / 2);
    const [x, y] = on(RIM + 10, mid);
    chart += `<text class="m" transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(90 - mid)})" text-anchor="middle" font-size="12" letter-spacing="1.6" fill="${t.mute}">${MONTHS[Number(mark.m.slice(5)) - 1]}</text>`;
  });

  // ------------------------------------------------------------ the stars
  const totals = gh.weeks.map((week) => week.reduce((s, d) => s + d.count, 0));
  const peak = Math.max(1, ...totals);
  const most = Math.max(1, gh.brightest?.count ?? 1);
  const best = gh.weeks.map((week) => week.reduce((a, d) => (d.count > (a?.count ?? 0) ? d : a), null));
  let clouds = "";
  let stars = "";
  gh.weeks.forEach((week, w) => {
    css.push(stepKeyframes(`c${w}`, LOOP, [[when(w), LOOP - 0.5]], "opacity", 1, k.dim));
    const lit = `style="${anim(`c${w}`, LOOP, { timing: "step-end" })}"`;
    const deg = angle(w);
    if (totals[w]) {
      const [x, y] = on(ringOf(3) + Math.sin(w * 1.3) * 26, deg);
      const share = (totals[w] / peak) ** 0.6;
      clouds += `<circle ${lit} cx="${n2(x)}" cy="${n2(y)}" r="${n2(44 + share * 46)}" fill="url(#neb${w % 3})" fill-opacity="${n2(share)}"/>`;
    }
    let g = "";
    if (best[w] && best[w - 1]) {
      const [x1, y1] = on(ringOf(best[w - 1].weekday), angle(w - 1));
      const [x2, y2] = on(ringOf(best[w].weekday), deg);
      g += `<path d="M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}" stroke="${k.line}" stroke-width="1.4" opacity=".6"/>`;
    }
    for (const d of week) {
      const [x, y] = on(ringOf(d.weekday), deg);
      if (d.level >= 3) g += `<circle cx="${n2(x)}" cy="${n2(y)}" r="${d.level === 4 ? 17 : 11}" fill="url(#halo${d.level})"/>`;
      g += star(k, d.level, x, y, d.level === 4 ? Math.round((d.count / most) * 4) : 0);
    }
    stars += `<g ${lit}>${g}</g>`;
  });
  css.push(`@keyframes tw{0%,100%{opacity:1}50%{opacity:.4}}.tw{${anim("tw", 2.6, { timing: "ease-in-out" })}}`);

  // --------------------------------------------- what the telescope reads
  const byMonth = new Map();
  for (const d of gh.weeks.flat()) byMonth.set(d.date.slice(0, 7), (byMonth.get(d.date.slice(0, 7)) ?? 0) + d.count);
  const read = (id, value, label, spans, rest) => {
    css.push(stepKeyframes(id, LOOP, spans));
    return (
      `<g opacity="${rest}" style="${anim(id, LOOP, { timing: "step-end" })}" text-anchor="middle">` +
      `<text class="m" x="${C.x}" y="368" font-size="66" fill="${t.ink}">${num(value)}</text>` +
      `<text class="m" x="${C.x}" y="396" font-size="13" letter-spacing="2" fill="${t.accent}">${esc(label)}</text></g>`
    );
  };
  let counter = read("all", gh.total, "CONTRIBUTIONS IN A YEAR", [[0, SWEEP[0]], [SWEEP[1], LOOP]], 1);
  marks.forEach((mark, i) => {
    const a = i ? when(mark.w - 0.5) : SWEEP[0];
    const b = marks[i + 1] ? when(marks[i + 1].w - 0.5) : SWEEP[1];
    counter += read(`mo${i}`, byMonth.get(mark.m) ?? 0, `${LONG[Number(mark.m.slice(5)) - 1]} ${mark.m.slice(0, 4)}`, [[a, b]], 0);
  });

  // --------------------------------------------------- the hill, at night
  const r = rng(14);
  let far = `M2 ${GROUND + 8}`;
  for (let x = 2; x <= W - 12; x += 10) far += `L${x} ${Math.round((GROUND - 9 - 7 * Math.sin(x * 0.011 + 0.6) - 5 * Math.sin(x * 0.031)) / 2) * 2}h10`;
  far += `H${W - 2}V${GROUND + 10}H2z`;
  let trees = "";
  for (let i = 0; i < 44; i++) {
    const x = Math.round((24 + r() * (W - 60)) / 2) * 2;
    if (Math.abs(x - C.x) < 150) continue;
    const h = 5 + Math.floor(r() * 6);
    for (let j = 0; j < h; j++) trees += `<rect x="${x - (j >> 1) * 2}" y="${GROUND - h * 3 + j * 3 + 4}" width="${2 + (j >> 1) * 4}" height="3"/>`;
  }
  const hill = [];
  for (let i = 0; i < 9; i++) hill.push(`<rect x="${C.x - 150 - i * i * 3 - i * 8}" y="${GROUND - 6 + i * 2}" width="${300 + i * i * 6 + i * 16}" height="3"/>`);
  const ground =
    `<g shape-rendering="crispEdges"><path d="${far}" fill="${k.far}"/><g fill="${k.tree}">${trees}</g>` +
    `<g fill="${k.near}"><rect x="2" y="${GROUND + 8}" width="${W - 4}" height="${H - GROUND - 26}"/><path d="M2 ${H - 20}h${W - 4}v2a17 17 0 0 1 -17 17H19a17 17 0 0 1 -17 -17z"/>${hill.join("")}</g>` +
    `<rect x="${C.x - 150}" y="${GROUND - 6}" width="300" height="2" fill="${k.edge}"/></g>`;

  // the telescope on its tripod; the tube follows the beam
  const turn = [[0, `rotate(${-EDGE}deg)`], [SWEEP[0], `rotate(${-EDGE}deg)`], [SWEEP[1], `rotate(${EDGE - 180}deg)`], [LOOP - 3, `rotate(${EDGE - 180}deg)`, "ease-in-out"], [LOOP - 0.5, `rotate(${-EDGE}deg)`], [LOOP, `rotate(${-EDGE}deg)`]];
  css.push(timedKeyframes("turn", LOOP, turn));
  css.push(timedKeyframes("beam", LOOP, [[0, 0], [0.5, 0], [SWEEP[0], 1], [SWEEP[1], 1], [SWEEP[1] + 0.8, 0], [LOOP, 0]], "opacity"));
  const turning = `style="transform:rotate(-52deg);${anim("turn", LOOP)}"`;
  const beam =
    `<g transform="translate(${C.x} ${C.y})"><g opacity="0" style="${anim("beam", LOOP)}"><g ${turning}>` +
    `<path d="M48 -5L${RIM - 2} -24V24L48 5z" fill="url(#beam)"/></g></g></g>`;
  const scope =
    `<g transform="translate(${C.x} ${C.y})"><g shape-rendering="crispEdges" fill="${k.leg}">` +
    [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${-3 - i * 3}" y="${4 + i * 4}" width="4" height="4"/><rect x="${-1 + i * 3}" y="${4 + i * 4}" width="4" height="4"/>`).join("") +
    `<rect x="-1" y="2" width="3" height="26"/></g>` +
    `<g ${turning}><rect x="-24" y="-5" width="10" height="10" fill="${k.tube[1]}"/><rect x="-16" y="-7" width="46" height="14" fill="${k.tube[0]}"/><rect x="-16" y="3" width="46" height="4" fill="${k.tube[1]}"/><rect x="30" y="-9" width="18" height="18" fill="${k.tube[0]}"/><rect x="30" y="4" width="18" height="5" fill="${k.tube[1]}"/><rect x="2" y="-7" width="5" height="14" fill="${k.tube[2]}"/><rect x="45" y="-9" width="4" height="18" fill="${k.tube[2]}"/></g>` +
    `<rect x="-4" y="-4" width="8" height="8" fill="${k.tube[2]}"/></g>`;

  const kuro = kuroActor({
    prefix: "s",
    period: LOOP,
    start: 396,
    y: GROUND - 60,
    size: 64,
    rest: { act: "idle", x: 396 },
    script: [
      { act: "alert", until: 2.4 },
      { act: "idle", until: 9 },
      { act: "scratch", until: 10.4 },
      { act: "idle", until: 15.6 },
      { act: "alert", until: 17 },
      { act: "tired", until: 18.4 },
      { act: "sleep", until: 26.6 },
      { act: "tired", until: 27.4 },
      { act: "idle", until: LOOP },
    ],
  });
  css.push(kuro.css);

  // a shooting star, once the year is out
  css.push(timedKeyframes("shoot", LOOP, [[0, "translate(250px,150px)"], [18.5, "translate(250px,150px)"], [19.5, "translate(470px,262px)"], [LOOP, "translate(470px,262px)"]]));
  css.push(timedKeyframes("shot", LOOP, [[0, 0], [18.5, 0], [18.7, 1], [19.3, 1], [19.5, 0], [LOOP, 0]], "opacity"));
  const shooting =
    `<g opacity="0" style="${anim("shot", LOOP)}"><g style="${anim("shoot", LOOP)}"><g fill="${k.mag[3]}" shape-rendering="crispEdges">` +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<rect x="${-i * 8}" y="${-i * 4}" width="8" height="${i < 3 ? 4 : 2}" opacity="${n2(1 - i * 0.1)}"/>`).join("") +
    `</g></g></g>`;

  // --------------------------------------- the notes in the two corners
  const b = gh.brightest?.count ? gh.brightest : null;
  let notes = "";
  const note = (right, y, value, label) => {
    const x = right ? W - 30 : 30;
    const end = right ? ' text-anchor="end"' : "";
    return `<text class="m" x="${x}" y="${y}"${end} font-size="24" fill="${t.ink}">${esc(value)}</text><text class="m" x="${x}" y="${y + 18}"${end} font-size="11" letter-spacing="1.4" fill="${t.mute}">${esc(label)}</text>`;
  };
  let bestRight = true;
  if (b) {
    const w = gh.weeks.findIndex((week) => week.some((d) => d.date === b.date));
    const [sx, sy] = on(ringOf(b.weekday), angle(w));
    bestRight = sx >= C.x;
    const x = bestRight ? W - 40 : 40;
    const show = `style="${anim("bestn", LOOP, { timing: "step-end" })}"`;
    css.push(stepKeyframes("bestn", LOOP, [[when(w), LOOP - 0.5]], "opacity", 1, 0.25));
    notes +=
      `<g ${show}>${note(bestRight, 92, fmt(b.date), `BRIGHTEST NIGHT · ${b.count} IN A DAY`)}` +
      `<path d="M${x} 122V${n2(Math.max(150, sy - Math.abs(x - sx)))}L${n2(sx + (bestRight ? 13 : -13))} ${n2(sy - 6)}" fill="none" stroke="${k.line}" stroke-width="1.5" stroke-dasharray="4 4"/>` +
      `<circle cx="${n2(sx)}" cy="${n2(sy)}" r="16" fill="none" stroke="${k.line}" stroke-width="1.5"/></g>`;
  }
  notes += note(!bestRight, 92, `${gh.activeDays} NIGHTS`, "WITH STARS OUT") + note(!bestRight, 146, `${gh.longestStreak} IN A ROW`, "LONGEST STREAK");

  const letters = ["S", "M", "T", "W", "T", "F", "S"]
    .map((l, d) => [C.x - ringOf(d), C.x + ringOf(d)].map((x) => `<text class="m" x="${x}" y="${GROUND + 28}" text-anchor="middle" font-size="11" fill="${night ? t.faint : "#aab3d8"}">${l}</text>`).join(""))
    .join("");
  const foot = `text-anchor="middle" font-size="11" letter-spacing="1.4"`;
  const caption =
    `<text class="m" x="${C.x - ringOf(3)}" y="${GROUND + 50}" ${foot} fill="${night ? t.mute : "#d5dbf2"}">A YEAR AGO</text>` +
    `<text class="m" x="${C.x + ringOf(3)}" y="${GROUND + 50}" ${foot} fill="${night ? t.accent : "#ffc861"}">TODAY</text>` +
    `<text class="m" x="${C.x}" y="${GROUND + 50}" ${foot} fill="${night ? t.mute : "#d5dbf2"}">ONE STAR A DAY · BUSIER BURNS BRIGHTER</text>`;

  const glow = (id, colour, op) => `<radialGradient id="${id}"><stop offset="0" stop-color="${colour}" stop-opacity="${op}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`;
  return svgDoc({
    width: W,
    height: H,
    title: "The commit sky: a year of contributions",
    desc:
      `A planetarium dome of the last year on GitHub, one star per day from a year ago on the left horizon to today on the right, brighter for busier days: ${gh.total} contributions over ${gh.activeDays} active days. ` +
      `The brightest day was ${b ? fmt(b.date) : "none yet"} with ${b ? b.count : 0} contributions; the longest streak was ${gh.longestStreak} days. ` +
      `A telescope sweeps the year and reads out each month while Kuro the cat keeps watch beside it.`,
    css: fontCSS(["mono"]) + pulseCSS(anim) + css.join("") + reducedMotion,
    defs:
      frameDefs(t) +
      `<radialGradient id="dome" gradientUnits="userSpaceOnUse" cx="${C.x}" cy="${C.y}" r="${RIM}"><stop offset=".2" stop-color="${k.dome[0]}"/><stop offset=".62" stop-color="${k.dome[1]}"/><stop offset="1" stop-color="${k.dome[2]}"/></radialGradient>` +
      `<linearGradient id="dusk" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${k.glow}" stop-opacity=".5"/><stop offset=".1" stop-color="${k.glow}" stop-opacity=".2"/><stop offset=".3" stop-color="${k.glow}" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="beam"><stop offset="0" stop-color="${k.beam}" stop-opacity="${k.beamOp}"/><stop offset="1" stop-color="${k.beam}" stop-opacity=".06"/></linearGradient>` +
      `<clipPath id="under"><path d="${half(RIM)}"/></clipPath>` +
      k.neb.map((c, i) => glow(`neb${i}`, c, k.nebOp)).join("") +
      glow("halo3", k.flare[3], 0.45) +
      glow("halo4", k.flare[4], 0.6) +
      kuroSymbols("s", { rim: k.rim }),
    body:
      frame(t, W, H, { label: night ? "THE COMMIT SKY" : "A STAR ATLAS OF COMMITS", meta: "REDRAWN EVERY MORNING", live: true, seed: 9, clear: [60, 150, W - 120, H] }) +
      chart +
      `<g clip-path="url(#under)">${clouds}${beam}${shooting}</g>` +
      stars +
      counter +
      notes +
      ground +
      letters +
      caption +
      scope +
      kuro.body,
  });
}
