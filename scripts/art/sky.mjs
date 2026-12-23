// The last year of contributions as a planetarium: a dome over the workshop's
// hill, cut into twelve slices, one a month, with the month's name and its
// total on the rim. Inside a slice every day is one star, on the ring of its
// weekday, and a busier day is a bigger star. The year runs from the left
// horizon, a year ago, to the right one, today. A telescope sweeps across it,
// lighting each slice while the number in the middle reads that month out.
//
// Kept plain on purpose: no clouds, no lines between stars, nothing that has
// to be decoded. If something is added here, it has to replace something.
import { svgDoc, fontCSS, esc, n2, rng } from "../lib/svg.mjs";
import { anim, stepKeyframes, timedKeyframes, reducedMotion } from "../lib/anim.mjs";
import { THEME, frame, frameDefs, pulseCSS } from "../lib/theme.mjs";
import { kuroSymbols, kuroActor } from "../lib/kuro.mjs";
import { MONTHS } from "../lib/github.mjs";

const W = 1000;
const H = 596;
const C = { x: 500, y: 492 }; // the telescope's pivot, and the middle of the dome
const RING = { first: 226, pitch: 26 }; // Sunday's ring, then outwards to Saturday's
const RIM = RING.first + 6 * RING.pitch + 18;
const EDGE = 178; // degrees: where the first week starts, on the left horizon
const GROUND = 520;
const LOOP = 17;
const SWEEP = [0.8, 9.6]; // the telescope crosses the year between these seconds

const LONG = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
const fmt = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
const num = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ",");
const rad = (deg) => (deg * Math.PI) / 180;

const LOOK = {
  night: {
    dome: "#111844", slice: ["#1a225c", "#141b4c"], lit: "#ffe9a8", litOp: 0.2, ring: "#3a4486",
    mag: ["#3f4988", "#8494ee", "#c3cfff", "#ffffff", "#ffc861"],
    beam: "#fff1b8", beamOp: 0.5, glow: "#ff9a5c", glowOp: 0.3,
    far: "#1b2358", near: "#080c22", edge: "#3a4791", tree: "#0c1130",
    tube: ["#e9ecff", "#9aa5dc", "#ffc861"], leg: "#6b76b0", rim: "#4a58b0", low: "#a3abd6", now: "#ffc861",
  },
  day: {
    dome: "#f4f1e6", slice: ["#e3e9f4", "#eef1f5"], lit: "#ffb52e", litOp: 0.32, ring: "#c4c6cf",
    mag: ["#c3c5cf", "#7d8bc9", "#4557ab", "#1b2355", "#d2540f"],
    beam: "#ffb52e", beamOp: 0.5, glow: "#ffd9a0", glowOp: 0.5,
    far: "#c9c4b4", near: "#2a335f", edge: "#141a3a", tree: "#3b4573",
    tube: ["#26305e", "#4a5490", "#b8460f"], leg: "#4a5379", rim: "#7d88c8", low: "#d5dbf2", now: "#ffc861",
  },
};

/** A star in pixels, centred on (x, y): a speck for a day off, then four sizes. */
function star(k, level, x, y) {
  x = Math.round(x);
  y = Math.round(y);
  const r = (a, b, w, h) => `<rect x="${x + a}" y="${y + b}" width="${w}" height="${h}"/>`;
  const cross = (arm, half, core) => r(-arm, -half, arm * 2, half * 2) + r(-half, -arm, half * 2, arm * 2) + r(-core, -core, core * 2, core * 2);
  const shape = [() => r(-1, -1, 2, 2), () => r(-2, -2, 4, 4), () => cross(4, 1, 3), () => cross(7, 1, 3) + r(-5, -2, 10, 4) + r(-2, -5, 4, 10), () => cross(10, 1, 4) + r(-7, -2, 14, 4) + r(-2, -7, 4, 14)][level]();
  return `<g fill="${k.mag[level]}">${shape}</g>`;
}

export function sky(mode, { gh }) {
  const t = THEME[mode];
  const k = LOOK[mode];
  const night = mode === "night";
  const css = [];
  const n = gh.weeks.length;
  const angle = (w) => EDGE - ((w + 0.5) / n) * (EDGE * 2 - 180); // degrees, 180 left, 0 right
  const on = (r, deg) => [C.x + Math.cos(rad(deg)) * r, C.y - Math.sin(rad(deg)) * r];
  const when = (w) => SWEEP[0] + ((w + 0.5) / n) * (SWEEP[1] - SWEEP[0]);
  const ringOf = (weekday) => RING.first + weekday * RING.pitch;

  // ------------------------------------------------ the dome and its slices
  const half = (r) => `M${C.x - r} ${GROUND + 10}V${C.y}A${r} ${r} 0 0 1 ${C.x + r} ${C.y}V${GROUND + 10}z`; // down to the hills
  const inner = RING.first - 20;
  const arc = (r) => `M${n2(on(r, EDGE)[0])} ${n2(on(r, EDGE)[1])}A${r} ${r} 0 0 1 ${n2(on(r, 180 - EDGE)[0])} ${n2(on(r, 180 - EDGE)[1])}`;
  /** One month, from the inner arch to the rim, between two angles. */
  const slice = (a, b) => {
    const p = [on(inner, a), on(RIM, a), on(RIM, b), on(inner, b)].map(([x, y]) => `${n2(x)} ${n2(y)}`);
    return `M${p[0]}L${p[1]}A${RIM} ${RIM} 0 0 1 ${p[2]}L${p[3]}A${inner} ${inner} 0 0 0 ${p[0]}z`;
  };
  const byMonth = new Map();
  for (const d of gh.weeks.flat()) byMonth.set(d.date.slice(0, 7), (byMonth.get(d.date.slice(0, 7)) ?? 0) + d.count);
  const marks = [];
  gh.weeks.forEach((week, w) => {
    const m = week[0].date.slice(0, 7);
    if (w === 0 || m !== gh.weeks[w - 1][0].date.slice(0, 7)) marks.push({ w, m });
  });
  const span = (i) => [i ? when(marks[i].w - 0.5) : SWEEP[0], marks[i + 1] ? when(marks[i + 1].w - 0.5) : SWEEP[1]];

  let chart = `<path d="${half(RIM)}" fill="${k.dome}"/>`;
  let months = "";
  marks.forEach((mark, i) => {
    const end = marks[i + 1]?.w ?? n;
    const d = slice(i ? angle(mark.w - 0.5) : EDGE, marks[i + 1] ? angle(end - 0.5) : 180 - EDGE);
    chart += `<path d="${d}" fill="${k.slice[i % 2]}"/>`;
    // lit while the telescope looks at it
    css.push(stepKeyframes(`lit${i}`, LOOP, [span(i)]));
    chart += `<path d="${d}" fill="${k.lit}" fill-opacity="${k.litOp}" opacity="0" style="${anim(`lit${i}`, LOOP, { timing: "step-end" })}"/>`;
    if (end - mark.w < 3) return;
    const mid = angle((mark.w + end - 1) / 2);
    const total = byMonth.get(mark.m) ?? 0;
    const turned = ([x, y]) => `transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(90 - mid)})" text-anchor="middle"`;
    months += `<text class="m" ${turned(on(RIM + 9, mid))} font-size="17" fill="${total ? t.ink : t.faint}">${num(total)}</text>`;
    months += `<text class="m" ${turned(on(RIM + 28, mid))} font-size="11.5" letter-spacing="1.6" fill="${t.mute}">${MONTHS[Number(mark.m.slice(5)) - 1]}</text>`;
  });
  chart +=
    `<path d="${half(RIM)}" fill="url(#dusk)"/>` +
    `<g fill="none" stroke="${k.ring}" stroke-width="2"><path d="M${C.x - RIM} ${GROUND + 6}V${C.y}A${RIM} ${RIM} 0 0 1 ${C.x + RIM} ${C.y}V${GROUND + 6}"/><path d="${arc(inner)}" stroke-width="1"/></g>` +
    months;

  // ------------------------------------------------------------ the stars
  let stars = "";
  gh.weeks.forEach((week, w) => {
    for (const d of week) stars += star(k, d.level, ...on(ringOf(d.weekday), angle(w)));
  });
  stars = `<g shape-rendering="crispEdges">${stars}</g>`;

  // --------------------------------------------- what the telescope reads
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
    counter += read(`mo${i}`, byMonth.get(mark.m) ?? 0, `${LONG[Number(mark.m.slice(5)) - 1]} ${mark.m.slice(0, 4)}`, [span(i)], 0);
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
  const turn = [[0, `rotate(${-EDGE}deg)`], [SWEEP[0], `rotate(${-EDGE}deg)`], [SWEEP[1], `rotate(${EDGE - 180}deg)`], [LOOP - 2, `rotate(${EDGE - 180}deg)`, "ease-in-out"], [LOOP - 0.4, `rotate(${-EDGE}deg)`], [LOOP, `rotate(${-EDGE}deg)`]];
  css.push(timedKeyframes("turn", LOOP, turn));
  css.push(timedKeyframes("beam", LOOP, [[0, 0], [0.3, 0], [SWEEP[0], 1], [SWEEP[1], 1], [SWEEP[1] + 0.6, 0], [LOOP, 0]], "opacity"));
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
      { act: "alert", until: 2 },
      { act: "idle", until: 5.4 },
      { act: "scratch", until: 6.6 },
      { act: "idle", until: 9.2 },
      { act: "alert", until: 10.4 },
      { act: "tired", until: 11.4 },
      { act: "sleep", until: 15.6 },
      { act: "tired", until: 16.2 },
      { act: "idle", until: LOOP },
    ],
  });
  css.push(kuro.css);

  // --------------------------------------- the notes in the two corners
  const b = gh.brightest?.count ? gh.brightest : null;
  const note = (right, y, value, label) => {
    const x = right ? W - 30 : 30;
    const end = right ? ' text-anchor="end"' : "";
    return `<text class="m" x="${x}" y="${y}"${end} font-size="24" fill="${t.ink}">${esc(value)}</text><text class="m" x="${x}" y="${y + 18}"${end} font-size="11.5" letter-spacing="1.2" fill="${t.mute}">${esc(label)}</text>`;
  };
  let notes = note(false, 92, `${gh.activeDays} DAYS`, "ACTIVE THIS YEAR") + note(false, 146, `${gh.longestStreak} IN A ROW`, "LONGEST STREAK");
  if (b) {
    // the busiest day wears a ring, and so does its note
    const w = gh.weeks.findIndex((week) => week.some((d) => d.date === b.date));
    const [sx, sy] = on(ringOf(b.weekday), angle(w));
    const ring = (x, y, r) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${r}" fill="none" stroke="${k.mag[4]}" stroke-width="2.5"/>`;
    const value = fmt(b.date);
    notes += note(true, 92, value, `BUSIEST · ${b.count} IN A DAY`) + ring(W - 30 - value.length * 14.6 - 32, 84, 9) + ring(sx, sy, 15);
  }

  // what the stars mean, on the ground in front
  const words = (x, end, colour, text) => `<text class="m" x="${x}" y="${GROUND + 47}" text-anchor="${end}" font-size="12" letter-spacing="1.4" fill="${colour}">${text}</text>`;
  const caption =
    words(30, "start", k.low, "A YEAR AGO") +
    words(W - 30, "end", k.now, "TODAY") +
    words(C.x + 12, "end", k.low, "EACH STAR IS A DAY: QUIET") +
    `<g shape-rendering="crispEdges">${[0, 1, 2, 3, 4].map((l) => star(LOOK.night, l, C.x + 30 + [0, 20, 42, 68, 98][l], GROUND + 43)).join("")}</g>` +
    words(C.x + 150, "start", k.low, "BUSY");

  return svgDoc({
    width: W,
    height: H,
    title: "The commit sky: a year of contributions",
    desc:
      `A planetarium dome of the last year on GitHub, cut into a slice for each month with its total on the rim. Every day is a star, bigger for busier days, from a year ago on the left to today on the right: ${gh.total} contributions over ${gh.activeDays} active days. ` +
      `The busiest day was ${b ? fmt(b.date) : "none yet"} with ${b ? b.count : 0} contributions; the longest streak was ${gh.longestStreak} days. ` +
      `A telescope sweeps the year and lights and reads out each month while Kuro the cat keeps watch beside it.`,
    css: fontCSS(["mono"]) + pulseCSS(anim) + css.join("") + reducedMotion,
    defs:
      frameDefs(t) +
      `<linearGradient id="dusk" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${k.glow}" stop-opacity="${k.glowOp}"/><stop offset=".22" stop-color="${k.glow}" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="beam"><stop offset="0" stop-color="${k.beam}" stop-opacity="${k.beamOp}"/><stop offset="1" stop-color="${k.beam}" stop-opacity=".06"/></linearGradient>` +
      kuroSymbols("s", { rim: k.rim }),
    body:
      frame(t, W, H, { label: night ? "THE COMMIT SKY" : "A STAR ATLAS OF COMMITS", meta: "REDRAWN EVERY MORNING", live: true, seed: 9, clear: [60, 150, W - 120, H] }) +
      chart +
      beam +
      stars +
      counter +
      notes +
      ground +
      caption +
      scope +
      kuro.body,
  });
}
