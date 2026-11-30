// Kuro, the black cat from the portfolio, acting out a little routine.
// His sprite sheet follows the oneko.js layout (MIT, adryd): 8x4 cells of
// 32x32 pixels. The cells are stored as text in data/kuro.json.
import { readJSON } from "./svg.mjs";
import { Pixels } from "./pixels.mjs";
import { anim, stepKeyframes, timedKeyframes } from "./anim.mjs";

const sheet = readJSON("data/kuro.json");

/** Which cells make up each action ("col,row" in the sheet). */
export const ACTS = {
  idle: ["3,3"],
  alert: ["7,3"],
  tired: ["3,2"],
  scratch: ["5,0", "6,0", "7,0"],
  sleep: ["2,0", "2,1"],
  walkE: ["3,0", "3,1"],
  walkW: ["4,2", "4,3"],
  swatW: ["4,0", "4,1"],
};

/** How long each frame of a looping action lasts, in seconds. */
const FRAME = { walkE: 0.28, walkW: 0.28, scratch: 0.13, sleep: 0.75, swatW: 0.16 };

/**
 * One <symbol> per cell. `rim` paints the dark edge pixels that face the
 * light (above and to the right) so a black cat still reads on a night sky.
 */
export function kuroSymbols(prefix, { rim = null, cells = Object.values(ACTS).flat() } = {}) {
  return [...new Set(cells)]
    .map((cell) => {
      const rows = sheet.cells[cell];
      const empty = (x, y) => y < 0 || x > 31 || rows[y][x] === ".";
      const px = new Pixels(32, 32);
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 32; x++) {
          const ch = rows[y][x];
          if (ch === ".") continue;
          const lit = rim && (ch === "k" || ch === "g") && (empty(x, y - 1) || empty(x + 1, y));
          px.set(x, y, lit ? rim : sheet.palette[ch]);
        }
      return `<symbol id="${prefix}-${cell.replace(",", "-")}" viewBox="0 0 32 32">${px.toSVG(1, { attrs: ' shape-rendering="crispEdges"' })}</symbol>`;
    })
    .join("");
}

/**
 * Kuro following a script over one loop of `period` seconds.
 *
 *   script: [{ act, until, to }] — each step runs until `until` seconds;
 *   walks move him from where he is to x = `to`.
 *   start: x where the loop begins. rest: { act, x } — the still picture.
 *
 * Returns { css, body }; put kuroSymbols(prefix) in <defs>.
 */
export function kuroActor({ prefix, period, start, script, y, size, rest }) {
  const steps = [];
  let t = 0;
  let x = start;
  for (const s of script) {
    const to = s.to ?? x;
    steps.push({ act: s.act, t0: t, t1: s.until, x0: x, x1: to });
    t = s.until;
    x = to;
  }
  if (Math.abs(t - period) > 1e-6) throw new Error(`Kuro's script ends at ${t}s, the loop is ${period}s`);

  const css = [];
  const move = [];
  for (const s of steps) move.push([s.t0, `translate(${s.x0}px,${y}px)`], [s.t1, `translate(${s.x1}px,${y}px)`]);
  css.push(timedKeyframes(`${prefix}-move`, period, move));
  css.push(`.${prefix}-move{transform:translate(${rest.x}px,${y}px);${anim(`${prefix}-move`, period)}}`);

  const groups = [];
  for (const act of Object.keys(ACTS)) {
    const spans = steps.filter((s) => s.act === act).map((s) => [s.t0, s.t1]);
    if (!spans.length && rest.act !== act) continue;
    const cells = ACTS[act];
    css.push(stepKeyframes(`${prefix}-${act}`, period, spans));
    css.push(
      `.${prefix}-${act}{opacity:${rest.act === act ? 1 : 0};${anim(`${prefix}-${act}`, period, { timing: "step-end" })}}`,
    );
    let frames = "";
    if (cells.length > 1) {
      const loop = FRAME[act] * cells.length;
      cells.forEach((cell, i) => {
        const name = `${prefix}-${act}-f${i}`;
        css.push(stepKeyframes(name, loop, [[i * FRAME[act], (i + 1) * FRAME[act]]]));
        css.push(`.${name}{opacity:${i === 0 ? 1 : 0};${anim(name, loop, { timing: "step-end" })}}`);
        frames += `<use class="${name}" href="#${prefix}-${cell.replace(",", "-")}" width="${size}" height="${size}"/>`;
      });
    } else {
      frames = `<use href="#${prefix}-${cells[0].replace(",", "-")}" width="${size}" height="${size}"/>`;
    }
    groups.push(`<g class="${prefix}-${act}">${frames}</g>`);
  }
  return { css: css.join(""), body: `<g class="${prefix}-move">${groups.join("")}</g>` };
}
