// The kit the comic panels are drawn with: chunky pixels, printed dots,
// sunburst rays, and a small timeline helper. Coordinates are panel pixels,
// four SVG units each, the same size as the hero's.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Pixels } from "./pixels.mjs";
import { n2, scriptsDir } from "./svg.mjs";
import { anim, timedKeyframes } from "./anim.mjs";

export const K = 4;
export const at = (x, y) => `translate(${n2(x * K)}px,${n2(y * K)}px)`;

const jpg = (name) => `data:image/jpeg;base64,${readFileSync(join(scriptsDir, "data", "screens", `${name}.jpg`)).toString("base64")}`;

export class Panel {
  /** `id` keeps names apart between panels; `rest` is the second a still picture shows. */
  constructor(id, w, h, rest = 0) {
    Object.assign(this, { id, w, h, rest, css: "", defs: "", body: "" });
  }
  canvas() {
    return new Pixels(Math.ceil(this.w / K), Math.ceil(this.h / K));
  }
  add(svg) {
    this.body += svg;
    return this;
  }
  fill(colour) {
    return this.add(`<rect width="${this.w}" height="${this.h}" fill="${colour}"/>`);
  }
  /** Printer's dots, growing from nothing at one edge to `max` at the other. */
  dots(colour, { from = 0, to = 1, max = 8 } = {}) {
    let out = "";
    const step = 8;
    for (let y = 0, i = 0; y <= this.h + step; y += step, i++) {
      const t = (y / this.h - from) / (to - from);
      if (t <= 0) continue;
      out += `<path d="M${i % 2 ? 5 : 0} ${y}H${this.w + 10}" stroke-width="${n2(Math.min(1, t) * max)}"/>`;
    }
    return this.add(`<g stroke="${colour}" stroke-linecap="round" stroke-dasharray="0 10">${out}</g>`);
  }
  /** Rays bursting out of (x, y), in units. */
  rays(colour, x, y, n = 12) {
    let d = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const b = a + Math.PI / n;
      d += `M${x} ${y}L${n2(x + Math.cos(a) * 500)} ${n2(y + Math.sin(a) * 500)}L${n2(x + Math.cos(b) * 500)} ${n2(y + Math.sin(b) * 500)}z`;
    }
    return this.add(`<path d="${d}" fill="${colour}"/>`);
  }
  /** Print a canvas, or a sprite on its own small canvas at (x, y). */
  print(p, attrs = "") {
    return this.add(`<g shape-rendering="crispEdges"${attrs ? ` ${attrs}` : ""}>${p.toSVG(K)}</g>`);
  }
  sprite(rows, palette, x = 0, y = 0, attrs = "") {
    const p = new Pixels(Math.max(...rows.map((r) => r.length)), rows.length);
    p.sprite(0, 0, rows, palette);
    return this.add(`<g shape-rendering="crispEdges"${attrs ? ` ${attrs}` : ""}>${p.toSVG(K, { x: x * K, y: y * K })}</g>`);
  }
  /** Wrap whatever `draw` adds in a group. */
  group(attrs, draw) {
    const before = this.body;
    this.body = "";
    draw();
    this.body = `${before}<g ${attrs}>${this.body}</g>`;
    return this;
  }
  /** Keyframes in [seconds, value] pairs; returns the style that runs them. */
  play(name, period, points, prop = "transform", timing = "linear") {
    const key = `${this.id}-${name}`;
    this.css += timedKeyframes(key, period, points, prop);
    const still = points.findLast(([t]) => t <= this.rest % period)[1];
    return `style="${prop}:${still};${anim(key, period, { timing })}"`;
  }
  /** Shown during [a, b) of the loop, hidden otherwise. */
  during(name, period, spans) {
    const pts = [[0, spans.some(([a]) => a <= 0) ? 1 : 0]];
    for (const [a, b] of spans) {
      if (a > 0) pts.push([a, 1]);
      if (b < period) pts.push([b, 0]);
    }
    pts.push([period, pts[pts.length - 1][1]]);
    return this.play(name, period, pts, "opacity", "step-end");
  }
  /** Two poses, swapped every half `period`. */
  flip(name, period, one, two) {
    this.group(this.during(`${name}1`, period, [[0, period / 2]]), one);
    this.group(this.during(`${name}2`, period, [[period / 2, period]]), two);
    return this;
  }
  /** The project's real screens, one after the other, edge to edge. */
  screens(names, hold = 6) {
    const period = names.length * hold;
    names.forEach((name, i) => {
      const img = `<image width="${this.w}" height="${this.h}" preserveAspectRatio="xMidYMin slice" href="${jpg(name)}"`;
      if (i === 0) return this.add(`${img}/>`);
      const a = i * hold;
      const b = a + hold;
      const out = i === names.length - 1 ? [[b - 0.4, 1], [b, 0]] : [[b, 1], [b + 0.05, 0], [period, 0]];
      this.add(`${img} ${this.play(`s${i}`, period, [[0, 0], [a - 0.4, 0], [a, 1], ...out], "opacity")}/>`);
    });
    return this;
  }
}
