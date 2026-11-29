// The last year of contributions as a sky: one star per day, brighter for
// busier days. Kuro walks the year from left to right and the stars light
// up as he passes, then he curls up under today's column.
import { svgDoc, fontCSS, esc, n2 } from "../lib/svg.mjs";
import { anim, stepKeyframes, reducedMotion } from "../lib/anim.mjs";
import { THEME, frame, frameDefs, pulseCSS } from "../lib/theme.mjs";
import { kuroSymbols, kuroActor } from "../lib/kuro.mjs";
import { MONTHS } from "../lib/github.mjs";

const W = 1000;
const H = 320;
const X0 = 74; // first column
const Y0 = 92; // first row
const PITCH = 16.4;
const LOOP = 28;
const WALK_END = 15; // Kuro reaches today at 15s
const KURO_FROM = -70;
const KURO_TO = 924;

const fmt = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;

/** A star as pixel rectangles centred on (cx, cy). */
function star(t, level, cx, cy) {
  const r = (x, y, w, h, extra = "") => `<rect x="${n2(cx + x)}" y="${n2(cy + y)}" width="${w}" height="${h}"${extra}/>`;
  if (level === 0) return `<g fill="${t.starDim}">${r(-1, -1, 2, 2)}</g>`;
  if (level === 1) return `<g fill="${t.star}" opacity=".7">${r(-2, -2, 4, 4)}</g>`;
  if (level === 2) return `<g fill="${t.star}">${r(-2, -2, 4, 4)}<g opacity=".55">${r(-6, -1, 12, 2)}${r(-1, -6, 2, 12)}</g></g>`;
  if (level === 3)
    return `<g fill="${t.star}">${r(-2, -2, 4, 4)}<g opacity=".6">${r(-8, -1, 16, 2)}${r(-1, -8, 2, 16)}</g></g>`;
  return (
    `<g fill="${t.star}" class="tw">${r(-3, -3, 6, 6)}<g opacity=".7">${r(-11, -1, 22, 2)}${r(-1, -11, 2, 22)}</g>` +
    `<g opacity=".45">${r(-6, -6, 2, 2)}${r(4, -6, 2, 2)}${r(-6, 4, 2, 2)}${r(4, 4, 2, 2)}</g></g>`
  );
}

export function sky(mode, { gh }) {
  const t = THEME[mode];
  const night = mode === "night";
  const css = [];
  const kuroX = (time) => KURO_FROM + (time / WALK_END) * (KURO_TO - KURO_FROM);

  // columns, each lighting up when Kuro walks under it
  let grid = "";
  const pos = (w, d) => [X0 + w * PITCH + PITCH / 2, Y0 + d.weekday * PITCH + PITCH / 2];
  const flat = gh.weeks.flatMap((week, w) => week.map((d) => ({ ...d, w })));
  const links = new Map();
  flat.forEach((d, i) => {
    const prev = flat[i - 1];
    if (!prev || !d.count || !prev.count) return;
    const [x1, y1] = pos(prev.w, prev);
    const [x2, y2] = pos(d.w, d);
    links.set(d.w, (links.get(d.w) ?? "") + `M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}`);
  });
  gh.weeks.forEach((week, w) => {
    const cx = X0 + w * PITCH + PITCH / 2;
    const when = Math.min(WALK_END, Math.max(0, ((cx - 32 - KURO_FROM) / (KURO_TO - KURO_FROM)) * WALK_END));
    css.push(stepKeyframes(`c${w}`, LOOP, [[when, LOOP - 0.4]], "opacity", 1, 0.42));
    let stars = "";
    let halo = "";
    for (const d of week) {
      const cy = Y0 + d.weekday * PITCH + PITCH / 2;
      stars += star(t, d.level, cx, cy);
      if (d.level >= 3) halo += `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="${d.level === 4 ? 15 : 10}" fill="url(#halo)" opacity="${night ? 1 : 0.5}"/>`;
    }
    stars = halo + stars;
    const line = links.has(w) ? `<path d="${links.get(w)}" stroke="${t.glow}" stroke-width="1.2" stroke-dasharray="2 3" opacity=".55" fill="none"/>` : "";
    grid += `<g style="${anim(`c${w}`, LOOP, { timing: "step-end" })}">${line}${stars}</g>`;
  });

  // month names over the first week of each month, GitHub style; a
  // partial first week gives way if the next month starts right after it
  const marks = [];
  gh.weeks.forEach((week, w) => {
    const m = week[0].date.slice(0, 7);
    if (w === 0 || m !== gh.weeks[w - 1][0].date.slice(0, 7)) marks.push([w, m]);
  });
  const months = marks
    .filter(([w], i) => (i + 1 < marks.length ? marks[i + 1][0] - w >= 3 : w < gh.weeks.length - 2))
    .map(([w, m]) => `<text class="m" x="${n2(X0 + w * PITCH)}" y="${Y0 - 12}" font-size="11" letter-spacing="1" fill="${t.faint}">${MONTHS[Number(m.slice(5)) - 1]}</text>`)
    .join("");
  const weekdays = [["MON", 1], ["WED", 3], ["FRI", 5]]
    .map(([l, i]) => `<text class="m" x="30" y="${n2(Y0 + i * PITCH + PITCH / 2 + 4)}" font-size="10" letter-spacing="1" fill="${t.faint}">${l}</text>`)
    .join("");

  css.push(`@keyframes tw{0%,100%{opacity:1}50%{opacity:.35}}.tw{${anim("tw", 2.4, { timing: "ease-in-out" })}}`);

  const kuro = kuroActor({
    prefix: "s",
    period: LOOP,
    start: KURO_FROM,
    y: 218,
    size: 64,
    rest: { act: "sleep", x: KURO_TO },
    script: [
      { act: "walkE", until: WALK_END, to: KURO_TO },
      { act: "alert", until: 15.8 },
      { act: "idle", until: 18 },
      { act: "tired", until: 19.2 },
      { act: "sleep", until: 26.4 },
      { act: "alert", until: 27 },
      { act: "walkE", until: LOOP, to: 1010 },
    ],
  });
  css.push(kuro.css);

  const b = gh.brightest;
  const left = b && b.count > 0 ? `BRIGHTEST NIGHT · ${fmt(b.date)} · ${b.count} CONTRIBUTIONS` : "A QUIET YEAR SO FAR";
  const right = `${gh.activeDays} ACTIVE DAYS · LONGEST STREAK ${gh.longestStreak} ${gh.longestStreak === 1 ? "DAY" : "DAYS"}`;
  const body =
    frame(t, W, H, {
      label: night ? "THE SKY OVER LIGAO" : "STAR ATLAS · LIGAO",
      meta: `${gh.total} CONTRIBUTIONS · ONE STAR PER DAY`,
      live: true,
      seed: 9,
      clear: [X0 - 10, Y0 - 30, W - X0, 7 * PITCH + 40],
    }) +
    months +
    weekdays +
    grid +
    `<rect x="30" y="${280}" width="${W - 60}" height="1" fill="${t.line}"/>` +
    kuro.body +
    `<text class="m" x="30" y="302" font-size="11" letter-spacing="1.4" fill="${t.mute}">${esc(left)}</text>` +
    `<text class="m" x="${W - 30}" y="302" text-anchor="end" font-size="11" letter-spacing="1.4" fill="${t.mute}">${esc(right)}</text>`;

  return svgDoc({
    width: W,
    height: H,
    title: "The sky over Ligao: a year of contributions",
    desc:
      `A star chart of the last year on GitHub, one star per day, brighter for busier days: ${gh.total} contributions over ${gh.activeDays} active days. ` +
      `The brightest day was ${b ? fmt(b.date) : "none yet"} with ${b ? b.count : 0} contributions; the longest streak was ${gh.longestStreak} days. ` +
      `Kuro the cat walks the year from left to right and naps under today.`,
    css: fontCSS(["mono"]) + pulseCSS(anim) + css.join("") + reducedMotion,
    defs:
      frameDefs(t) +
      `<radialGradient id="halo"><stop offset="0" stop-color="${t.glow}" stop-opacity=".45"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0"/></radialGradient>` +
      kuroSymbols("s", { rim: night ? "#3e4a96" : null }),
    body,
  });
}
