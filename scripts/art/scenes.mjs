// A little world for each project, with its real screens running in the
// middle of it. Kuro the cat turns up in every one.
//
//   Pieces of Home  the Moon: a laser bounces off the little mirrors
//   DevTayo         outdoor movie night on campus; teammates find each other
//   SARO            a flood at night: a pin drops, a rescue boat answers it
//   ARGUSPH         the station's desk: radar, radio, a patrol car outside
//   Library         a reading room where books scan and shelve themselves
//
// Every device stands in the middle of a wide stage and nothing passes in
// front of its screen; the story happens to the left and right of it.
//
// Coordinates are canvas pixels (400 x 150), 2.5 SVG units each.
import { Pixels, art } from "../lib/pixels.mjs";
import { rng, n2 } from "../lib/svg.mjs";
import { anim } from "../lib/anim.mjs";
import { kuroSymbols, kuroActor } from "../lib/kuro.mjs";
import { K, STAGE, Scene, stage, print, sprite, bands, light, laptop, monitor, phone } from "../lib/scene.mjs";

const { w: SW, h: SH } = STAGE;
const px = (v) => `${n2(v * K)}px`;
const at = (x, y) => `translate(${px(x)},${px(y)})`;
/** Shown during [a, b) of the loop, hidden otherwise. */
const during = (s, name, period, spans) => {
  const pts = [[0, spans.some(([a]) => a <= 0) ? 1 : 0]];
  for (const [a, b] of spans) {
    if (a > 0) pts.push([a, 1]);
    if (b < period) pts.push([b, 0]);
  }
  pts.push([period, pts[pts.length - 1][1]]);
  return s.play(name, period, pts, "opacity", "step-end");
};

/** Kuro on the stage, 32 pixels square, cell corner at (x, y). */
function kuro(s, { x, y, rim, script, period, rest }) {
  const acts = [...new Set([rest, ...script.map((k) => k.act)])];
  const cells = { idle: ["3,3"], alert: ["7,3"], tired: ["3,2"], scratch: ["5,0", "6,0", "7,0"], sleep: ["2,0", "2,1"] };
  const actor = kuroActor({ prefix: "k", period, start: x * K, y: y * K, size: 32 * K, rest: { act: rest, x: x * K }, script });
  s.add({ css: actor.css, defs: kuroSymbols("k", { rim, cells: acts.flatMap((a) => cells[a]) }), body: actor.body });
}

function starfield(s, seed, count, yMax, colours, skip = () => false) {
  const r = rng(seed);
  const still = stage();
  const twinkle = [stage(), stage()];
  for (let i = 0; i < count; i++) {
    const x = Math.floor(r() * SW);
    const y = Math.floor(r() * yMax);
    if (skip(x, y)) continue;
    const c = colours[Math.floor(r() * colours.length)];
    (r() < 0.22 ? twinkle[i % 2] : still).set(x, y, c);
  }
  s.add(print(still));
  twinkle.forEach((p, i) => s.add(print(p, s.play(`tw${i}`, 3.2 + i, [[0, 1], [1.4, 0.2], [3.2 + i, 1]], "opacity", "ease-in-out"))));
}

// ------------------------------------------------------------ 01 the Moon
function moon() {
  const s = new Scene(2);
  const r = rng(5);
  s.add(bands("a", [[0, "#04050e"], [26, "#070a1d"], [54, "#0b1031"], [82, "#121743"], [102, "#1b2057"]], 122));
  starfield(s, 41, 230, 106, ["#3a4278", "#6b75b8", "#aab3f0", "#f3f4ff", "#ffe3a8"]);

  // Earth, turning: a strip of map slides behind a round window
  const E = { x: 56, y: 39, r: 25 };
  s.add(light("earthglow", E.x, E.y, 38, "#5aa8ff", 0.4));
  const span = 100;
  const map = new Pixels(span + E.r * 2 + 1, E.r * 2 + 1);
  const wave = (x, y) => {
    const a = ((x % span) / span) * Math.PI * 2;
    return Math.sin(a * 2 + y * 0.21) + Math.sin(a * 3 - y * 0.33 + 1.7) + 0.8 * Math.sin(a * 5 + y * 0.5 + 0.6);
  };
  for (let y = 0; y < map.h; y++)
    for (let x = 0; x < map.w; x++) {
      const land = wave(x, y);
      const cloud = wave(x * 2 + 19, y * 1.9 + 7);
      const pole = Math.abs(y - E.r) > E.r - 3;
      map.set(x, y, pole || cloud > 1.55 ? "#f2f7ff" : land > 0.75 ? (land > 1.5 ? "#c9b57a" : "#58b368") : land > 0.5 ? "#4fb0e8" : "#2a74d8");
    }
  const shade = stage();
  for (let y = -E.r; y <= E.r; y++)
    for (let x = -E.r; x <= E.r; x++) {
      if (x * x + y * y > E.r * E.r) continue;
      const lit = (x * 0.72 - y * 0.5) / E.r; // sunlight from the upper right
      if (lit < -0.52) shade.set(E.x + x, E.y + y, "#070b26e0");
      else if (lit < -0.28) shade.set(E.x + x, E.y + y, (x + y) % 2 ? "#070b26e0" : "#0b123a99");
      else if (lit < -0.05) shade.set(E.x + x, E.y + y, "#0b123a77");
    }
  s.defs += `<clipPath id="globe"><circle cx="${E.x * K + 1}" cy="${E.y * K + 1}" r="${E.r * K}"/></clipPath>`;
  const turn = s.play("turn", 38, [[0, `translateX(${px(-span)})`], [38, "translateX(0)"]], "transform", `steps(${span})`);
  s.add(`<g clip-path="url(#globe)"><g ${turn}><g shape-rendering="crispEdges">${map.toSVG(K, { x: (E.x - E.r) * K, y: (E.y - E.r) * K })}</g></g>${print(shade)}</g>`);

  // a comet, now and then
  const comet = new Pixels(16, 6);
  for (let i = 0; i < 14; i++) comet.set(i, Math.round(5 - i * 0.36), i > 11 ? "#ffffff" : i > 7 ? "#aab3f0" : "#4a5391");
  s.add(
    `<g ${s.play("cometgo", 13, [[0, at(300, 44)], [1.4, at(404, -6)], [13, at(404, -6)]])}><g shape-rendering="crispEdges">${comet.toSVG(K)}</g></g>`,
  );

  // the ground: a curved horizon, lit from the right, pocked with craters
  const g = stage();
  const top = (x) => 109 + ((x - 200) / 200) ** 2 * 7 + Math.sin(x * 0.19) * 0.7 + Math.sin(x * 0.07 + 2) * 1.2;
  const tone = ["#d9ddf2", "#aeb5d6", "#959dc3", "#7f87b0", "#6a719b", "#575e88"];
  const cut = [0, 1.2, 7, 17, 28, 38];
  for (let x = 0; x < SW; x++)
    for (let y = Math.floor(top(x)); y < SH; y++) {
      const d = y - top(x);
      let i = cut.findLastIndex((c) => d >= c - ((x + y) % 2 ? 0 : 1.6));
      if (i < 0) i = 0;
      g.set(x, y, tone[i]);
    }
  const crater = (cx, cy, rx, ry) => {
    for (let y = -ry - 1; y <= ry + 1; y++)
      for (let x = -rx - 1; x <= rx + 1; x++) {
        const d = (x / rx) ** 2 + (y / ry) ** 2;
        if (d <= 1) g.set(cx + x, cy + y, y < -ry * 0.25 || x > rx * 0.55 ? "#4a5079" : "#626992");
        else if (d <= 1.55 && y > 0) g.set(cx + x, cy + y, "#c3c9e6");
      }
  };
  [[18, 134, 10, 3], [66, 142, 13, 4], [168, 138, 8, 2], [246, 143, 15, 4], [312, 137, 7, 2], [368, 140, 13, 4], [296, 120, 5, 2], [384, 120, 6, 2], [96, 124, 5, 2]].forEach((c) => crater(...c));
  for (let i = 0; i < 70; i++) g.set(r() * SW, 118 + r() * 36, r() < 0.5 ? "#4d547e" : "#b9c0e0");

  // a rover crossing the horizon, behind everything
  const rover = art(`
    ....WW................
    ....WB................
    .....W................
    .....W...PPPPPPPPP....
    .....W..PpPpPpPpPp....
    ...GGGGGGGGGGGGGGGG...
    ...GgggOggggggggggG...
    ....GGGGGGGGGGGGGG....
    ..a....a.....a....a...
    .DDD..DDD...DDD..DDD..
    .DdD..DdD...DdD..DdD..
    .DDD..DDD...DDD..DDD..
  `);
  s.add(
    `<g ${s.play("rove", 40, [[0, at(404, 102)], [26, at(-26, 104)], [40, at(-26, 104)]])}>` +
      sprite(rover, { W: "#eceefb", B: "#4fb0e8", P: "#3f5cc0", p: "#6f8cf0", G: "#d9ddf2", g: "#aeb5d6", O: "#ff7a3d", a: "#7f87b0", D: "#2a3058", d: "#8a93c2" }) +
      `</g>`,
  );
  s.add(print(g));

  // the little mirrors on their tilted stand, and the laser they send home
  const M = { x: 30, y: 111 };
  const beam = [stage(), stage(), stage()];
  const from = [M.x + 11, M.y - 1];
  const to = [E.x + 3, E.y + 14];
  const steps = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
  for (let i = 0; i <= steps; i++) {
    const x = from[0] + ((to[0] - from[0]) * i) / steps;
    const y = from[1] + ((to[1] - from[1]) * i) / steps;
    beam[Math.floor(i / 3) % 3].set(x, y, "#7dffc0");
  }
  beam.forEach((p, i) => s.add(`<g opacity=".9">${print(p, during(s, `beam${i}`, 0.6, [[0.2 * i, 0.2 * i + 0.24]]))}</g>`));
  s.add(light("spot", to[0], to[1], 6, "#7dffc0", 0.8, s.play("spotp", 1.2, [[0, 0.5], [0.6, 1], [1.2, 0.5]], "opacity")));
  const mirrors = art(`
    ......WWWWWWWWWWWWWWWW
    .....WbLbLbLbLbLbLbLbW
    ....WLbLbLbLbLbLbLbLW.
    ....WbLbLbLbLbLbLbLbW.
    ...WLbLbLbLbLbLbLbLW..
    ...WbLbLbLbLbLbLbLbW..
    ..WLbLbLbLbLbLbLbLW...
    ..WWWWWWWWWWWWWWWWW...
    ...g......g.....g.....
    ..gg.....gg....gg.....
    .GGGGGGGGGGGGGGGGGG...
  `);
  s.add(sprite(mirrors, { W: "#f3f4ff", b: "#3f5cc0", L: "#a9d4ff", g: "#8a93c2", G: "#c3c9e6" }, M.x, M.y));

  s.add(light("moonscreen", 200, 120, 80, "#ffb98a", 0.3));
  s.add(laptop("p", ["pieces-of-home-1", "pieces-of-home-2", "pieces-of-home-3"], { x: 116, y: 7, w: 168, h: 105 }));

  // the astronaut, waving
  const a = stage();
  const A = { x: 322, y: 89 };
  a.rect(A.x + 1, A.y + 15, 18, 11, "#7f87b0");
  a.rect(A.x + 2, A.y + 15, 16, 1, "#aeb5d6");
  a.rect(A.x + 5, A.y + 16, 11, 13, "#eef0fd");
  a.rect(A.x + 14, A.y + 16, 2, 13, "#c3c8e4");
  a.rect(A.x + 8, A.y + 19, 5, 3, "#3b4370");
  a.set(A.x + 9, A.y + 20, "#5ef2a6");
  a.set(A.x + 11, A.y + 20, "#ff5d6c");
  a.rect(A.x + 5, A.y + 25, 11, 1, "#ff7a3d");
  a.rect(A.x + 5, A.y + 29, 4, 4, "#dfe2f6");
  a.rect(A.x + 12, A.y + 29, 4, 4, "#c3c8e4");
  a.rect(A.x + 4, A.y + 33, 5, 2, "#6a719b");
  a.rect(A.x + 12, A.y + 33, 5, 2, "#6a719b");
  a.rect(A.x + 16, A.y + 17, 3, 8, "#c3c8e4");
  a.rect(A.x + 16, A.y + 24, 3, 2, "#ff7a3d");
  a.disc(A.x + 10, A.y + 8, 8.6, "#c3c8e4");
  a.disc(A.x + 9.6, A.y + 7.6, 7.9, "#f6f7ff");
  a.rect(A.x + 4, A.y + 4, 12, 9, "#141a45");
  a.rect(A.x + 3, A.y + 5, 14, 7, "#141a45");
  // the kid inside the helmet
  a.rect(A.x + 6, A.y + 6, 8, 3, "#5a3423");
  a.rect(A.x + 6, A.y + 8, 8, 4, "#e3a77c");
  a.rect(A.x + 6, A.y + 8, 2, 1, "#5a3423");
  a.set(A.x + 8, A.y + 10, "#1a1220");
  a.set(A.x + 12, A.y + 10, "#1a1220");
  a.rect(A.x + 4, A.y + 5, 3, 1, "#8fd0ff");
  a.rect(A.x + 4, A.y + 6, 1, 2, "#8fd0ff");
  const armA = stage();
  const armB = stage();
  for (const [p, dx] of [[armA, 0], [armB, 2]]) {
    p.rect(A.x + 2, A.y + 15, 4, 4, "#dfe2f6");
    p.rect(A.x + 0 + dx * 0.5, A.y + 11, 3, 6, "#eef0fd");
    p.rect(A.x - 1 + dx, A.y + 8, 3, 4, "#ff7a3d");
  }
  const bob = s.play("bob", 2.4, [[0, "translateY(0)"], [1.2, "translateY(-4px)"], [2.4, "translateY(0)"]], "transform", "steps(2)");
  const shadow = stage();
  shadow.rect(A.x - 1, 124, 22, 2, "#4d547e");
  s.add(print(shadow) + `<g ${bob}>${print(armA, during(s, "wa", 0.8, [[0, 0.4]]))}${print(armB, during(s, "wb", 0.8, [[0.4, 0.8]]))}${print(a)}</g>`);

  // Kuro, in a helmet of his own
  const KX = 72;
  const KY = 117;
  const ks = stage();
  ks.rect(KX + 3, KY + 26, 27, 2, "#4d547e");
  s.add(print(ks));
  kuro(s, { x: KX, y: KY, rim: "#7d88d8", period: 16, rest: "idle", script: [{ act: "idle", until: 6 }, { act: "alert", until: 8 }, { act: "idle", until: 12.5 }, { act: "tired", until: 14 }, { act: "idle", until: 16 }] });
  s.add(
    `<g fill="none" stroke-width="2"><circle cx="${(KX + 16) * K}" cy="${(KY + 7.4) * K}" r="31" fill="#9fd0ff" fill-opacity=".14" stroke="#dbe6ff" stroke-opacity=".85"/></g>` +
      `<g fill="#fff" shape-rendering="crispEdges"><rect x="${(KX + 7) * K}" y="${(KY + 1) * K}" width="${K}" height="${4 * K}"/><rect x="${(KX + 8) * K}" y="${(KY - 1) * K}" width="${3 * K}" height="${K}"/><rect x="${(KX + 9) * K}" y="${(KY + 18) * K}" width="${14 * K}" height="${2 * K}" fill="#ff7a3d"/></g>`,
  );
  return s;
}

// --------------------------------------------------- 02 campus movie night
function campus() {
  const s = new Scene(6);
  const LOOP = 12;
  s.add(bands("b", [[0, "#17153f"], [20, "#231b55"], [40, "#3a2468"], [58, "#5d2f77"], [74, "#8a3f7c"], [88, "#bb5877"], [100, "#e57f72"], [110, "#ffb07c"]], 124));
  starfield(s, 12, 90, 46, ["#6b75b8", "#aab3f0", "#f3f4ff"]);

  // the campus: two halls with lit windows, and trees between them
  const b = stage();
  const hall = (x, y, w, c, roof, seed) => {
    const r = rng(seed);
    b.rect(x, y, w, 124 - y, c);
    b.rect(x - 2, y - 2, w + 4, 2, roof);
    for (let k = 0; k < 9; k++) b.rect(x + w / 2 - 10 + k, y - 3 - k, 20 - k * 2, 1, roof);
    b.disc(x + w / 2, y - 6, 2, "#ffd98a");
    for (let wy = y + 5; wy < 114; wy += 11)
      for (let wx = x + 4; wx < x + w - 5; wx += 8) {
        const lit = r() < 0.62;
        b.rect(wx, wy, 5, 7, lit ? "#ffc861" : "#2a1c4e");
        b.rect(wx + 2, wy, 1, 7, lit ? "#c98a3a" : "#1d1338");
        if (lit) b.rect(wx, wy, 5, 1, "#ffe9b0");
      }
  };
  hall(14, 62, 66, "#3b2458", "#2a1845", 3);
  hall(320, 56, 66, "#3b2458", "#2a1845", 8);
  const tree = (x, y, r2) => {
    b.rect(x - 1, y, 3, 124 - y, "#241338");
    for (const [dx, dy, r3] of [[0, 0, r2], [-r2 * 0.7, 3, r2 * 0.7], [r2 * 0.7, 3, r2 * 0.7]]) b.disc(x + dx, y + dy, r3, "#2b1a45");
    b.disc(x + 1, y - 2, r2 * 0.55, "#3c2459");
  };
  tree(94, 98, 9);
  tree(306, 97, 10);
  tree(2, 100, 9);
  tree(398, 99, 9);
  s.add(print(b));

  // the lawn
  const g = stage();
  const r = rng(77);
  for (let y = 118; y < SH; y++) g.rect(0, y, SW, 1, y < 122 ? "#33496b" : y < 130 ? "#2a3f63" : y < 141 ? "#223558" : "#1a2a4b");
  for (let i = 0; i < 240; i++) {
    const x = Math.floor(r() * SW);
    const y = 119 + Math.floor(r() * 34);
    g.rect(x, y, 1, 2, r() < 0.5 ? "#40598a" : "#16233f");
  }
  s.add(print(g));

  // the screen, on two poles with guy ropes
  const win = { x: 118, y: 9, w: 164, h: 102 };
  const p = stage();
  for (const [x, dir] of [[win.x - 5, -1], [win.x + win.w + 3, 1]]) {
    p.rect(x, win.y - 8, 2, 122 - win.y, "#e9d9ff");
    p.rect(x + 1, win.y - 8, 1, 122 - win.y, "#a78cc9");
    for (let i = 0; i < 30; i++) p.set(x + dir * i * 0.72, 92 + i, "#8d78b5");
  }
  p.rect(win.x - 3, win.y - 3, win.w + 6, win.h + 6, "#0d0b22");
  p.rect(win.x - 2, win.y - 4, win.w + 4, 1, "#e9d9ff");
  s.add(light("halo", 200, 64, 130, "#cfd6ff", 0.22));
  s.add(print(p));
  const show = laptop("d", ["devtayo-1", "devtayo-2", "devtayo-3"], win);
  // only the picture: this one is thrown on a sheet, not a laptop
  const start = show.body.indexOf("<image");
  s.add({ css: show.css, defs: show.defs, body: show.body.slice(start) });

  // festoon lights from hall to pole to hall
  const wire = stage();
  const bulbs = [stage(), stage(), stage()];
  let n = 0;
  const swag = (x0, y0, x1, y1, sag) => {
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0) / (x1 - x0);
      const y = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
      wire.set(x, y, "#0d0b22");
      if ((x - x0) % 16 === 8) {
        const c = ["#ffd98a", "#ff8f7a", "#8fe0ff"][n % 3];
        bulbs[n % 3].rect(x, y + 1, 2, 2, c);
        bulbs[n % 3].set(x, y + 1, "#ffffff");
        s.add(light(`fl${n}`, x + 1, y + 2, 6, c, 0.4));
        n++;
      }
    }
  };
  swag(0, 30, 113, 3, 11);
  swag(286, 3, 399, 28, 11);
  s.add(print(wire));
  bulbs.forEach((q, i) => s.add(print(q, s.play(`bulb${i}`, 2.4, [[0, i === 0 ? 0.45 : 1], [0.8, i === 1 ? 0.45 : 1], [1.6, i === 2 ? 0.45 : 1], [2.4, i === 0 ? 0.45 : 1]], "opacity"))));

  // the projector's throw
  s.defs += `<linearGradient id="throw" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#dfe6ff" stop-opacity=".26"/><stop offset="1" stop-color="#dfe6ff" stop-opacity=".02"/></linearGradient>`;
  s.add(
    `<path d="M${197 * K} ${133 * K}L${win.x * K} ${(win.y + win.h) * K}H${(win.x + win.w) * K}L${203 * K} ${133 * K}z" fill="url(#throw)" ${s.play("flick", 1.7, [[0, 1], [0.5, 0.8], [0.7, 1], [1.2, 0.86], [1.7, 1]], "opacity")}/>`,
  );

  // the audience, from behind
  const person = (hair, shirt, shade, style) => {
    const q = new Pixels(19, 26);
    q.rect(3, 15, 13, 11, shirt);
    q.rect(2, 17, 15, 9, shirt);
    q.rect(14, 16, 2, 10, shade);
    q.rect(8, 12, 3, 4, "#c98a63");
    q.disc(9, 8, 5.4, hair);
    if (style === "long") q.rect(4, 8, 11, 10, hair);
    if (style === "bun") q.disc(9, 1.6, 2.2, hair);
    if (style === "cap") {
      q.rect(4, 3, 11, 4, shirt);
      q.rect(6, 2, 7, 1, shirt);
    }
    if (style === "tail") q.rect(8, 10, 3, 9, hair);
    if (style === "headset") {
      q.rect(3, 6, 2, 5, "#ff5d6c");
      q.rect(14, 6, 2, 5, "#ff5d6c");
      q.rect(5, 2, 9, 1, "#ff5d6c");
    }
    for (let i = 6; i < 12; i++) if (style !== "cap") q.set(i, 3 + (i % 2), "#6d5a8e");
    return q;
  };
  const crowd = [
    [22, 126, "#2a1a2c", "#62c6e8", "#3f94b3", "tail"],
    [47, 124, "#120d22", "#ff8f7a", "#c9634f", "short"],
    [74, 123, "#1b1330", "#4f8fe6", "#3a6cb5", "cap"],
    [95, 127, "#3a2233", "#ff8f7a", "#c9634f", "long"],
    [119, 124, "#120d22", "#5ec48f", "#3f9169", "headset"],
    [141, 128, "#4a2a22", "#ffc861", "#cb9238", "bun"],
    [164, 125, "#1b1330", "#a78cf0", "#7a63bd", "short"],
    [217, 125, "#2a1a2c", "#ff6f91", "#c24a69", "tail"],
    [240, 128, "#120d22", "#62c6e8", "#3f94b3", "short"],
    [262, 124, "#3a2233", "#f3f4ff", "#b9c0e0", "long"],
    [287, 127, "#1b1330", "#5ec48f", "#3f9169", "cap"],
    [311, 124, "#4a2a22", "#a78cf0", "#7a63bd", "bun"],
  ];
  crowd.forEach(([x, y, hair, shirt, shade, style], i) => {
    const q = person(hair, shirt, shade, style);
    const d = 1.6 + (i % 3) * 0.5;
    const move = s.play(`nod${i}`, d, [[0, "translateY(0)"], [d / 2, `translateY(${i % 2 ? 2 : -2}px)`], [d, "translateY(0)"]], "transform", "step-end");
    s.add(`<g ${move}><g shape-rendering="crispEdges">${q.toSVG(K, { x: x * K, y: y * K })}</g></g>`);
  });
  // one of them cannot sit still
  const armUp = stage();
  armUp.rect(180, 124, 3, 12, "#a78cf0");
  armUp.rect(180, 121, 3, 3, "#c98a63");
  s.add(print(armUp, during(s, "hand", LOOP, [[1.6, 5.2]])));

  // the projector
  const pj = stage();
  pj.rect(191, 133, 18, 8, "#2b2f55");
  pj.rect(191, 133, 18, 1, "#8a93c2");
  pj.rect(197, 131, 6, 3, "#dfe6ff");
  pj.rect(193, 137, 2, 1, "#5ef2a6");
  pj.rect(199, 141, 2, 9, "#1a1d3a");
  s.add(print(pj));

  // someone raises a hand, someone across the lawn answers, and they match
  const bubble = (icon, c, tail) => {
    const q = new Pixels(19, 17);
    q.rect(1, 0, 17, 13, "#fffaf0");
    q.rect(0, 1, 19, 11, "#fffaf0");
    q.rect(1, 12, 17, 1, "#d9c9e8");
    q.rect(tail, 13, 4, 1, "#fffaf0");
    q.rect(tail, 14, 2, 1, "#fffaf0");
    q.sprite(4, 3, icon, { X: c, o: "#3b2458" });
    return q;
  };
  const code = art(`
    ..X......X.
    .X......X..
    X...X..X..X
    X..X..X...X
    X.X...X...X
    .X......X..
    ..X......X.
  `).map((l, i) => ["...X...X...", "..X..X.X...", ".X...X..X..", "X....X...X.", ".X..X...X..", "..X.X..X...", "...X..X...."][i]);
  const pen = art(`
    .......XX..
    ......XXXX.
    .....XXXX..
    ....XXXX...
    ...XXXX....
    ..oXX......
    ..oo.......
  `);
  const pop = (name, a, z) =>
    s.play(name, LOOP, [[0, "scale(0)"], [a, "scale(0)"], [a + 0.18, "scale(1.15)"], [a + 0.32, "scale(1)"], [z, "scale(1)"], [z + 0.18, "scale(0)"], [LOOP, "scale(0)"]]);
  const say = (name, q, x, y, a, z) =>
    s.add(`<g transform="translate(${(x + 9) * K} ${(y + 14) * K})"><g ${pop(name, a, z)}><g transform="translate(${-9 * K} ${-14 * K})" shape-rendering="crispEdges">${q.toSVG(K)}</g></g></g>`);
  say("sayA", bubble(code, "#2f7fe8", 8), 165, 112, 1.8, 9.6);
  say("sayB", bubble(pen, "#e8364e", 4), 217, 112, 3.4, 9.6);
  const link = stage();
  for (let x = 186; x < 216; x += 3) link.rect(x, 118, 2, 1, "#ffd98a");
  s.add(print(link, during(s, "linked", LOOP, [[4.6, 9.6]])));
  const heart = art(`
    .XX.XX.
    XXXXXXX
    XXXXXXX
    .XXXXX.
    ..XXX..
    ...X...
  `);
  s.add(
    `<g transform="translate(${200.5 * K} ${118.5 * K})"><g ${pop("match", 4.8, 9.6)}><g transform="translate(${-3.5 * K} ${-3 * K})">${sprite(heart, { X: "#ff5d6c" })}</g></g></g>`,
  );

  // Kuro got here early
  kuro(s, { x: 350, y: 119, rim: "#8d6fc4", period: LOOP, rest: "idle", script: [{ act: "idle", until: 5 }, { act: "scratch", until: 7 }, { act: "idle", until: 10 }, { act: "tired", until: 11 }, { act: "idle", until: LOOP }] });
  return s;
}

// ------------------------------------------------------- 03 flood response
function storm() {
  const s = new Scene(10);
  const LOOP = 18;
  s.add(bands("c", [[0, "#0a1020"], [22, "#0f1930"], [46, "#162642"], [70, "#1f3654"], [92, "#2b4866"]], 122));

  // lightning: the whole sky, and the bolt itself
  const flash = [[3.0, 3.12], [3.24, 3.5], [12.0, 12.1], [12.2, 12.42]];
  s.add(`<g ${during(s, "sheet", LOOP, flash)}><rect width="${SW * K}" height="${122 * K}" fill="#9fc4ff" opacity=".3"/></g>`);
  const bolt = stage();
  let bx = 336;
  const zig = rng(9);
  for (let y = 12; y < 78; y++) {
    bx += zig() < 0.5 ? -1 : zig() < 0.35 ? 1.6 : 0;
    bolt.rect(bx, y, y < 46 ? 2 : 1, 1, "#f6fbff");
    if (y === 40) for (let j = 0; j < 14; j++) bolt.set(bx + 2 + j * 0.8, y + j, "#bcd8ff");
  }
  s.add(print(bolt, during(s, "bolt", LOOP, [[3.0, 3.12], [3.24, 3.44]])));

  // cloud bank, drifting
  const cloud = new Pixels(SW * 2, 26);
  const cr = rng(31);
  for (let i = 0; i < 34; i++) {
    const x = Math.floor(cr() * SW);
    const y = Math.floor(cr() * 10);
    const d = 7 + cr() * 9;
    for (const o of [-SW, 0, SW]) {
      cloud.disc(x + o + SW, y, d, "#26364f");
      cloud.disc(x + o + SW, y - 2, d, "#1b2940");
    }
  }
  for (const y of [0, 1, 2, 3]) cloud.rect(0, y, SW * 2, 1, "#141f33");
  s.add(`<g ${s.play("drift", 90, [[0, `translateX(${px(-SW)})`], [90, "translateX(0)"]])}>${print(cloud)}</g>`);

  // the city, two rows deep
  const city = stage();
  const w = rng(55);
  const block = (x, y, bw, c, edge, lit) => {
    city.rect(x, y, bw, 122 - y, c);
    city.rect(x, y, bw, 1, edge);
    for (let wy = y + 4; wy < 108; wy += 6)
      for (let wx = x + 2; wx < x + bw - 2; wx += 4) if (w() < lit) city.rect(wx, wy, 2, 3, w() < 0.75 ? "#ffcf7a" : "#a9dcff");
  };
  for (let x = -4; x < SW; ) {
    const bw = 14 + Math.floor(w() * 12);
    block(x, 48 + Math.floor(w() * 26), bw, "#1b2e49", "#28405f", 0.16);
    x += bw + 1;
  }
  [[-3, 72, 19], [17, 60, 20], [62, 68, 22], [86, 52, 20], [294, 60, 21], [317, 74, 18], [337, 54, 26], [366, 68, 18], [386, 46, 20]].forEach(([x, y, bw]) => block(x, y, bw, "#122036", "#35527a", 0.42));
  city.rect(26, 50, 1, 10, "#35527a");
  city.rect(350, 42, 1, 12, "#35527a");
  s.add(print(city));
  const aerial = stage();
  aerial.set(26, 49, "#ff5d6c");
  aerial.set(350, 41, "#ff5d6c");
  s.add(print(aerial, during(s, "aerial", 2, [[0, 1]])));

  // the flood, with the windows broken up in it
  const water = stage();
  for (let y = 108; y < 134; y++) water.rect(0, y, SW, 1, y < 110 ? "#4f7f9c" : y < 114 ? "#2f5a78" : y < 121 ? "#244a67" : "#1c3b56");
  s.add(print(water));
  [0, 1].forEach((k) => {
    const q = new Pixels(SW + 24, 26);
    const wr = rng(100 + k);
    for (let i = 0; i < 80; i++) {
      const y = 2 + Math.floor(wr() * 22);
      const x = Math.floor(wr() * SW);
      q.rect(x, y, 3 + Math.floor(wr() * 7), 1, wr() < 0.25 ? "#ffcf7a" : k ? "#6fa3bf" : "#3f7391");
    }
    s.add(`<g ${s.play(`flow${k}`, 4 + k * 2, [[0, at(-12, 108)], [2 + k, at(-4, 108)], [4 + k * 2, at(-12, 108)]], "transform", "steps(5)")}><g shape-rendering="crispEdges" opacity=".75">${q.toSVG(K)}</g></g>`);
  });

  // a house with water at the windows and someone on the roof
  const house = stage();
  const H = { x: 24, y: 91 };
  for (let k = 0; k < 10; k++) house.rect(H.x + 10 - k, H.y + k, 9 + k * 2, 1, k === 0 ? "#ff9c7a" : k % 3 ? "#b34a3a" : "#8f3a30");
  house.rect(H.x + 3, H.y + 10, 23, 12, "#d9c6a4");
  house.rect(H.x + 3, H.y + 10, 23, 1, "#9c8763");
  house.rect(H.x + 7, H.y + 13, 6, 5, "#ffcf7a");
  house.rect(H.x + 17, H.y + 13, 6, 5, "#ffcf7a");
  house.rect(H.x + 1, H.y + 19, 27, 4, "#2f5a78");
  house.rect(H.x, H.y + 19, 29, 1, "#a9d6ea");
  s.add(print(house));
  const waver = (up) => {
    const q = stage();
    const x = H.x + 13;
    const y = H.y - 11;
    q.rect(x, y + 4, 5, 7, "#ffc861");
    q.disc(x + 2, y + 1.6, 2.2, "#2a1a2c");
    q.rect(x + 1, y + 2, 3, 2, "#e3a77c");
    q.rect(up ? x - 2 : x - 3, up ? y - 1 : y + 2, 2, 5, "#e3a77c");
    q.rect(up ? x + 5 : x + 6, up ? y - 1 : y + 2, 2, 5, "#e3a77c");
    return print(q);
  };
  s.add(`<g ${during(s, "onroof", LOOP, [[0, 9.4], [16.6, LOOP]])}><g ${during(s, "wup", 0.8, [[0, 0.4]])}>${waver(true)}</g><g ${during(s, "wdn", 0.8, [[0.4, 0.8]])}>${waver(false)}</g></g>`);

  // the report: a red pin drops on the house and turns green when it is done
  const pin = (c, d, mark) => {
    const q = new Pixels(13, 17);
    q.disc(6, 6, 6, d);
    q.disc(6, 5.6, 5.4, c);
    for (let k = 0; k < 5; k++) q.rect(3 + k * 0.7, 11 + k, 7 - k * 1.4, 1, d);
    q.sprite(3, 2, mark, { X: "#ffffff" });
    return q;
  };
  const bang = [".......", "...X...", "...X...", "...X...", "...X...", ".......", "...X..."];
  const tick = [".......", "......X", ".....XX", "X...XX.", "XX.XX..", ".XXX...", "..X...."];
  const drop = s.play("pin", LOOP, [[0, at(33, -20)], [0.8, at(33, -20)], [1.2, at(33, 59)], [1.32, at(33, 55)], [1.45, at(33, 59)], [8.8, at(33, 59)], [9.0, at(33, 55)], [9.2, at(33, 59)], [16.6, at(33, 59)], [17, at(33, -20)], [LOOP, at(33, -20)]]);
  s.add(
    `<g ${drop}><g ${during(s, "pinred", LOOP, [[0, 9]])}><g shape-rendering="crispEdges">${pin("#ff4d5e", "#a81f35", bang).toSVG(K)}</g></g>` +
      `<g ${during(s, "pingreen", LOOP, [[9, LOOP]])}><g shape-rendering="crispEdges">${pin("#3fcf8e", "#1b7a52", tick).toSVG(K)}</g></g></g>`,
  );

  // the rescue boat: across the flood, behind the screens, and home again
  const boat = art(`
    ..........YY..................
    ..........YY..................
    ...........P......RRR.........
    ...........P.....RRRRR........
    ...........P.....KFFFK........
    ...........P......FFF.........
    ...........P....OOOOOOO.......
    ...........P...OOwOOwOOO......
    ...........P...FOwOOwOOF......
    .OOOOOOOOOOOOOOOOOOOOOOOOOOOO.
    OooooooooooooooooooooooooooooO
    .OwwwwwwwwwwwwwwwwwwwwwwwwwwO.
    ..OooooooooooooooooooooooooO..
    ...dddddddddddddddddddddddd...
  `);
  const boatC = { Y: "#fff1b8", P: "#8a93c2", R: "#ffffff", K: "#2a1a2c", F: "#e3a77c", O: "#ff7a3d", o: "#e0591f", w: "#fff1d6", d: "#143049" };
  const go = s.play("boat", LOOP, [[0, at(404, 100)], [2.2, at(404, 100)], [9, at(60, 103)], [11.4, at(60, 103)], [17.4, at(408, 100)], [LOOP, at(408, 100)]], "transform", "ease-in-out");
  s.defs += `<linearGradient id="search" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff1b8" stop-opacity=".45"/><stop offset="1" stop-color="#fff1b8" stop-opacity="0"/></linearGradient>`;
  s.add(
    `<g ${go}><g ${s.play("sway", 1.4, [[0, "translateY(0)"], [0.7, "translateY(2px)"], [1.4, "translateY(0)"]], "transform", "step-end")}>` +
      `<path d="M25 2L-70 -14V40L25 8z" fill="url(#search)"/>` +
      sprite(boat, boatC) +
      `<g fill="#a9d6ea" shape-rendering="crispEdges"><rect x="-10" y="32" width="12" height="2.5"/><rect x="70" y="32" width="17" height="2.5"/></g></g></g>`,
  );

  // rain, two depths
  const rain = (id, w0, h0, n, len, c, op, dur, seed) => {
    const rr = rng(seed);
    let d = "";
    for (let i = 0; i < n; i++) {
      const x = Math.floor((rr() * w0) / 2) * 2;
      const y = Math.floor((rr() * h0) / 2) * 2;
      for (let k = 0; k < len; k++) d += `<rect x="${(((x - k * 2) % w0) + w0) % w0}" y="${(y + k * 6) % h0}" width="2" height="6"/>`;
    }
    s.defs += `<pattern id="${id}" width="${w0}" height="${h0}" patternUnits="userSpaceOnUse"><g fill="${c}" shape-rendering="crispEdges">${d}</g></pattern>`;
    return `<g ${s.play(`${id}f`, dur, [[0, "translate(0,0)"], [dur, `translate(${-w0}px,${h0 * 3}px)`]])}><rect x="0" y="${-h0 * 3}" width="${SW * K + w0}" height="${SH * K + h0 * 3}" fill="url(#${id})" opacity="${op}"/></g>`;
  };
  s.add(rain("rainb", 120, 120, 16, 2, "#8fb8d8", 0.45, 1.5, 4));

  // the ledge everything stands on, wet
  const ledge = stage();
  ledge.rect(0, 128, SW, 26, "#141c2e");
  ledge.rect(0, 127, SW, 1, "#6d86a8");
  ledge.rect(0, 128, SW, 3, "#2c3c58");
  ledge.rect(0, 131, SW, 1, "#0c1220");
  const lr = rng(8);
  for (let i = 0; i < 46; i++) ledge.rect(lr() * SW, 133 + lr() * 20, 3 + lr() * 9, 1, lr() < 0.4 ? "#31466a" : "#0e1626");
  s.add(print(ledge));
  s.add(light("wet", 200, 138, 84, "#7fb2ff", 0.24));
  s.add(laptop("s", ["saro-1", "saro-2"], { x: 106, y: 17, w: 160, h: 100 }));
  s.add(phone("sp", "saro-phone", { x: 252, y: 36, w: 45, h: 100 }));
  // the phone buzzes as the report goes in
  s.add(
    `<g fill="none" stroke="#ff5d6c" stroke-width="4" ${during(s, "buzz", LOOP, [[0.3, 0.5], [0.7, 0.9], [1.1, 1.3]])}><path d="M${303 * K} ${46 * K}q12 15 0 30M${309 * K} ${42 * K}q20 25 0 50"/></g>`,
  );
  // splashes on the ledge
  [0, 1].forEach((k) => {
    const q = stage();
    const sr = rng(60 + k);
    for (let i = 0; i < 16; i++) {
      const x = Math.floor(sr() * SW);
      const y = 130 + Math.floor(sr() * 22);
      q.set(x, y, "#b9d8f0");
      q.set(x - 2, y - 1, "#7fa6c6");
      q.set(x + 2, y - 1, "#7fa6c6");
    }
    s.add(print(q, during(s, `spl${k}`, 0.5, [[k * 0.25, k * 0.25 + 0.25]])));
  });

  // Kuro keeps dry
  const U = { x: 336, y: 119 };
  kuro(s, { x: U.x, y: U.y, rim: "#5f86b8", period: LOOP, rest: "idle", script: [{ act: "idle", until: 3 }, { act: "alert", until: 5 }, { act: "idle", until: 12 }, { act: "alert", until: 13.4 }, { act: "idle", until: LOOP }] });
  // the nearer rain keeps clear of the screens
  s.defs += `<clipPath id="dry"><rect width="${98 * K}" height="${SH * K}"/><rect x="${304 * K}" width="${96 * K}" height="${SH * K}"/></clipPath>`;
  s.add(`<g clip-path="url(#dry)">${rain("rainf", 160, 160, 12, 3, "#cfe6ff", 0.45, 1.1, 21)}</g>`);
  const um = stage();
  const cx = U.x + 16;
  for (let y = 0; y < 11; y++) {
    const half = Math.round(Math.sqrt(1 - ((11 - y) / 11.5) ** 2) * 19);
    for (let x = -half; x <= half; x++) {
      const rib = Math.floor(((x + 19) / 38) * 5);
      if (y === 10 && Math.abs(((x + 19) % 7.6) - 3.8) < 2) continue;
      um.set(cx + x, U.y - 14 + y, rib % 2 ? "#ffc861" : "#ff5d6c");
    }
  }
  um.rect(cx, U.y - 16, 1, 3, "#f3f4ff");
  um.rect(cx + 14, U.y - 5, 1, 32, "#c9cff7");
  um.rect(cx - 10, U.y - 12, 5, 1, "#ffd0d6");
  s.add(print(um));
  return s;
}

// ------------------------------------------------------ 04 the station desk
function station() {
  const s = new Scene(8);
  const LOOP = 16;
  const wall = stage();
  wall.rect(0, 0, SW, 124, "#101a3c");
  for (let y = 0; y < 124; y += 1) if (y > 84) wall.rect(0, y, SW, 1, "#0c1430");
  wall.rect(0, 84, SW, 1, "#2b3a78");
  wall.rect(0, 85, SW, 1, "#070c20");
  for (let x = 12; x < SW; x += 26) wall.rect(x, 88, 1, 36, "#070c20");
  for (let x = 13; x < SW; x += 26) wall.rect(x, 88, 1, 36, "#1a2654");
  s.add(print(wall));

  // the window: a night street, blinds half down, a patrol car going by
  const Win = { x: 314, y: 12, w: 62, h: 54 };
  const out = stage();
  out.rect(Win.x - 3, Win.y - 3, Win.w + 6, Win.h + 6, "#3a4b92");
  out.rect(Win.x - 3, Win.y - 3, Win.w + 6, 1, "#7f92d8");
  out.rect(Win.x, Win.y, Win.w, Win.h, "#1a1f4e");
  out.rect(Win.x, Win.y + 18, Win.w, Win.h - 18, "#262b63");
  out.disc(Win.x + 50, Win.y + 14, 4, "#f5ecd2");
  const wr = rng(17);
  for (const [x, y, w] of [[0, 24, 11], [12, 18, 9], [22, 28, 13], [36, 22, 11], [48, 30, 14]]) {
    out.rect(Win.x + x, Win.y + y, w, Win.h - y, "#0d1232");
    for (let wy = y + 3; wy < 42; wy += 5) for (let wx = x + 2; wx < x + w - 2; wx += 3) if (wr() < 0.45) out.rect(Win.x + wx, Win.y + wy, 1, 2, "#ffc861");
  }
  out.rect(Win.x, Win.y + 45, Win.w, 9, "#070a20");
  s.add(print(out));
  const car = art(`
    ........RRBB..........
    .......WWWWWWWW.......
    ......WGGGWGGGGW......
    .....WGGGGWGGGGGW.....
    .WWWWWWWWWWWWWWWWWWW..
    YWNNNNNNNNNNNNNNNNNWr.
    .WWWWWWWWWWWWWWWWWWWW.
    ..KKK..........KKK....
    ..KgK..........KgK....
  `);
  s.defs += `<clipPath id="pane"><rect x="${Win.x * K}" y="${Win.y * K}" width="${Win.w * K}" height="${Win.h * K}"/></clipPath>`;
  const carGo = s.play("patrol", LOOP, [[0, at(400, 49)], [2, at(400, 49)], [7, at(286, 49)], [LOOP, at(286, 49)]]);
  const beacon = (a, b) => `<g ${during(s, "bcr", 0.5, [[0, 0.25]])}>${a}</g><g ${during(s, "bcb", 0.5, [[0.25, 0.5]])}>${b}</g>`;
  s.add(light("carr", 9, 1, 20, "#ff3b55", 0.85));
  s.body = s.body.slice(0, s.body.lastIndexOf("<circle")); // the light is used inside the car instead
  s.add(light("carb", 9, 1, 20, "#3b8bff", 0.85));
  s.body = s.body.slice(0, s.body.lastIndexOf("<circle"));
  s.add(
    `<g clip-path="url(#pane)"><g ${carGo}>${sprite(car, { R: "#ff3b55", B: "#3b8bff", W: "#f3f4ff", G: "#7fb2ff", N: "#24408f", Y: "#fff1b8", r: "#ff5d6c", K: "#05070f", g: "#8a93c2" })}` +
      beacon(`<circle cx="18" cy="2" r="40" fill="url(#carr)"/>`, `<circle cx="20" cy="2" r="40" fill="url(#carb)"/>`) +
      `</g></g>`,
  );
  const blinds = stage();
  for (let y = Win.y; y < Win.y + 14; y += 3) {
    blinds.rect(Win.x, y, Win.w, 2, "#51629f");
    blinds.rect(Win.x, y, Win.w, 1, "#8698d6");
  }
  blinds.rect(Win.x + Win.w / 2, Win.y, 1, Win.h, "#3a4b92");
  blinds.rect(Win.x + 5, Win.y + 14, 1, 9, "#c9cff7");
  blinds.rect(Win.x - 4, Win.y + Win.h + 1, Win.w + 8, 3, "#51629f");
  blinds.rect(Win.x - 4, Win.y + Win.h + 1, Win.w + 8, 1, "#8698d6");
  s.add(print(blinds));

  // the radar on the other wall
  const R = { x: 56, y: 40, r: 26 };
  s.add(light("radarglow", R.x, R.y, 40, "#45e3a0", 0.16));
  const dish = stage();
  dish.disc(R.x, R.y, R.r + 3, "#3a4b92");
  dish.disc(R.x, R.y, R.r + 2, "#070c20");
  dish.disc(R.x, R.y, R.r, "#06231f");
  for (let a = 0; a < 720; a++) {
    const t = (a / 720) * Math.PI * 2;
    for (const q of [R.r, 17, 9]) dish.set(R.x + Math.cos(t) * q, R.y + Math.sin(t) * q, q === R.r ? "#2f8f6c" : "#12503f");
  }
  dish.rect(R.x - R.r, R.y, R.r * 2 + 1, 1, "#12503f");
  dish.rect(R.x, R.y - R.r, 1, R.r * 2 + 1, "#12503f");
  s.add(print(dish));
  const rr = R.r * K;
  const spin = s.play("spin", 4, [[0, "rotate(0deg)"], [4, "rotate(360deg)"]]);
  let wedge = "";
  for (let i = 0; i < 8; i++) {
    const a0 = (-i * 8 * Math.PI) / 180;
    const a1 = (-(i + 1) * 8 * Math.PI) / 180;
    wedge += `<path d="M0 0L${n2(Math.cos(a0) * rr)} ${n2(Math.sin(a0) * rr)}L${n2(Math.cos(a1) * rr)} ${n2(Math.sin(a1) * rr)}z" fill="#5ef2a6" opacity="${n2(0.5 - i * 0.06)}"/>`;
  }
  s.add(`<g transform="translate(${R.x * K + 1} ${R.y * K + 1})"><g ${spin}>${wedge}<rect y="-1" width="${rr}" height="2" fill="#c9ffe2"/></g></g>`);
  [[13, -11, "#ff5d6c"], [-11, -6, "#ffc861"], [6, 14, "#5ef2a6"], [-15, 11, "#ff5d6c"]].forEach(([x, y, c], i) => {
    const hit = (((Math.atan2(y, x) * 180) / Math.PI + 360) % 360) / 90; // seconds into the sweep
    const q = stage();
    q.rect(R.x + x - 1, R.y + y - 1, 3, 3, c);
    const pts = hit < 3.6 ? [[0, 0.15], [hit, 0.15], [hit + 0.01, 1], [4, 0.25]] : [[0, 1], [2, 0.2], [hit, 0.15], [4, 1]];
    s.add(print(q, s.play(`blip${i}`, 4, pts, "opacity")));
  });

  // the desk, with a warm lamp on it
  const desk = stage();
  desk.rect(0, 122, SW, 1, "#d69a64");
  desk.rect(0, 123, SW, 4, "#9c6a46");
  desk.rect(0, 127, SW, 1, "#4a2f26");
  desk.rect(0, 128, SW, 26, "#6b4634");
  const gr = rng(23);
  for (let i = 0; i < 40; i++) desk.rect(gr() * SW, 130 + gr() * 23, 8 + gr() * 24, 1, gr() < 0.5 ? "#7d5440" : "#5a3a2c");
  s.add(print(desk));
  s.add(light("deskglow", 193, 128, 84, "#8fb8ff", 0.24));

  // red and blue across the whole room while the car passes
  s.defs +=
    `<linearGradient id="washr" x1="1" x2="0"><stop offset="0" stop-color="#ff3b55" stop-opacity=".2"/><stop offset=".6" stop-color="#ff3b55" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="washb" x1="1" x2="0"><stop offset="0" stop-color="#3b8bff" stop-opacity=".22"/><stop offset=".6" stop-color="#3b8bff" stop-opacity="0"/></linearGradient>`;
  const full = `width="${SW * K}" height="${SH * K}"`;
  s.add(`<g ${during(s, "wash", LOOP, [[2.6, 6.6]])}><g ${during(s, "wr", 0.5, [[0, 0.25]])}><rect ${full} fill="url(#washr)"/></g><g ${during(s, "wb", 0.5, [[0.25, 0.5]])}><rect ${full} fill="url(#washb)"/></g></g>`);

  const m = monitor("m", ["argusph-1", "argusph-2"], { x: 114, y: 7, w: 150, h: 94 });
  s.add(m);

  // on the desk: the radio, and a coffee that has been a long night
  const set = stage();
  const D = { x: 314, y: 98 };
  set.rect(D.x, D.y - 12, 2, 14, "#8a93c2");
  set.rect(D.x, D.y, 14, 29, "#1a2140");
  set.rect(D.x, D.y, 14, 1, "#5a6bb0");
  set.rect(D.x + 13, D.y, 1, 29, "#0b1029");
  set.rect(D.x + 2, D.y + 3, 10, 6, "#0d3b30");
  set.rect(D.x + 3, D.y + 5, 6, 1, "#5ef2a6");
  for (let y = 12; y < 25; y += 2) set.rect(D.x + 3, D.y + y, 8, 1, "#3b4a86");
  s.add(print(set));
  const led = stage();
  led.rect(D.x + 10, D.y - 3, 2, 2, "#ff5d6c");
  s.add(print(led, during(s, "led", 1, [[0, 0.5]])));
  s.add(
    `<g fill="none" stroke="#5ef2a6" stroke-width="3" ${during(s, "call", LOOP, [[1, 1.3], [1.6, 1.9], [2.2, 2.5], [9, 9.3], [9.6, 9.9]])}><path d="M${(D.x + 5) * K} ${(D.y - 16) * K}q10 10 0 20M${(D.x + 10) * K} ${(D.y - 19) * K}q16 16 0 32"/></g>`,
  );
  const cup = art(`
    WWWWWWWWWW...
    WbbbbbbbbWWW.
    WWWWWWWWWW.W.
    WWWYYWWWWs.W.
    WWYYYYWWWs.W.
    WWWYYWWWWsWW.
    WWWWWWWWWs...
    WWWWWWWWss...
    .ssssssss....
  `);
  s.add(sprite(cup, { W: "#f3f4ff", b: "#5a3423", s: "#aab3d8", Y: "#ffc861" }, 346, 126));
  [0, 1].forEach((k) => {
    const q = stage();
    for (let i = 0; i < 9; i++) q.set(349 + Math.round(Math.sin((i + k * 3) * 0.9) * 1.4), 123 - i, "#c9cff7");
    for (let i = 0; i < 6; i++) q.set(353 + Math.round(Math.sin((i + k * 3) * 0.9 + 2) * 1.2), 123 - i, "#8a93c2");
    s.add(`<g opacity=".7">${print(q, during(s, `steam${k}`, 1.2, [[k * 0.6, k * 0.6 + 0.6]]))}</g>`);
  });

  s.add(phone("ap", "argusph-phone", { x: 246, y: 37, w: 44, h: 97 }));

  // Officer Kuro
  const C = { x: 58, y: 99 };
  const sh = stage();
  sh.rect(C.x + 4, C.y + 26, 28, 2, "#5a3a2c");
  s.add(print(sh));
  kuro(s, { x: C.x, y: C.y, rim: "#5f77d8", period: LOOP, rest: "idle", script: [{ act: "idle", until: LOOP }] });
  const cap = art(`
    .....NNNNNNN.....
    ...NNNNNNNNNNN...
    ..NNNNNNYNNNNNNN.
    .NNNNNNYYYNNNNNNN
    ..nnnnnnYnnnnnnn.
    ...KKKKKKKKKKKK..
    ....HKKKKKKKKK...
  `);
  s.add(sprite(cap, { N: "#2f4fae", n: "#1c3178", Y: "#ffd23a", K: "#05070f", H: "#8a93c2" }, C.x + 7, C.y - 1));
  return s;
}

// -------------------------------------------------------- 05 the reading room
function library() {
  const s = new Scene(1.3);
  const LOOP = 14;
  const spines = ["#c4432d", "#e08a3a", "#e9c46a", "#3f8f6b", "#2a6f87", "#4a5fb0", "#8a4f7d", "#e9dcc3", "#7a2f2a", "#5aa3a0"];
  const p = stage();
  p.rect(0, 0, SW, 128, "#3b2230");
  for (let x = 0; x < SW; x += 13) p.rect(x, 0, 1, 128, "#331c29");

  // shelves on both sides, full but for one gap
  const GAP = { x: 64, y: 55 };
  const r = rng(29);
  const shelf = (x0, w) => {
    p.rect(x0, 0, w, 128, "#24131c");
    for (let y = 0; y < 126; y += 26) {
      p.rect(x0, y + 22, w, 4, "#8a5638");
      p.rect(x0, y + 22, w, 1, "#c98a55");
      p.rect(x0, y + 25, w, 1, "#4a2a20");
      for (let x = x0 + 3; x < x0 + w - 4; ) {
        const bw = 3 + Math.floor(r() * 4);
        const bh = 13 + Math.floor(r() * 7);
        const c = spines[Math.floor(r() * spines.length)];
        const gap = x0 === 0 && y === 52 && x + bw > GAP.x - 1 && x < GAP.x + 7;
        if (!gap && x + bw < x0 + w - 2 && r() > 0.05) {
          p.rect(x, y + 22 - bh, bw, bh, c);
          p.rect(x + bw - 1, y + 22 - bh, 1, bh, "#00000055");
          p.rect(x, y + 22 - bh + 3, bw, 1, "#ffffff55");
          if (bw > 4) p.rect(x + 1, y + 22 - bh + 7, bw - 2, 3, "#ffffff44");
        }
        x += bw;
      }
    }
    p.rect(x0, 0, 2, 128, "#8a5638");
    p.rect(x0 + w - 2, 0, 2, 128, "#6b4030");
  };
  shelf(0, 90);
  shelf(310, 90);

  s.add(print(p));

  // hanging lamps
  for (const [i, x] of [101, 298].entries()) {
    s.add(light(`lamp${i}`, x, 24, 44, "#ffc46b", 0.4, s.play(`lampf${i}`, 5 + i, [[0, 1], [2, 0.86], [3, 0.97], [5 + i, 1]], "opacity")));
    const l = stage();
    l.rect(x, 0, 1, 12, "#1a0f16");
    for (let k = 0; k < 6; k++) l.rect(x - 2 - k, 12 + k, 5 + k * 2, 1, k === 0 ? "#6fd0b8" : "#2f8f7a");
    l.rect(x - 7, 18, 15, 1, "#1b5a4d");
    l.rect(x - 3, 19, 7, 2, "#fff1b8");
    s.add(print(l));
  }

  // the desk
  const desk = stage();
  desk.rect(0, 122, SW, 1, "#f0b87c");
  desk.rect(0, 123, SW, 5, "#b87444");
  desk.rect(0, 128, SW, 1, "#5a3020");
  desk.rect(0, 129, SW, 25, "#8a5234");
  const gr = rng(71);
  for (let i = 0; i < 46; i++) desk.rect(gr() * SW, 131 + gr() * 22, 8 + gr() * 26, 1, gr() < 0.5 ? "#9c6140" : "#77442b");
  s.add(print(desk));
  s.add(light("page", 200, 126, 90, "#ffe3b0", 0.28));
  s.add(laptop("l", ["library-1", "library-2", "library-3"], { x: 120, y: 11, w: 160, h: 100 }));

  // a book rises from the desk, is read by a green light, and finds its place
  const open = new Pixels(30, 19);
  for (let x = 0; x < 30; x++) {
    const lift = Math.round(Math.sin((Math.abs(x - 14.5) / 15) * Math.PI) * 2);
    open.rect(x, 3 - lift + 1, 1, 15, "#c4432d");
    if (x > 0 && x < 29) open.rect(x, 2 - lift + 1, 1, 14, x === 14 || x === 15 ? "#d9c7a4" : "#fff6e2");
  }
  for (let y = 5; y < 14; y += 3) {
    open.rect(3, y, 8, 1, "#b7a583");
    open.rect(19, y, 8, 1, "#b7a583");
  }
  open.rect(18, 4, 9, 5, "#5aa3a0");
  const B = { x: 38, y: 98 };
  const lift = s.play("rise", LOOP, [[0, at(B.x, B.y + 9)], [1.2, at(B.x, B.y)], [2.2, at(B.x, B.y - 1.5)], [3.2, at(B.x, B.y)], [4.4, at(B.x, B.y - 1)], [LOOP, at(B.x, B.y - 1)]], "transform", "ease-in-out");
  s.add(light("scanglow", B.x + 15, B.y + 8, 24, "#5ef2a6", 0.35, during(s, "sg", LOOP, [[1.2, 4.6]])));
  s.add(`<g ${during(s, "openb", LOOP, [[0, 4.8], [12.8, LOOP]])}><g ${lift}><g shape-rendering="crispEdges">${open.toSVG(K)}</g></g></g>`);
  const scan = s.play("scan", LOOP, [[0, at(B.x - 3, B.y)], [1.2, at(B.x - 3, B.y - 2)], [2.0, at(B.x - 3, B.y + 17)], [2.8, at(B.x - 3, B.y - 2)], [3.6, at(B.x - 3, B.y + 17)], [4.4, at(B.x - 3, B.y - 2)], [LOOP, at(B.x - 3, B.y - 2)]]);
  s.add(`<g ${during(s, "scanon", LOOP, [[1.2, 4.6]])}><g ${scan}><rect width="${36 * K}" height="3" fill="#b8ffd9"/><rect y="3" width="${36 * K}" height="8" fill="#5ef2a6" opacity=".35"/></g></g>`);
  const shut = new Pixels(6, 18);
  shut.rect(0, 0, 6, 18, "#ff6f4d");
  shut.rect(5, 0, 1, 18, "#b33a26");
  shut.rect(0, 3, 6, 1, "#ffe3b0");
  shut.rect(1, 7, 4, 4, "#ffe3b0");
  const home = s.play("home", LOOP, [[0, at(50, 96)], [4.8, at(50, 96), "cubic-bezier(.3,0,.3,1)"], [6.4, at(GAP.x, GAP.y + 1)], [LOOP, at(GAP.x, GAP.y + 1)]]);
  s.add(light("homeglow", GAP.x + 3, GAP.y + 10, 16, "#ffe08a", 0.7, s.play("hg", LOOP, [[0, 0], [6.3, 0], [6.6, 1], [8.6, 0], [LOOP, 0]], "opacity")));
  s.add(`<g ${during(s, "shutb", LOOP, [[4.8, 12.8]])}><g ${home}><g shape-rendering="crispEdges">${shut.toSVG(K)}</g></g></g>`);
  // Kuro, asleep on the reading list
  const pile = stage();
  const stack = [["#2a6f87", 334, 42], ["#e9c46a", 337, 38], ["#8a4f7d", 332, 43]];
  stack.forEach(([c, x, w], i) => {
    const y = 143 - i * 7;
    pile.rect(x, y, w, 7, c);
    pile.rect(x, y + 1, w - 2, 5, "#fff1d6");
    pile.rect(x, y + 3, w - 2, 1, "#d9c7a4");
    pile.rect(x, y, 3, 7, c);
    pile.rect(x, y, w, 1, c);
    pile.rect(x, y + 6, w, 1, "#00000055");
  });
  s.add(print(pile));
  kuro(s, { x: 338, y: 108, rim: "#8a5a68", period: LOOP, rest: "sleep", script: [{ act: "sleep", until: LOOP }] });
  return s;
}

const SCENES = { "pieces-of-home": moon, devtayo: campus, saro: storm, argusph: station, library };

/** The scene for a project, placed with its corner at the origin. */
export const scene = (slug) => SCENES[slug]();
export const SCENE = { w: SW * K, h: SH * K };
