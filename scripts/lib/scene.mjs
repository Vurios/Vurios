// The kit the project scenes are built from: a small pixel stage, dithered
// skies, soft lights, and the laptop, monitor and phone that show the real
// screens of each project.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Pixels } from "./pixels.mjs";
import { n2, scriptsDir } from "./svg.mjs";
import { anim, timedKeyframes } from "./anim.mjs";

export const STAGE = { w: 260, h: 154 }; // canvas pixels
export const K = 2; // SVG units per pixel

export const stage = () => new Pixels(STAGE.w, STAGE.h);

/** Print a canvas, optionally wrapped with a class or style. */
export const print = (p, attrs = "") => `<g shape-rendering="crispEdges"${attrs ? ` ${attrs}` : ""}>${p.toSVG(K)}</g>`;

/** A sprite on its own small canvas, printed with its corner at (x, y). */
export function sprite(rows, palette, x = 0, y = 0, attrs = "") {
  const p = new Pixels(Math.max(...rows.map((r) => r.length)), rows.length);
  p.sprite(0, 0, rows, palette);
  return `<g shape-rendering="crispEdges"${attrs ? ` ${attrs}` : ""}>${p.toSVG(K, { x: x * K, y: y * K })}</g>`;
}

/**
 * Horizontal bands of colour with three rows of ordered dither where one
 * meets the next. `bands` is [[top, colour], ...]; the last runs to `end`.
 */
export function bands(id, list, end) {
  let defs = "";
  let body = "";
  const w = STAGE.w * K;
  const cells = [[[0, 0]], [[0, 0], [1, 1]], [[0, 0], [1, 1], [1, 0]]]; // 25, 50, 75 %
  list.forEach(([y, c], i) => {
    const next = list[i + 1]?.[0] ?? end;
    body += `<rect y="${y * K}" width="${w}" height="${(next - y) * K}" fill="${c}"/>`;
  });
  list.slice(1).forEach(([y, c], i) => {
    cells.forEach((on, j) => {
      const pid = `${id}${i}${j}`;
      defs +=
        `<pattern id="${pid}" width="${2 * K}" height="${2 * K}" patternUnits="userSpaceOnUse"><g fill="${c}" shape-rendering="crispEdges">` +
        on.map(([a, b]) => `<rect x="${a * K}" y="${b * K}" width="${K}" height="${K}"/>`).join("") +
        `</g></pattern>`;
      const from = y - (3 - j) * 2;
      body += `<rect y="${from * K}" width="${w}" height="${2 * K}" fill="url(#${pid})"/>`;
    });
  });
  return { defs, body };
}

/** A soft round light. Returns { defs, body }. Coordinates in pixels. */
export function light(id, x, y, r, colour, opacity = 0.5, attrs = "") {
  return {
    defs: `<radialGradient id="${id}"><stop offset="0" stop-color="${colour}" stop-opacity="${opacity}"/><stop offset=".45" stop-color="${colour}" stop-opacity="${n2(opacity * 0.38)}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`,
    body: `<circle cx="${x * K}" cy="${y * K}" r="${r * K}" fill="url(#${id})"${attrs ? ` ${attrs}` : ""}/>`,
  };
}

const jpg = (name) => `data:image/jpeg;base64,${readFileSync(join(scriptsDir, "data", "screens", `${name}.jpg`)).toString("base64")}`;

/** The project's real screens, cross-fading inside a window of the stage. */
function screens(id, names, { x, y, w, h }, hold = 5) {
  const period = names.length * hold;
  const box = `x="${x * K}" y="${y * K}" width="${w * K}" height="${h * K}" preserveAspectRatio="xMidYMin slice"`;
  let css = "";
  const body = names
    .map((name, i) => {
      const href = jpg(name);
      if (i === 0) return `<image ${box} href="${href}"/>`;
      const a = i * hold;
      const b = a + hold;
      const last = i === names.length - 1;
      css += timedKeyframes(`${id}${i}`, period, [
        [0, 0],
        [a - 0.45, 0],
        [a, 1],
        // the last screen fades back to the first; the others are covered by the next
        ...(last ? [[b - 0.45, 1], [b, 0]] : [[b, 1], [b + 0.05, 0], [period, 0]]),
      ], "opacity");
      return `<image ${box} href="${href}" class="${id}${i}"/>`;
    })
    .join("");
  css += names.map((_, i) => (i ? `.${id}${i}{opacity:0;${anim(`${id}${i}`, period)}}` : "")).join("");
  return { css, body };
}

const METAL = { edge: "#0a0d1e", hi: "#5a628f", body: "#262c4e", lip: "#3b4370", dark: "#12162e" };

/** Bezel round a window of the stage, corners clipped by a pixel. */
function bezel(p, { x, y, w, h }, side, bottom, m = METAL) {
  const X = x - side;
  const Y = y - side;
  const W = w + side * 2;
  const H = h + side + bottom;
  p.rect(X + 1, Y, W - 2, H, m.edge);
  p.rect(X, Y + 1, W, H - 2, m.edge);
  p.rect(X + 2, Y, W - 4, 1, m.hi);
  p.rect(X, Y + 2, 1, H - 4, m.lip);
  p.rect(X + W - 1, Y + 2, 1, H - 4, m.dark);
}

const glare = (id, { x, y, w, h }) => ({
  defs: `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".32" stop-color="#fff" stop-opacity=".05"/><stop offset=".33" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
  body: `<rect x="${x * K}" y="${y * K}" width="${w * K}" height="${h * K}" fill="url(#${id})"/>`,
});

/** An open laptop. `win` is the screen; the base sits right under it. */
export function laptop(id, names, win) {
  const p = stage();
  bezel(p, win, 3, 4);
  p.set(win.x + Math.floor(win.w / 2), win.y - 2, "#5ef2a6");
  const top = win.y + win.h + 4;
  const L = win.x - 11;
  const W = win.w + 22;
  p.rect(win.x + 4, top, win.w - 8, 1, METAL.dark);
  p.rect(L + 1, top + 1, W - 2, 1, "#c3caec");
  p.rect(L, top + 2, W, 2, "#6f79ad");
  p.rect(L + 1, top + 4, W - 2, 1, "#464f80");
  p.rect(L + 4, top + 5, W - 8, 1, METAL.dark);
  p.rect(win.x + Math.floor(win.w / 2) - 12, top + 1, 24, 2, "#464f80");
  const s = screens(id, names, win);
  const g = glare(`${id}g`, win);
  return { css: s.css, defs: g.defs, body: print(p) + s.body + g.body, foot: top + 6 };
}

/** A desktop monitor on a stand. */
export function monitor(id, names, win) {
  const p = stage();
  bezel(p, win, 3, 7);
  const cx = win.x + Math.floor(win.w / 2);
  const under = win.y + win.h + 7;
  p.rect(cx - 2, under - 5, 4, 3, "#ffc861");
  p.rect(cx - 9, under, 18, 7, METAL.body);
  p.rect(cx - 9, under, 18, 2, METAL.dark);
  p.rect(cx - 9, under, 1, 7, METAL.lip);
  p.rect(cx - 21, under + 7, 42, 2, "#6f79ad");
  p.rect(cx - 20, under + 7, 40, 1, "#c3caec");
  p.rect(cx - 19, under + 9, 38, 1, METAL.dark);
  const s = screens(id, names, win);
  const g = glare(`${id}g`, win);
  return { css: s.css, defs: g.defs, body: print(p) + s.body + g.body, foot: under + 10 };
}

/** A phone standing in front of things. */
export function phone(id, name, win) {
  const p = stage();
  const { x, y, w, h } = win;
  p.rect(x - 1, y - 3, w + 2, h + 6, "#05070f");
  p.rect(x - 2, y - 2, w + 4, h + 4, "#05070f");
  p.rect(x - 3, y - 1, w + 6, h + 2, "#05070f");
  p.rect(x - 1, y - 3, w + 2, 1, "#7c86b8");
  p.rect(x - 3, y - 1, 1, h + 2, "#5a628f");
  p.rect(x + w + 2, y - 1, 1, h + 2, "#2a3058");
  p.rect(x + w + 3, y + 14, 1, 9, "#2a3058");
  const g = glare(`${id}g`, win);
  return {
    css: "",
    defs: g.defs + `<clipPath id="${id}c"><rect x="${x * K}" y="${y * K}" width="${w * K}" height="${h * K}" rx="5"/></clipPath>`,
    body: print(p) + `<g clip-path="url(#${id}c)"><image x="${x * K}" y="${y * K}" width="${w * K}" height="${h * K}" preserveAspectRatio="xMidYMin slice" href="${jpg(name)}"/>${g.body}</g>`,
    foot: y + h + 3,
  };
}

/** Collects the pieces of a scene in painting order. */
export class Scene {
  /** `rest` is the second whose keyframes a still picture shows. */
  constructor(rest = 0) {
    this.rest = rest;
    this.css = "";
    this.defs = "";
    this.body = "";
  }
  add(part) {
    if (typeof part === "string") this.body += part;
    else {
      this.css += part.css ?? "";
      this.defs += part.defs ?? "";
      this.body += part.body ?? "";
    }
    return this;
  }
  /** Keyframes in [seconds, value] pairs; returns the style that runs them. */
  play(name, period, points, prop = "transform", timing = "linear") {
    this.css += timedKeyframes(name, period, points, prop);
    // where things stand when motion is turned off
    const still = points.findLast(([at]) => at <= this.rest % period)[1];
    return `style="${prop}:${still};${anim(name, period, { timing })}"`;
  }
}
