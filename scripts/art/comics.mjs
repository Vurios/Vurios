// Every project told as a three-panel comic: the problem, the real app, and
// how it ends. The first and last panels are drawn here; the middle one is
// the project's own screens. Side panels are 58 x 75 pixels.
import { art } from "../lib/pixels.mjs";
import { rng, n2 } from "../lib/svg.mjs";
import { kuroSymbols, kuroActor } from "../lib/kuro.mjs";
import { K, Panel, at } from "../lib/scene.mjs";
import { person, ENVELOPE, POST, MIRRORS, CAR, HANDSET, KURO_HEAD, KURO, CAP } from "./cast.mjs";

export const SIDE = { w: 232, h: 300 };
export const MIDDLE = { w: 480, h: 300 };

const put = (p, who, x, y, attrs) => p.sprite(who.rows, who.colours, x, y, attrs);

/** Kuro himself, four units to the pixel, his 32 x 32 cell at (x, y). */
function kuro(p, x, y, rim, script, rest) {
  const period = script[script.length - 1].until;
  const actor = kuroActor({ prefix: `${p.id}k`, period, start: x * K, y: y * K, size: 32 * K, rest: { act: rest, x: x * K }, script });
  const cells = { idle: ["3,3"], alert: ["7,3"], tired: ["3,2"], sleep: ["2,0", "2,1"] };
  p.css += actor.css;
  p.defs += kuroSymbols(`${p.id}k`, { rim, cells: [...new Set([rest, ...script.map((s) => s.act)])].flatMap((a) => cells[a]) });
  p.add(actor.body);
}

/** A jagged shout with a word in it, centred on (x, y) in units. */
function shout(p, word, x, y, { fill = "#ffd23a", ink = "#141a3a", size = 26, tilt = -8, attrs = "" } = {}) {
  const rx = word.length * size * 0.36 + 16;
  const ry = size * 0.95;
  let d = "";
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const r = i % 2 ? 0.8 : 1.16;
    d += `${i ? "L" : "M"}${n2(Math.cos(a) * rx * r)} ${n2(Math.sin(a) * ry * r)}`;
  }
  p.add(
    `<g transform="translate(${x} ${y}) rotate(${tilt})"><g ${attrs}><path d="${d}z" fill="${fill}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>` +
      `<text class="m" y="${n2(size * 0.35)}" text-anchor="middle" font-size="${size}" fill="${ink}">${word}</text></g></g>`,
  );
}
const throb = (p, name, period = 1.2) => p.play(name, period, [[0, "scale(1)"], [period / 2, "scale(1.08)"], [period, "scale(1)"]], "transform", "steps(3)");

/** Slanted rain: one tile of streaks sliding down. */
function rain(p, colour, opacity) {
  const r = rng(4);
  let d = "";
  for (let i = 0; i < 9; i++) {
    const x = Math.floor(r() * 24) * 4;
    const y = Math.floor(r() * 24) * 4;
    for (let k = 0; k < 3; k++) d += `<rect x="${(((x - k * 4) % 96) + 96) % 96}" y="${(y + k * 8) % 96}" width="4" height="8"/>`;
  }
  p.defs += `<pattern id="${p.id}rain" width="96" height="96" patternUnits="userSpaceOnUse"><g fill="${colour}" shape-rendering="crispEdges">${d}</g></pattern>`;
  p.add(`<g ${p.play("rain", 1, [[0, "translate(0,0)"], [1, "translate(-96px,192px)"]])}><rect y="-192" width="${p.w + 96}" height="${p.h + 192}" fill="url(#${p.id}rain)" opacity="${opacity}"/></g>`);
}

// ------------------------------------------------------- Pieces of Home
function letters(p) {
  p.fill("#33245c").dots("#46347a", { from: 0.1, max: 9 });
  const c = p.canvas();
  // a window with the Moon in it
  c.rect(27, 16, 27, 27, "#8a5a3c");
  c.rect(29, 18, 23, 23, "#0b1031");
  c.disc(41, 29, 8.4, "#efe6c8");
  c.disc(38, 27, 2, "#d6c9a2");
  c.disc(44, 32, 2.6, "#d6c9a2");
  c.disc(42, 24, 1.2, "#d6c9a2");
  for (const [x, y] of [[31, 20], [33, 36], [50, 21], [49, 38], [31, 30]]) c.set(x, y, "#f3f4ff");
  c.rect(40, 18, 1, 23, "#8a5a3c");
  c.rect(25, 43, 31, 2, "#b87a4a");
  // the desk
  c.rect(0, 60, 58, 1, "#e0a56c");
  c.rect(0, 61, 58, 4, "#a4683f");
  c.rect(0, 65, 58, 10, "#6e4630");
  c.rect(0, 65, 58, 1, "#4a2d22");
  p.print(c);
  // the letters nobody posted
  p.sprite(ENVELOPE, POST, 40, 53);
  p.sprite(ENVELOPE, POST, 37, 47);
  p.group(p.play("lift", 3, [[0, at(0, 0)], [1.5, at(0, -1)], [3, at(0, 0)]], "transform", "steps(2)"), () => p.sprite(ENVELOPE, POST, 41, 41));
  kuro(p, 2, 34, "#7d6bc4", [{ act: "idle", until: 5 }, { act: "tired", until: 6.4 }, { act: "idle", until: 11 }, { act: "alert", until: 12 }], "idle");
}

function delivery(p) {
  p.fill("#0a0f2e").dots("#1b2560", { from: 0.05, max: 9 });
  const c = p.canvas();
  const r = rng(3);
  for (let i = 0; i < 34; i++) c.set(r() * 58, 14 + r() * 42, r() < 0.4 ? "#f3f4ff" : "#7f8bd6");
  c.disc(45, 24, 8.6, "#2a74d8");
  for (const [x, y, q, k] of [[42, 21, 3.4, "#58b368"], [48, 27, 2.6, "#58b368"], [47, 19, 1.6, "#f2f7ff"], [40, 27, 1.6, "#f2f7ff"]]) c.disc(x, y, q, k);
  for (let y = 15; y < 34; y++) for (let x = 35; x < 55; x++) if ((x - 45) ** 2 + (y - 24) ** 2 <= 74 && (x - 48.5) ** 2 + (y - 22) ** 2 > 74) c.set(x, y, "#123a86");
  // the Moon underfoot
  for (let x = 0; x < 58; x++) {
    const top = Math.round(60 + Math.sin(x * 0.13) * 1.4);
    c.rect(x, top, 1, 1, "#eef0fb");
    c.rect(x, top + 1, 1, 15, "#aab1d4");
  }
  for (const [x, y, w] of [[4, 69, 9], [40, 71, 12], [24, 66, 6]]) {
    c.rect(x, y, w, 2, "#7a82ae");
    c.rect(x + 1, y + 2, w - 2, 1, "#d9ddf2");
  }
  p.print(c);
  // the mirrors answer with a laser, straight back to Earth
  const beams = [p.canvas(), p.canvas()];
  for (let i = 0; i < 22; i++) beams[(i >> 1) % 2].rect(45 + (i > 10 ? 0 : 0), 55 - i, 1, 1, "#7dffc0");
  p.flip("beam", 0.6, () => p.print(beams[0]), () => p.print(beams[1]));
  p.sprite(MIRRORS, { W: "#f3f4ff", b: "#3f5cc0", L: "#a9d4ff", g: "#6a719b", G: "#6a719b" }, 35, 55);
  // the kid in the suit, letter in hand
  const bob = p.play("bob", 2, [[0, at(0, 0)], [1, at(0, -1)], [2, at(0, 0)]], "transform", "steps(1)");
  p.group(bob, () => {
    const a = p.canvas();
    const X = 5;
    const Y = 26;
    a.rect(X, Y + 15, 18, 11, "#7f87b0");
    a.rect(X + 4, Y + 16, 11, 13, "#eef0fd");
    a.rect(X + 13, Y + 16, 2, 13, "#c3c8e4");
    a.rect(X + 7, Y + 19, 5, 3, "#3b4370");
    a.set(X + 8, Y + 20, "#5ef2a6");
    a.set(X + 10, Y + 20, "#ff5d6c");
    a.rect(X + 4, Y + 25, 11, 1, "#ff7a3d");
    a.rect(X + 4, Y + 29, 4, 4, "#dfe2f6");
    a.rect(X + 11, Y + 29, 4, 4, "#c3c8e4");
    a.rect(X + 3, Y + 33, 5, 2, "#59608a");
    a.rect(X + 11, Y + 33, 5, 2, "#59608a");
    a.rect(X + 1, Y + 17, 3, 8, "#dfe2f6");
    a.rect(X + 15, Y + 17, 6, 3, "#dfe2f6");
    a.rect(X + 20, Y + 17, 2, 3, "#ff7a3d");
    a.disc(X + 9, Y + 8, 8.6, "#c3c8e4");
    a.disc(X + 8.6, Y + 7.6, 7.9, "#ffffff");
    a.rect(X + 3, Y + 4, 13, 9, "#141a45");
    a.rect(X + 2, Y + 5, 15, 7, "#141a45");
    a.rect(X + 5, Y + 5, 9, 3, "#5a3423");
    a.rect(X + 5, Y + 7, 9, 5, "#e3a77c");
    a.rect(X + 5, Y + 7, 2, 1, "#5a3423");
    a.rect(X + 7, Y + 9, 1, 1, "#1a1220");
    a.rect(X + 11, Y + 9, 1, 1, "#1a1220");
    a.rect(X + 8, Y + 11, 3, 1, "#8a3b3b");
    a.rect(X + 3, Y + 5, 2, 1, "#8fd0ff");
    p.print(a);
    p.sprite(ENVELOPE, POST, 24, 41);
  });
}

// --------------------------------------------------------------- DevTayo
function alone(p) {
  p.fill("#3b426e").dots("#4c5488", { from: 0.1, max: 9 });
  const bulb = art(`
    ..YYYYY..
    .YYWYYYY.
    YYWYYYYYY
    YYYYYYYYY
    YYYoYoYYY
    .YYYoYYY.
    ..YYoYY..
    ...ggg...
    ...ggg...
    ....g....
  `);
  // a big idea
  p.group(p.play("idea", 2.4, [[0, at(24, 16)], [1.2, at(24, 15)], [2.4, at(24, 16)]], "transform", "steps(1)"), () => p.sprite(bulb, { Y: "#ffd23a", W: "#fffbe0", o: "#d98a1e", g: "#c9cff7" }));
  const rays = p.canvas();
  for (const [x, y, w, h] of [[19, 21, 3, 1], [36, 21, 3, 1], [21, 14, 1, 2], [36, 14, 1, 2]]) rays.rect(x, y, w, h, "#ffe9a0");
  p.group(p.during("ray", 1.2, [[0, 0.6]]), () => p.print(rays));
  // and three empty chairs
  const c = p.canvas();
  c.rect(0, 66, 58, 9, "#2a3056");
  const chair = (x) => {
    c.rect(x, 43, 9, 12, "#6b74ad");
    c.rect(x + 1, 44, 7, 10, "#535c92");
    c.rect(x, 55, 9, 2, "#6b74ad");
  };
  [1, 11, 38, 48].forEach(chair);
  p.print(c);
  put(p, person({ hair: "#2a1a2c", shirt: "#ff8f7a", shade: "#c9634f", mood: "worry", legs: false }), 22, 38);
  const d = p.canvas();
  d.rect(0, 56, 58, 1, "#e0a56c");
  d.rect(0, 57, 58, 4, "#a4683f");
  d.rect(4, 61, 3, 12, "#6e4630");
  d.rect(51, 61, 3, 12, "#6e4630");
  d.rect(21, 47, 16, 9, "#c9cff7");
  d.rect(22, 48, 14, 8, "#8a93c2");
  d.rect(28, 51, 2, 2, "#ffffff");
  p.print(d);
}

function together(p) {
  p.fill("#ff8f6b").rays("#ffb35c", 116, 210, 14).dots("#ff6f91", { from: 0.35, max: 8 });
  const r = rng(12);
  const colours = ["#ffd23a", "#5ef2a6", "#62c6e8", "#ffffff", "#c79bff"];
  [0, 1, 2].forEach((k) => {
    const c = p.canvas();
    for (let i = 0; i < 9; i++) c.rect(r() * 56, 14 + r() * 40, 2, 1 + (i % 2), colours[i % 5]);
    p.group(p.play(`conf${k}`, 2.4 + k * 0.5, [[0, at(0, -10)], [2.4 + k * 0.5, at(0, 24)]], "transform", "steps(12)"), () => p.print(c));
  });
  const floor = p.canvas();
  floor.rect(0, 67, 58, 8, "#7a2f55");
  floor.rect(0, 67, 58, 1, "#a94a6e");
  p.print(floor);
  const team = [
    [person({ hair: "#120d22", style: "cap", shirt: "#4f8fe6", shade: "#3a6cb5", arms: "up", skin: "#c98a63" }), 0],
    [person({ hair: "#2a1a2c", shirt: "#ff5d6c", shade: "#b93a4d", arms: "up", mood: "shout" }), 14.5],
    [person({ hair: "#3a2233", style: "long", shirt: "#ffd23a", shade: "#c98a12", arms: "up" }), 29],
    [person({ hair: "#4a2a22", style: "bun", shirt: "#3fbf7f", shade: "#2a8a5a", arms: "up", skin: "#d99a70" }), 43.5],
  ];
  team.forEach(([who, x], i) => {
    const t = 0.05 + i * 0.25;
    p.group(p.play(`hop${i}`, 1.6, [[0, at(0, 0)], [t, at(0, 0)], [t + 0.2, at(0, -4)], [t + 0.45, at(0, 0)], [1.6, at(0, 0)]], "transform", "steps(2)"), () => put(p, who, x, 46 + (i % 2)));
  });
  shout(p, "TARA!", 116, 122, { fill: "#fffaf0", size: 30, attrs: throb(p, "tara") });
}

// ------------------------------------------------------------------ SARO
function flood(p) {
  p.fill("#1d3d5a").dots("#2d5677", { from: 0.05, max: 9 });
  rain(p, "#a9cfe8", 0.55);
  const c = p.canvas();
  // the roof, with the street under water
  for (let k = 0; k < 13; k++) c.rect(17 - k, 52 + k, 24 + k * 2, 1, k === 0 ? "#ff9c7a" : k % 3 ? "#b34a3a" : "#8f3a30");
  c.rect(8, 65, 42, 10, "#d9c6a4");
  p.print(c);
  p.flip("wave", 0.7, () => put(p, person({ hair: "#1b1330", shirt: "#ffc861", shade: "#cb9238", arms: "head", mood: "shout" }), 22, 31), () => put(p, person({ hair: "#1b1330", shirt: "#ffc861", shade: "#cb9238", arms: "up", mood: "shout" }), 22, 31));
  // every hotline at once
  const ring = { X: "#141a3a", s: "#e6f0ff", R: "#ff5d6c", o: "#8a93c2" };
  [[4, 24, 0], [12, 40, 1], [46, 22, 1], [43, 39, 0]].forEach(([x, y, k], i) => {
    p.group(p.play(`ring${i}`, 0.4, [[0, at(x + (k ? 0.6 : 0), y)], [0.2, at(x + (k ? 0 : 0.6), y)], [0.4, at(x + (k ? 0.6 : 0), y)]], "transform", "step-end"), () => p.sprite(HANDSET, ring));
  });
  const w = p.canvas();
  for (let y = 66; y < 75; y++) w.rect(0, y, 58, 1, y < 67 ? "#bfe6f5" : y < 69 ? "#4f93b5" : "#2f6d90");
  for (const [x, y, l] of [[4, 69, 7], [20, 71, 9], [38, 70, 6], [48, 73, 8], [10, 73, 6]]) w.rect(x, y, l, 1, "#8cc7de");
  p.group(p.play("swell", 2, [[0, at(0, 0)], [1, at(0, 1)], [2, at(0, 0)]], "transform", "steps(1)"), () => p.print(w));
  shout(p, "RING!", 66, 84, { size: 22, tilt: -10, attrs: throb(p, "ringing", 0.5) });
}

function rescue(p) {
  p.fill("#ffc27a").rays("#ffd79c", 116, 236, 16).dots("#ff9f6b", { from: 0.3, max: 8 });
  const w = p.canvas();
  for (let y = 58; y < 75; y++) w.rect(0, y, 58, 1, y < 59 ? "#d6f3f7" : y < 62 ? "#5fb3cc" : "#3a8fb0");
  for (const [x, y, l] of [[2, 64, 8], [46, 62, 9], [14, 71, 10], [34, 73, 12], [50, 69, 6]]) w.rect(x, y, l, 1, "#a5dcea");
  const boat = art(`
    OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO
    OooooooooooooooooooooooooooooooooooooooooooO
    .OwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwO.
    .OwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwO.
    ..OooooooooooooooooooooooooooooooooooooooO..
    ...OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO...
    ....dddddddddddddddddddddddddddddddddddd....
  `);
  const check = art(`
    ....GGGGGG....
    ..GGGGGGGGGG..
    .GGGGGGGGGWWG.
    .GGGGGGGGWWGG.
    GGGWWGGGWWGGGG
    GGGGWWGWWGGGGG
    .GGGGWWWGGGGG.
    .GGGGGWGGGGGG.
    ..GGGGGGGGGG..
    ....GGGGGG....
    .....gggg.....
    ......gg......
  `);
  p.group(p.play("sail", 6, [[0, at(-2, 0)], [3, at(2, 0)], [6, at(-2, 0)]], "transform", "ease-in-out"), () => {
    p.group(p.play("bob", 1.4, [[0, at(0, 0)], [0.7, at(0, 1)], [1.4, at(0, 0)]], "transform", "step-end"), () => {
      put(p, person({ style: "helmet", shirt: "#ff7a3d", shade: "#fff1d6", legs: false, skin: "#c98a63" }), 9, 37);
      put(p, person({ hair: "#1b1330", shirt: "#ffc861", shade: "#cb9238", arms: "up", legs: false }), 24, 38);
      p.sprite(KURO_HEAD, KURO, 37, 45);
      p.sprite(boat, { O: "#e0591f", o: "#ff7a3d", w: "#fff6e2", d: "#2f7391" }, 7, 53);
      p.group(p.play("pin", 1.4, [[0, at(24, 22)], [0.7, at(24, 21)], [1.4, at(24, 22)]], "transform", "step-end"), () => p.sprite(check, { G: "#2fb673", g: "#1b7a4c", W: "#ffffff" }));
    });
  });
  p.group(p.play("tide", 2.4, [[0, at(0, 0)], [1.2, at(0, 1)], [2.4, at(0, 0)]], "transform", "steps(1)"), () => p.print(w));
}

// --------------------------------------------------------------- ARGUSPH
function reports(p) {
  p.fill("#36437a").dots("#485796", { from: 0.1, max: 9 });
  const c = p.canvas();
  const sheet = (x, y, w, tag) => {
    c.rect(x, y, w, 3, "#f3f4ff");
    c.rect(x, y + 2, w, 1, "#aab3d8");
    c.rect(x + 2, y, 4, 1, tag);
  };
  const tags = ["#ff5d6c", "#ffc861", "#62c6e8", "#5ec48f"];
  for (let i = 0; i < 13; i++) sheet(1 + ((i * 7) % 3), 57 - i * 3, 13, tags[i % 4]);
  for (let i = 0; i < 10; i++) sheet(43 + ((i * 5) % 3), 57 - i * 3, 13, tags[(i + 1) % 4]);
  p.print(c);
  // Officer Kuro, on the night shift
  kuro(p, 13, 34, "#7f95ee", [{ act: "idle", until: 60 }], "idle");
  p.sprite(CAP, { N: "#2f4fae", n: "#1c3178", Y: "#ffd23a", K: "#05070f", H: "#8a93c2" }, 20, 33);
  const d = p.canvas();
  d.rect(0, 60, 58, 1, "#e0a56c");
  d.rect(0, 61, 58, 4, "#a4683f");
  d.rect(0, 65, 58, 10, "#6e4630");
  d.rect(0, 65, 58, 1, "#4a2d22");
  p.print(d);
  // and another one lands on the pile
  p.group(p.play("fall", 3, [[0, at(43, 6)], [0.7, at(43, 27)], [2.8, at(43, 27)], [3, at(43, 27)]], "transform", "steps(6)"), () => {
    const s = p.canvas();
    s.rect(0, 0, 13, 3, "#ffffff");
    s.rect(0, 2, 13, 1, "#aab3d8");
    s.rect(2, 0, 4, 1, "#ff5d6c");
    p.print(s);
  });
}

function patrol(p) {
  p.fill("#151d4f").dots("#26327a", { from: 0.05, max: 9 });
  const c = p.canvas();
  const r = rng(21);
  for (const [x, y, w] of [[0, 26, 12], [13, 20, 11], [25, 30, 12], [38, 22, 10], [49, 28, 9]]) {
    c.rect(x, y, w, 60 - y, "#0c1236");
    for (let wy = y + 3; wy < 50; wy += 5) for (let wx = x + 2; wx < x + w - 2; wx += 4) if (r() < 0.55) c.rect(wx, wy, 2, 2, "#ffc861");
  }
  c.rect(0, 60, 58, 15, "#2a3268");
  c.rect(0, 60, 58, 1, "#5865b0");
  p.print(c);
  const lane = p.canvas();
  for (let x = -20; x < 78; x += 14) lane.rect(x, 69, 7, 1, "#ffd98a");
  p.group(p.play("lane", 0.6, [[0, at(0, 0)], [0.6, at(14, 0)]], "transform", "steps(4)"), () => p.print(lane));
  // the lights, one side then the other
  p.flip(
    "strobe",
    0.6,
    () => p.add(`<path d="M${18 * K} ${45 * K}L0 ${22 * K}V${46 * K}z" fill="#ff5d6c" opacity=".5"/>`),
    () => p.add(`<path d="M${40 * K} ${45 * K}L${58 * K} ${22 * K}V${46 * K}z" fill="#5fa8ff" opacity=".5"/>`),
  );
  const car = { W: "#f3f4ff", G: "#9fd0ff", N: "#24408f", Y: "#fff1b8", r: "#ff5d6c", K: "#05070f", g: "#8a93c2", s: "#aab3d8", R: "#ff5d6c", B: "#5fa8ff", b: "#3a6cb5" };
  p.group(p.play("bump", 0.5, [[0, at(8, 47)], [0.25, at(8, 46)], [0.5, at(8, 47)]], "transform", "step-end"), () => p.sprite(CAR, car));
  // the report, on a responder's phone
  const phone = art(`
    XXXXXXXXXXX
    XmmmmmmmmmX
    XmmmgmmmmmX
    XmgggmRRmmX
    XmmgmRWWRmX
    XmmmmRWWRmX
    XmyyymRRmmX
    XmmmyyRmmmX
    XmgmmmyyymX
    XmmmmmmmmmX
    XXXXXoXXXXX
  `);
  p.group(p.play("buzz", 2.4, [[0, at(23, 21)], [0.1, at(24, 21)], [0.2, at(23, 21)], [0.3, at(24, 21)], [0.4, at(23, 21)], [2.4, at(23, 21)]], "transform", "step-end"), () => {
    p.add(`<path d="M${2 * K} ${10 * K}h${7 * K}l${-3.5 * K} ${7 * K}z" fill="#fffaf0"/><rect x="${-2 * K}" y="${-2 * K}" width="${15 * K}" height="${15 * K}" rx="6" fill="#fffaf0"/>`);
    p.sprite(phone, { X: "#141a3a", m: "#e9e2d0", g: "#8fcf9b", R: "#ff5d6c", W: "#ffffff", y: "#ffc861", o: "#8a93c2" });
  });
}

// --------------------------------------------------------------- Library
const SPINES = ["#c4432d", "#e08a3a", "#e9c46a", "#3f8f6b", "#2a6f87", "#4a5fb0", "#8a4f7d", "#e9dcc3"];
function pile(p) {
  p.fill("#7a4636").dots("#95604a", { from: 0.1, max: 9 });
  const c = p.canvas();
  const r = rng(17);
  c.rect(0, 70, 58, 5, "#4a2a20");
  // a mountain, a few books to a row
  const rows = [[1, 4], [3, 3], [5, 3], [11, 2], [14, 2], [19, 1], [21, 1]];
  rows.forEach(([x0, n], j) => {
    const y = 65 - j * 5;
    const w = Math.floor((58 - x0 * 2) / n);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * w + Math.floor(r() * 2);
      const col = SPINES[Math.floor(r() * SPINES.length)];
      c.rect(x, y, w - 1, 5, col);
      c.rect(x, y + 4, w - 1, 1, "#00000044");
      c.rect(x + 2, y + 1, 1, 3, "#ffffff88");
      c.rect(x + w - 4, y + 1, 1, 3, "#ffffff88");
    }
  });
  p.print(c);
  // the top one will not stay put
  p.group(p.play("wob", 1.6, [[0, at(21, 30)], [0.4, at(22, 30)], [0.8, at(21, 30)], [1.2, at(20, 30)], [1.6, at(21, 30)]], "transform", "step-end"), () => {
    const b = p.canvas();
    b.rect(0, 0, 16, 5, "#2a6f87");
    b.rect(0, 4, 16, 1, "#1b4d60");
    b.rect(2, 1, 1, 3, "#ffffff88");
    b.rect(13, 1, 1, 3, "#ffffff88");
    p.print(b);
  });
  // somebody has to type all this in
  put(p, person({ hair: "#4a2a22", style: "bun", shirt: "#3f8f6b", shade: "#2c6a4e", mood: "worry", legs: false }), 22, 52);
  const g = p.canvas();
  for (const x of [24, 30]) {
    g.rect(x, 57, 4, 1, "#141a3a");
    g.rect(x, 60, 4, 1, "#141a3a");
    g.rect(x, 57, 1, 4, "#141a3a");
    g.rect(x + 3, 57, 1, 4, "#141a3a");
  }
  g.rect(28, 58, 2, 1, "#141a3a");
  g.rect(14, 69, 30, 6, "#c9cff7");
  g.rect(15, 70, 28, 5, "#8a93c2");
  for (let x = 16; x < 42; x += 3) {
    g.rect(x, 71, 2, 1, "#f3f4ff");
    g.rect(x, 73, 2, 1, "#f3f4ff");
  }
  p.print(g);
}

function shelf(p) {
  p.fill("#2f7a6a").dots("#418f7c", { from: 0.05, max: 9 });
  const c = p.canvas();
  const r = rng(40);
  const plank = (y) => {
    c.rect(0, y, 58, 1, "#f0b87c");
    c.rect(0, y + 1, 58, 2, "#b87444");
    c.rect(0, y + 3, 58, 1, "#6e4630");
  };
  // two full shelves, one book short
  [[42, 62], [66, 86]].forEach(([, y], j) => {
    for (let x = 1; x < 56; ) {
      const w = 4 + Math.floor(r() * 3);
      const h = 11 + Math.floor(r() * 4);
      const gap = j === 0 && x > 30 && x < 37;
      if (!gap) {
        const col = SPINES[Math.floor(r() * SPINES.length)];
        c.rect(x, y - 1 - h, w, h, col);
        c.rect(x + w - 1, y - 1 - h, 1, h, "#00000044");
        c.rect(x + 1, y - h + 1, w - 2, 1, "#ffffff77");
      }
      x += w;
    }
    plank(y - 1);
  });
  c.rect(0, 45, 58, 1, "#f0b87c");
  c.rect(0, 46, 58, 2, "#b87444");
  p.print(c);
  kuro(p, 1, 16, "#1f5a4d", [{ act: "sleep", until: 8 }], "sleep");
  // "Kuro, where are the science books?" is the assistant's job
  p.add(`<path d="M${40 * K} ${40 * K}h${5 * K}l${-2 * K} ${5 * K}z" fill="#fffaf0"/><rect x="${33 * K}" y="${20 * K}" width="${22 * K}" height="${21 * K}" rx="8" fill="#fffaf0"/>`);
  const q = art(`
    ..XXXXX..
    .XX...XX.
    .XX...XX.
    ......XX.
    ....XXX..
    ...XX....
    ...XX....
    .........
    ...XX....
    ...XX....
  `);
  const book = art(`
    .CCCCC.CCCCC.
    CWWWWWCWWWWWC
    CWbbbWCWbbbWC
    CWWWWWCWWWWWC
    CWbbbWCWbbbWC
    CWWWWWCWWWWWC
    CCCCCCCCCCCCC
    .....CCC.....
  `);
  p.group(p.during("ask", 5, [[0, 2.4]]), () => p.sprite(q, { X: "#c4432d" }, 40, 25));
  p.group(p.during("got", 5, [[2.4, 5]]), () => p.sprite(book, { C: "#2a6f87", W: "#fff6e2", b: "#b7a583" }, 37.5, 26));
}

const COMICS = {
  "pieces-of-home": { first: letters, last: delivery, screens: ["pieces-of-home-1", "pieces-of-home-2", "pieces-of-home-3"], rest: [0, 0] },
  devtayo: { first: alone, last: together, screens: ["devtayo-2", "devtayo-1", "devtayo-3"], rest: [0, 1.4] },
  saro: { first: flood, last: rescue, screens: ["saro-1", "saro-2"], rest: [0, 1.5] },
  argusph: { first: reports, last: patrol, screens: ["argusph-1", "argusph-2"], rest: [1, 1] },
  library: { first: pile, last: shelf, screens: ["library-2", "library-3"], rest: [0, 3] },
};

/** The three panels of a project's comic. */
export function comic(slug) {
  const c = COMICS[slug];
  const a = new Panel("a", SIDE.w, SIDE.h, c.rest[0]);
  const b = new Panel("b", MIDDLE.w, MIDDLE.h);
  const z = new Panel("z", SIDE.w, SIDE.h, c.rest[1]);
  c.first(a);
  b.screens(c.screens);
  c.last(z);
  return [a, b, z];
}
