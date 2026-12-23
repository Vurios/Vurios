// The projects as the rest of Kim's street. Each one is a building whose
// display window holds the project's real screens, with the people who use it
// out on the pavement. Drawn on one canvas, 250 x 136 pixels, four SVG units
// each; every building stands on the same pavement as the one before it.
import { art } from "../lib/pixels.mjs";
import { rng, n2 } from "../lib/svg.mjs";
import { kuroSymbols, kuroActor } from "../lib/kuro.mjs";
import { K, Panel, at } from "../lib/scene.mjs";
import { person, ENVELOPE, POST, CAR, KURO_HEAD, KURO, CAP } from "./cast.mjs";

export const WIDE = 1000;
export const TALL = 544;
const GROUND = 124; // where feet stand
export const CURB = 133 * 4; // where the street ends and the card shows, in units
const HOUSE = 149; // width of a building
const ROOF = 18; // its top edge
const WINDOW = { x: 6, y: 34, w: 137, h: 86 }; // the display window, in the building
const SIDE = 82; // width of the pavement scene beside it

const SKY = {
  night: { sky: "#121a45", far: "#1a2356", lit: "#38427f", star: "#8f9ad8", path: "#39447f", kerb: "#6572b8", edge: "#232c5e", road: "#0c1233", metal: "#dfe3f6", stone: "#c9cff0", moon: "#ffe9a8" },
  day: { sky: "#dcecfb", far: "#c5dcf1", lit: "#e9f4fd", star: "#ffffff", path: "#d8ccb2", kerb: "#b7a887", edge: "#efe7d3", road: "#7f8aa6", metal: "#7381b3", stone: "#a3aee0", moon: "#f2b93b" },
};

/** Each building: wall, its shade, trim, the name board and its lettering, the window frame. */
const HOUSES = {
  "pieces-of-home": { wall: "#6b3f63", shade: "#54304e", trim: "#e0a56c", board: "#2b1a38", ink: "#ffc861", frame: "#f0c08a", roof: observatory, side: toyshop },
  devtayo: { wall: "#5b66a8", shade: "#48528c", trim: "#eef0ff", board: "#28304a", ink: "#ffb39c", frame: "#eef0ff", roof: campus, side: students },
  saro: { wall: "#b8433a", shade: "#96332c", trim: "#fff1d6", board: "#14225a", ink: "#ffffff", frame: "#fff1d6", roof: station, side: responders },
  argusph: { wall: "#3f5fa8", shade: "#314c8a", trim: "#e8bd55", board: "#0b1d3e", ink: "#ffd86b", frame: "#dfe6f7", roof: precinct, side: officers },
  library: { wall: "#2f7a6a", shade: "#256356", trim: "#e9dcc3", board: "#7a4030", ink: "#fff1d6", frame: "#c98a52", roof: openBook, side: readers },
};

const put = (p, who, x, y, attrs) => p.sprite(who.rows, who.colours, x, y, attrs);
const sway = (p, name, period, dy = -1) => p.play(name, period, [[0, at(0, 0)], [period / 2, at(0, dy)], [period, at(0, 0)]], "transform", "steps(1)");

/** Kuro himself, his 32 x 32 cell at (x, y), changing how he sits. */
function kuro(p, x, y, rim, script, rest) {
  const period = script[script.length - 1].until;
  const actor = kuroActor({ prefix: `${p.id}k`, period, start: x * K, y: y * K, size: 32 * K, rest: { act: rest, x: x * K }, script });
  const cells = { idle: ["3,3"], alert: ["7,3"], tired: ["3,2"], sleep: ["2,0", "2,1"] };
  p.css += actor.css;
  p.defs += kuroSymbols(`${p.id}k`, { rim, cells: [...new Set([rest, ...script.map((s) => s.act)])].flatMap((a) => cells[a]) });
  p.add(actor.body);
}

// ------------------------------------------------------------ the street
/** The whole picture for one project; the building stands left or right. */
export function street(slug, name, mode, left) {
  const h = HOUSES[slug];
  const s = SKY[mode];
  const p = new Panel(`st-${slug}`, WIDE, TALL, 0);
  const bx = left ? 6 : 250 - 6 - HOUSE;
  const sx = left ? bx + HOUSE + 7 : 6;
  p.fill(s.sky);

  // the sky, and roofs farther off, low and quiet behind the words
  const back = p.canvas();
  const r = rng(slug.length * 7 + 3);
  if (mode === "night") {
    // stars keep clear of the words
    for (let i = 0; i < 60; i++) {
      const [x, y] = [Math.floor(r() * 250), Math.floor(r() * 74)];
      if (x < sx - 3 || x > sx + SIDE || y < 6 || y > 48) back.set(x, y, s.star);
    }
  }
  else
    for (const [x, y, w] of [[sx + 52, 66, 20], [sx + 4, 74, 15]]) {
      back.rect(x + 3, y - 3, w - 8, 3, s.star);
      back.rect(x, y, w, 3, s.star);
    }
  for (let x = sx - 8; x < sx + SIDE + 8; ) {
    const w = 10 + Math.floor(r() * 9);
    const top = 88 + Math.floor(r() * 17);
    back.rect(x, top, w, GROUND - top, s.far);
    for (let y = top + 4; y < GROUND - 5; y += 6) for (let k = 2; k < w - 3; k += 4) if (r() < 0.4) back.rect(x + k, y, 2, 2, s.lit);
    x += w + 1;
  }
  back.rect(0, GROUND - 2, 250, 1, s.kerb);
  back.rect(0, GROUND - 1, 250, 7, s.path);
  for (let x = 8; x < 250; x += 22) back.rect(x, GROUND, 1, 5, s.edge);
  back.rect(0, 130, 250, 1, s.kerb);
  back.rect(0, 131, 250, 2, s.road);
  p.print(back);

  // the building: brick, a base, corner stones and a cornice
  const c = p.canvas();
  c.rect(bx, ROOF, HOUSE, GROUND - ROOF, h.wall);
  for (let y = ROOF + 3, j = 0; y < GROUND - 3; y += 4, j++) for (let x = bx + (j % 2 ? 2 : 6); x < bx + HOUSE - 4; x += 9) if (r() < 0.7) c.rect(x, y, 4, 1, h.shade);
  c.rect(bx + HOUSE - 3, ROOF, 3, GROUND - ROOF, h.shade);
  c.rect(bx - 2, GROUND - 3, HOUSE + 4, 3, h.trim);
  c.rect(bx - 2, GROUND - 1, HOUSE + 4, 1, h.shade);
  h.roof(c, bx, h, s);
  c.rect(bx - 2, ROOF - 2, HOUSE + 4, 2, h.trim);
  c.rect(bx - 2, ROOF, HOUSE + 4, 1, h.shade);
  // the name board
  c.rect(bx + 4, ROOF + 2, HOUSE - 8, 12, h.trim);
  c.rect(bx + 5, ROOF + 3, HOUSE - 10, 10, h.board);
  // the window frame, and its sill
  const wx = bx + WINDOW.x;
  c.rect(wx - 2, WINDOW.y - 2, WINDOW.w + 4, WINDOW.h + 4, h.frame);
  c.rect(wx - 1, WINDOW.y - 1, WINDOW.w + 2, WINDOW.h + 2, "#0a0f26");
  p.print(c);
  const size = 28;
  p.add(`<text class="m" x="${(bx + HOUSE / 2) * K}" y="${(ROOF + 8) * K + 10}" text-anchor="middle" font-size="${size}" letter-spacing="2" fill="${h.ink}">${name.toUpperCase()}</text>`);

  // what is in the window: the real screens, one after the other
  const shown = { "pieces-of-home": 3, devtayo: 3, saro: 2, argusph: 2, library: 3 }[slug];
  const glass = new Panel(`${p.id}g`, WINDOW.w * K, WINDOW.h * K, 0);
  glass.screens(Array.from({ length: shown }, (_, i) => `${slug}-${i + 1}`), 5);
  p.css += glass.css;
  p.defs += `<clipPath id="${p.id}w"><rect width="${glass.w}" height="${glass.h}"/></clipPath>`;
  p.add(`<g transform="translate(${wx * K} ${WINDOW.y * K})"><g clip-path="url(#${p.id}w)">${glass.body}</g></g>`);

  h.side(p, sx, mode);
  return { panel: p, textX: sx * K + 6, textW: SIDE * K - 14 };
}

// ----------------------------------------------------------------- roofs
function observatory(c, x, h, s) {
  // a dome with its slit open and a telescope looking out
  for (let y = 0; y < 14; y++) {
    const w = Math.round(Math.sqrt(1 - ((13 - y) / 14) ** 2) * 17);
    c.rect(x + 27 - w, 4 + y, w * 2, 1, y % 5 === 4 ? "#aeb6dc" : "#dfe3f6");
    c.rect(x + 27 + Math.round(w * 0.45), 4 + y, Math.round(w * 0.55), 1, "#b3bbe0");
  }
  c.rect(x + 23, 4, 7, 12, "#141a3a");
  for (let i = 0; i < 11; i++) c.rect(x + 25 + i, 11 - i, 4, 3, i > 8 ? h.ink : "#8a93c2");
  c.rect(x + 112, 6, 9, 12, h.shade);
  c.rect(x + 110, 4, 13, 3, h.trim);
  // a paper moon over the shop
  c.disc(x + 77, 9, 7.4, s.moon);
  c.disc(x + 80, 7, 6.2, s.sky);
}
function campus(c, x, h, s) {
  for (let y = 0; y < 12; y++) c.rect(x + 74 - y * 4, 5 + y, 1 + y * 8, 1, y < 2 ? s.metal : s.stone);
  for (let y = 3; y < 11; y++) c.rect(x + 74 - (y - 3) * 4, 6 + y, 1 + (y - 3) * 8, 1, h.shade);
  c.disc(x + 74, 13, 3.4, "#fff7e0");
  c.rect(x + 74, 11, 1, 3, h.board);
  c.rect(x + 74, 13, 2, 1, h.board);
  for (const [fx, col] of [[14, "#ff8f7a"], [134, "#ffd23a"]]) {
    c.rect(x + fx, 2, 1, 15, s.metal);
    c.rect(x + fx + 1, 3, 9, 5, col);
    c.rect(x + fx + 8, 4, 2, 3, col);
  }
}
function station(c, x, h, s) {
  // the hose tower, a siren, and a mast
  c.rect(x + 8, 2, 20, 16, h.wall);
  c.rect(x + 6, 1, 24, 2, h.trim);
  c.rect(x + 12, 7, 12, 7, "#14225a");
  c.rect(x + 17, 7, 2, 7, "#fff1d6");
  c.rect(x + 68, 13, 14, 4, "#8a93c2");
  c.rect(x + 71, 7, 8, 6, "#ff5d6c");
  c.rect(x + 72, 8, 2, 4, "#ffd3d6");
  c.rect(x + 126, 1, 1, 16, s.metal);
  c.rect(x + 122, 5, 9, 1, s.metal);
  c.rect(x + 124, 9, 5, 1, s.metal);
}
function precinct(c, x, h, s) {
  for (let i = 0; i < 11; i++) c.rect(x + 5 + i * 13, 12, 8, 5, h.wall);
  for (let i = 0; i < 11; i++) c.rect(x + 5 + i * 13, 12, 8, 1, h.trim);
  // the shield over the door
  const shield = art(`
    GGGGGGGGGGGGG
    GgggggNgggggG
    GggggNNgggggG
    GgggNNNNggggG
    GgggggNNggggG
    .GggggNggggG.
    .GgggNgggggG.
    ..GgggggggG..
    ...GGgggGG...
    .....GGG.....
  `);
  c.sprite(x + 68, 5, shield, { G: "#b98a26", g: "#ffd86b", N: h.board });
  for (const lx of [20, 126]) {
    c.rect(x + lx, 8, 1, 4, s.metal);
    c.rect(x + lx - 2, 3, 5, 5, "#5fa8ff");
    c.rect(x + lx - 1, 4, 1, 2, "#dff0ff");
  }
}
function openBook(c, x) {
  // the roof is an open book, face down
  for (let y = 0; y < 15; y++) {
    const w = Math.round(6 + y * 4.6);
    c.rect(x + 74 - w, 2 + y, w * 2 + 1, 1, y < 2 ? "#8a3f2e" : "#c4532d");
    if (y > 3) c.rect(x + 74 - w + 5, 2 + y, w * 2 - 9, 1, y % 3 ? "#fbf4e3" : "#e3d6b8");
  }
  c.rect(x + 73, 2, 3, 15, "#8a3f2e");
  c.rect(x + 17, 6, 9, 11, "#256356");
  c.rect(x + 15, 4, 13, 3, "#e9dcc3");
}

// ------------------------------------------------------- on the pavement
const ROVER = art(`
  .........................WWWWWWW....
  .........................WBWWWBW....
  .........................WWWWWWW....
  ............................gg......
  ............................gg......
  ............................gg......
  PPPPpPPPPpPPPPpPPPPpPPPPpPPPggPPp...
  .PPPPpPPPPpPPPPpPPPPpPPPPpPPggPPPp..
  ......wwwwwwwwwwwwwwwwwwwwwwww......
  ......wWWWWWWWWWWWWWWWWWWWWWWw......
  ......wwwwwwwwwwwwwwwwwwwwwwww......
  ....gggg.......gggg.......gggg......
  ...gg..gg.....gg..gg.....gg..gg.....
  ..KKKK..gg...gg.KKKK....gg..KKKK....
  .KKggKK..ggggg.KKggKK..gg..KKggKK...
  .KKggKK........KKggKK......KKggKK...
  ..KKKK..........KKKK........KKKK....
`);
function toyshop(p, x) {
  p.sprite(ROVER, { W: "#f3ead6", w: "#d8c9a8", B: "#4f8fe6", g: "#8a93c2", P: "#4a3f8f", p: "#7d70cf", K: "#2a2140" }, x + 42, GROUND - 17);
  // a kid dressed for the Moon, letter in hand
  p.group(sway(p, "kid", 2), () => {
    const a = p.canvas();
    const X = x + 12;
    const Y = GROUND - 35;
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
    a.disc(X + 9, Y + 8, 8.6, "#aeb6dc");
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
    p.sprite(ENVELOPE, POST, x + 31, GROUND - 22);
  });
}

function students(p, x) {
  const team = [
    [person({ hair: "#120d22", style: "cap", shirt: "#4f8fe6", shade: "#3a6cb5", arms: "up", skin: "#c98a63" }), 3],
    [person({ hair: "#2a1a2c", shirt: "#ff5d6c", shade: "#b93a4d", arms: "up", mood: "shout" }), 22],
    [person({ hair: "#3a2233", style: "long", shirt: "#ffd23a", shade: "#c98a12", arms: "up" }), 41],
    [person({ hair: "#4a2a22", style: "bun", shirt: "#3fbf7f", shade: "#2a8a5a", arms: "up", skin: "#d99a70" }), 60],
  ];
  team.forEach(([who, dx], i) => {
    const t = 0.05 + i * 0.3;
    p.group(p.play(`hop${i}`, 3.2, [[0, at(0, 0)], [t, at(0, 0)], [t + 0.2, at(0, -4)], [t + 0.45, at(0, 0)], [3.2, at(0, 0)]], "transform", "steps(2)"), () => put(p, who, x + dx, GROUND - 22));
  });
  // what they are shouting: let's go
  const w = 116;
  const bx = (x + 40) * K;
  const by = (GROUND - 40) * K;
  p.add(`<g transform="translate(${n2(bx - w / 2)} ${by})"><path d="M0 0H${w}V38H${w / 2 + 10}L${w / 2} 52L${w / 2 - 10} 38H0Z" fill="#fffaf0" stroke="#141a3a" stroke-width="4" shape-rendering="crispEdges"/><text class="m" x="${w / 2}" y="28" text-anchor="middle" font-size="24" fill="#141a3a">TARA!</text></g>`);
}

const AMBULANCE = art(`
  .........RRRBBB...............................
  .........RRRBBB...............................
  .WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW..............
  WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW............
  WWWWWWWWWWWWWWWWWWWWWWWWWWWWGGGGGGWW..........
  WWWWWWWWWWWrrWWWWWWWWWWWWWWWGGGGGGGWW.........
  WWWWWWWWWWWrrWWWWWWWWWWWWWWWGGGGGGGGWW........
  WWWWWWWWWrrrrrrWWWWWWWWWWWWWGGGGGGGGGWW.......
  WWWWWWWWWrrrrrrWWWWWWWWWWWWWWWWWWWWWWWWWWWW...
  WWWWWWWWWWWrrWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW.
  WWWWWWWWWWWrrWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWY.
  rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrY.
  rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr.
  WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW.
  ssssKKKKKsssssssssssssssssssssssKKKKKsssssssss.
  ...KKKKKKK.....................KKKKKKK.........
  ...KKgggKK.....................KKgggKK.........
  ...KKgggKK.....................KKgggKK.........
  ...KKKKKKK.....................KKKKKKK.........
  ....KKKKK.......................KKKKK..........
`);
function responders(p, x) {
  const paint = { W: "#f7f8ff", G: "#9fd0ff", r: "#e0342b", Y: "#ffe08a", s: "#aab3d8", K: "#10131c", g: "#8a93c2", R: "#ff5d6c", B: "#5fa8ff" };
  p.flip("siren", 1, () => p.sprite(AMBULANCE, paint, x + 34, GROUND - 20), () => p.sprite(AMBULANCE, { ...paint, R: "#8a2f3a", B: "#d8ebff" }, x + 34, GROUND - 20));
  put(p, person({ style: "helmet", shirt: "#ff7a3d", shade: "#fff1d6", skin: "#c98a63" }), x + 1, GROUND - 22);
  p.group(sway(p, "wave", 1.6), () => put(p, person({ hair: "#1b1330", shirt: "#ffc861", shade: "#cb9238" }), x + 17, GROUND - 22));
  // the report that called them out
  p.group(p.play("pin", 1.8, [[0, at(x + 18, GROUND - 38)], [0.9, at(x + 18, GROUND - 39)], [1.8, at(x + 18, GROUND - 38)]], "transform", "step-end"), () =>
    p.sprite(art(`
      ...RRRRR...
      ..RRRRRRR..
      .RRRWWWRRR.
      .RRRWWWRRR.
      .RRRWWWRRR.
      ..RRRRRRR..
      ...RRRRR...
      ....RRR....
      .....R.....
    `), { R: "#ff5d6c", W: "#ffffff" }));
}

function officers(p, x) {
  const car = { W: "#f3f4ff", G: "#9fd0ff", N: "#24408f", Y: "#fff1b8", r: "#ff5d6c", K: "#05070f", g: "#8a93c2", s: "#aab3d8", R: "#ff5d6c", B: "#5fa8ff", b: "#3a6cb5" };
  p.flip("strobe", 1, () => p.sprite(CAR, car, x + 40, GROUND - 17), () => p.sprite(CAR, { ...car, R: "#8a2f3a", r: "#ff5d6c", B: "#d8ebff", b: "#9fd0ff" }, x + 40, GROUND - 17));
  // Officer Kuro keeps watch
  kuro(p, x + 4, GROUND - 31, "#8fa3f5", [{ act: "idle", until: 7 }, { act: "alert", until: 8.5 }, { act: "idle", until: 14 }], "idle");
  p.sprite(CAP, { N: "#2f4fae", n: "#1c3178", Y: "#ffd23a", K: "#05070f", H: "#8a93c2" }, x + 11, GROUND - 32);
}

const SPINES = ["#c4432d", "#e08a3a", "#e9c46a", "#3f8f6b", "#2a6f87", "#4a5fb0", "#8a4f7d"];
function readers(p, x) {
  const c = p.canvas();
  // a cart of books rolled out front
  const cx = x + 36;
  for (const y of [GROUND - 26, GROUND - 13]) {
    let bx = cx + 2;
    for (let i = 0; bx < cx + 38; i++) {
      const w = 3 + ((i * 5) % 3);
      const h = 8 + ((i * 7) % 3);
      c.rect(bx, y - h, w, h, SPINES[(i * 3 + y) % SPINES.length]);
      c.rect(bx, y - h + 2, w, 1, "#ffffff88");
      bx += w;
    }
    c.rect(cx, y, 42, 2, "#c98a52");
    c.rect(cx, y + 1, 42, 1, "#8f5a30");
  }
  c.rect(cx, GROUND - 38, 2, 34, "#c98a52");
  c.rect(cx + 40, GROUND - 38, 2, 34, "#8f5a30");
  c.disc(cx + 4, GROUND - 2.5, 2.4, "#10131c");
  c.disc(cx + 37, GROUND - 2.5, 2.4, "#10131c");
  p.print(c);
  // the librarian scans a cover
  put(p, person({ hair: "#5a2f22", style: "bun", shirt: "#2a6f87", shade: "#1f5568" }), x + 3, GROUND - 22);
  const g = p.canvas();
  for (const gx of [x + 5, x + 11]) {
    g.rect(gx, GROUND - 17, 4, 1, "#141a3a");
    g.rect(gx, GROUND - 14, 4, 1, "#141a3a");
    g.rect(gx, GROUND - 17, 1, 4, "#141a3a");
    g.rect(gx + 3, GROUND - 17, 1, 4, "#141a3a");
  }
  g.rect(x + 9, GROUND - 16, 2, 1, "#141a3a");
  g.rect(x + 20, GROUND - 17, 11, 13, "#c4532d");
  g.rect(x + 20, GROUND - 7, 11, 3, "#e9c46a");
  g.rect(x + 22, GROUND - 15, 7, 1, "#fff1d6");
  g.rect(x + 22, GROUND - 13, 5, 1, "#fff1d6");
  p.print(g);
  p.group(p.play("scan", 2.4, [[0, at(x + 19, GROUND - 18)], [1.2, at(x + 19, GROUND - 4)], [2.4, at(x + 19, GROUND - 18)]], "transform", "steps(7)"), () => {
    const l = p.canvas();
    l.rect(0, 0, 13, 1, "#5ef2a6");
    p.print(l);
  });
  p.sprite(KURO_HEAD, KURO, x + 52, GROUND - 48);
}
