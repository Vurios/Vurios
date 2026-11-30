// The hero: a little launch site where ideas become products. A paper plane
// (your idea) lands on a conveyor, goes through DESIGN and BUILD, gets
// checked at TEST (where Kuro, head of QA, swats the bug that crawls out),
// and rides a rocket off the top of the picture. The rocket lands again to
// wait for the next idea. Night for the dark theme, day for the light one.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, rng, n2 } from "../lib/svg.mjs";
import { anim, timedKeyframes, stepKeyframes, reducedMotion, smilBegin } from "../lib/anim.mjs";
import { kuroSymbols, kuroActor } from "../lib/kuro.mjs";
import { person } from "../lib/content.mjs";

const W = 250; // canvas pixels across
const H = 110; // and down
const P = 4; // SVG units per pixel: the picture is 1000 x 440
const LOOP = 28; // one idea, start to finish, in seconds

// ------------------------------------------------------------- the plan
// Where everything stands, in canvas pixels.
const BELT = { x1: 172, top: 90 }; // the conveyor runs from x 0 to x1
const DESIGN = { x: 22, y: 66, w: 25, h: 24 };
const BUILD = { x: 64, y: 62, w: 29, h: 28 };
const GATE = { x: 96, y: 58, w: 35, posts: [98, 126], top: 64 };
const KURO = { x: 131, y: 70 }; // his sprite cell (32 x 32)
const ROCKET = { x: 176, y: 44 };
const PAD = { x: 167, y: 95, w: 37 };
const TOWER = { x0: 205, x1: 214, top: 38 };
const FLOOR = 98;
const ITEM_Y = 80; // items ride the belt with their top on this row

// When everything happens, in seconds into the loop.
const AT = {
  plane: [0.2, 1.5],
  bulb: [1.5, 2.8],
  design: [2.8, 4.8],
  blueprint: [4.8, 7.6],
  build: [7.6, 10.0],
  app: [10.0, 17.3],
  scan1: [12.2, 12.8],
  bug: [12.6, 13.9],
  swat: [13.5, 14.5],
  squash: 13.9,
  scan2: [14.5, 15.1],
  pass: [15.1, 16.4],
  load: 17.0,
  count: [17.3, 17.7, 18.1, 18.5], // T-3, T-2, T-1, liftoff
  ascent: [18.7, 20.9],
  shipped: 21.0,
  descent: [22.6, 25.8],
  ready: 26.4,
};
const LIFT = 600; // how far the rocket climbs, in SVG units

// What ships: one real project a loop. The app's screen (6 x 5, from column 1
// of row 2) shows which one, and each launch lights that project's star in a
// constellation of shipped work. The five loops make one super cycle.
const PROJECTS = [
  { name: "PIECES OF HOME", star: [150, 20], label: [5.5, 1, "start"], screen: ["KKKKWK", "KyyKKK", "KyyKKK", "ggKKgg", "gggggg"] },
  { name: "DEVTAYO", star: [161, 8], label: [5.5, 1, "start"], screen: ["WWWWWW", "WAWyWg", "WWWWWW", "WAAAAW", "WAAWWW"] },
  { name: "SARO", star: [174, 16], label: [5.5, 1, "start"], screen: ["gggAgg", "ggrgAg", "grrrgA", "ggrggA", "gggggA"] },
  { name: "ARGUSPH", star: [188, 4], label: [-5, 1, "end"], screen: ["WWWWWW", "WAAAWr", "WAyAWW", "WAAAWr", "WWWWWW"] },
  { name: "BOOK COLLECTION", star: [202, 12], label: [0.5, 7.5, "middle"], screen: ["WWWWWW", "WrWWWW", "WryWgW", "WryAgW", "WWWWWW"] },
];
const SUPER = LOOP * PROJECTS.length;

// ------------------------------------------------------------- palettes
const THEMES = {
  night: {
    sky: [
      [0, "#050817"], [12, "#080c20"], [22, "#0b1129"], [32, "#0f1633"], [41, "#141b3f"], [50, "#1a214b"],
      [58, "#222758"], [65, "#2b2b60"], [71, "#372f66"], [76, "#45336b"], [81, "#55366d"], [86, "#663a6d"], [91, "#77406c"],
    ],
    dither: [71, 76, 81, 86, 91],
    stars: ["#3a4278", "#6b75b8", "#aab3f0", "#e6e9ff"],
    orb: { c: "#efe6c8", shade: "#d6c9a2", hi: "#fffaf0", limb: "#c9bb93", glow: "#f5ecd2", glowOp: 0.26 },
    ink: "#f6eedb", shadow: "#232a63", accent: "#ffc861", role: "#c9cff7", mute: "#9aa2cf", live: "#5ef2a6",
    pill: "#0b1029", line: "#2f3870", status: "#ffc861",
    rim: "#3e4a96",
    steel: { o: "#070a20", b: "#222b60", h: "#3a4791", l: "#161d4a", d: "#10163d" },
    curtain: ["#04061a", "#111739"],
    screen: "#061427", line: "#5ef2a6", dim: "#1d4f58", glass: "#0b1736", hot: "#ffb35c",
    lampOff: "#2d3363", amber: "#ffc861", red: "#ff5d6c", green: "#5ef2a6", scan: "#7fd1ff",
    belt: { top: "#2b3570", tread: "#5865b0", side: "#141a44", bolt: "#3a4791", leg: "#0e1336" },
    floor: { top: "#2a336e", base: "#0c1131", seam: "#080b24", stripe: "#ffc861", dark: "#121842", glow: "#1b2356" },
    tower: "#3f4c98", towerDim: "#283170", display: "#05091c", displayInk: "#ffc861",
    rocket: {
      N: "#ff6a4d", n: "#c4432d", B: "#3a4791", W: "#eef0fb", w: "#aeb5d8", H: "#ffffff", R: "#5c6699",
      G: "#7fd1ff", g: "#e2f6ff", S: "#ff6a4d", s: "#c4432d", F: "#ff6a4d", f: "#a8392a", E: "#6b74a8",
      e: "#383f72", P: "#ffc861", L: "#5ef2a6",
    },
    smoke: ["#9aa3d8", "#d4d9f5"],
    flame: { W: "#fff6c8", Y: "#ffc861", O: "#ff7a3d", R: "#ff4d3d" },
    bulb: { Y: "#ffd76a", H: "#fff6cf", y: "#d99a2e", M: "#a3abd6", m: "#5c6699" },
    blueprint: { b: "#1d3f99", B: "#2f6fe0", W: "#cfe3ff" },
    app: { K: "#101640", W: "#eef2ff", A: "#7fb2ff", r: "#ff5d6c", y: "#ffc861", g: "#5ef2a6", P: "#4a58a8", S: "#5ef2a6" },
    plane: { W: "#ffffff", S: "#aeb5d8" },
    bug: { R: "#ff5d6c", D: "#9e2340", w: "#e8f0ff" },
    hut: { O: "#070a20", B: "#1c2456", h: "#33408a", L: "#ffc861", D: "#0c1131", d: "#6b74a8", s: "#3a4791" },
    label: "#7a83bd", labelOn: "#ffc861",
  },
  day: {
    sky: [
      [0, "#2f7fd0"], [11, "#3a8ad6"], [21, "#4796dc"], [30, "#56a2e1"], [39, "#67aee6"], [47, "#79b9ea"],
      [55, "#8cc4ee"], [62, "#a0cff1"], [69, "#b4d9f3"], [75, "#c8e2f3"], [81, "#dbeaf1"], [86, "#ebefe9"], [91, "#f6efdc"],
    ],
    dither: [69, 75, 81, 86, 91],
    stars: [],
    orb: { c: "#ffe27a", shade: "#ffd04f", hi: "#fff6cf", glow: "#fff3c4", glowOp: 0.55 },
    ink: "#141a3a", shadow: "#a8d2f2", accent: "#b8460f", role: "#26305e", mute: "#3f4a78", live: "#1f9d5c",
    pill: "#f4f8fd", line: "#b9d3ea", status: "#26305e",
    rim: null,
    steel: { o: "#3f4b73", b: "#c3cde4", h: "#e9eef8", l: "#9eabcb", d: "#8a97ba" },
    curtain: ["#27315a", "#3f4b7a"],
    screen: "#122046", line: "#45e3a0", dim: "#2b5a72", glass: "#1b2a55", hot: "#ffb35c",
    lampOff: "#7b86a8", amber: "#ffb52e", red: "#f0465a", green: "#22c37a", scan: "#2f8fe0",
    belt: { top: "#5d6a94", tread: "#97a3c6", side: "#3a4570", bolt: "#7c88ae", leg: "#4a5680" },
    floor: { top: "#f2eee3", base: "#ddd6c4", seam: "#c9c1ab", stripe: "#e0a526", dark: "#3a4570", glow: "#e8e2d2" },
    tower: "#c8452f", towerDim: "#e48b70", display: "#141a3a", displayInk: "#ffc861",
    rocket: {
      N: "#e8553a", n: "#b63d27", B: "#3a4570", W: "#ffffff", w: "#c6cce3", H: "#ffffff", R: "#5c6699",
      G: "#5fc0f5", g: "#e2f6ff", S: "#e8553a", s: "#b63d27", F: "#e8553a", f: "#a3341f", E: "#6b74a8",
      e: "#3f4672", P: "#e0a526", L: "#22c37a",
    },
    smoke: ["#c9d2e4", "#f1f4fa"],
    flame: { W: "#fffbe0", Y: "#ffc43a", O: "#ff7a2d", R: "#f0465a" },
    bulb: { Y: "#ffd23a", H: "#fff6cf", y: "#d18f12", M: "#8a97ba", m: "#4a5680" },
    blueprint: { b: "#1b4fb8", B: "#2f7fe8", W: "#dcebff" },
    app: { K: "#1f2a55", W: "#ffffff", A: "#6fa8ff", r: "#f0465a", y: "#ffb52e", g: "#22c37a", P: "#3a4570", S: "#45e3a0" },
    plane: { W: "#ffffff", S: "#b9c6dc" },
    bug: { R: "#e8364e", D: "#8c1b33", w: "#ffffff" },
    hut: { O: "#3f4b73", B: "#c3cde4", h: "#e9eef8", L: "#ffb52e", D: "#3a4570", d: "#6b74a8", s: "#8a97ba" },
    label: "#6b6656", labelOn: "#b8460f",
  },
};

// ------------------------------------------------------------- sprites
const MOON = art(`
  ........MMMMH........
  ......MMMMMMMHH......
  ....DMMMMMMMMMMHH....
  ...DMMMMMMMMMMMMHH...
  ..DMMSSSMMMMMMMMMHH..
  ..DMSSSSSMMMMMMMMMH..
  .DMMSSSSMMMMMMSSMMMH.
  .DMMMSSMMMMMMSSSSMMH.
  DMMMMMMMMMMMMMSSMMMMH
  DMMMMMMMMMMMMMMMMMMMH
  DMMMMMMSSMMMMMMMMMMMH
  DMMMMMSSSSMMMMMMMMMMH
  DMMMMMMSSSMMMMMSSMMMH
  .DMMMMMMMMMMMMSSSMMH.
  .DMMMMMMMMMMMMMSSMMH.
  ..DMMMMSSMMMMMMMMMH..
  ..DMMMSSSMMMMMMMMMH..
  ...DMMMMMMMMMMMMMH...
  ....DMMMMMMMMMMMM....
  ......DMMMMMMMMM.....
  ........DMMMM........
`);

const ROCKET_ART = art(`
  ........NN........
  .......nNNN.......
  .......nNNN.......
  ......nnNNHN......
  ......nnNNHN......
  .....nnNNNNHN.....
  .....nnNNNNHN.....
  ....nnnNNNNNHN....
  ....nnnNNNNNHN....
  ....BBBBBBBBBB....
  ....wwWWWWWWHW....
  ....wwWWWWWWHW....
  ....wwWWRRRWHW....
  ....wwWRGGgRHW....
  ....wwWRGGGRHW....
  ....wwWRGGGRHW....
  ....wwWWRRRWHW....
  ....wwWWWWWWHW....
  ....wwWWWWWWHW....
  ....wwWWWWWWHW....
  ....ssSSSSSSSS....
  ....wwWWWWWWHW....
  ....wwWWWWWWHW....
  ....wwWPWWPWHW....
  ....wwWWWWWWHW....
  ....wwPWWWWPHW....
  ....wwWWPPWWHW....
  ....wwWPPPPWHW....
  ....wwWPPPPWHW....
  ....wwWWWWWWHW....
  ....wwWWWWWWHW....
  ....wwWWWWWWHW....
  ....wwWWWWWWHW....
  ....wwWWWWWWHW....
  ....wwWWWWWWHW....
  ...fwwWWWWWWHWF...
  ...fwwWWWWWWHWF...
  ..ffwwWWWWWWHWFF..
  ..ffwwWWWWWWHWFF..
  .fffssSSSSSSSSFFF.
  .fffwwWWWWWWHWFFF.
  ffffwwWWWWWWHWFFFF
  ffffwwWWWWWWHWFFFF
  fff.wwWWWWWWHW.FFF
  ff..eeeEEEEEee..FF
  f...eeEEEEEEEe...F
  ....eeEEEEEEEe....
  ...eeeEEEEEEEee...
  ...eeEEEEEEEEEe...
  ...eeEEEEEEEEEe...
  ..eeeEEEEEEEEEee..
`);

const FLAME = [
  art(`
    OYWWWWYO
    .OYWWYO.
    .OYWWYO.
    ..OYYO..
    ..OYYO..
    ...OO...
    ...RR...
    ....R...
  `),
  art(`
    OYWWWWYO
    .OYWWYO.
    ..YWWY..
    ..OYYO..
    ...YO...
    ...OO...
    ...R....
  `),
];

const BULB = art(`
  ..YYYY..
  .YHHYYY.
  YYHYYYYy
  YYYYYYYy
  YYYYYYYy
  .YYYYYy.
  ..yYYy..
  ..MMMM..
  ..mmmm..
  ...mm...
`);

const BLUEPRINT = art(`
  bbbbbbbbbbbb
  bBBBBBBBBBBb
  bBWWWWBWWWBb
  bBWBBWBBBBBb
  bBWWWWBWWBBb
  bBBBBBBBBBBb
  bBWWWWWWWWBb
  bBBBBBBBBBBb
  bbbbbbbbbbbb
`);

const APP = art(`
  KKKKKKKKKK..
  KrygKKKKKK..
  KWWWWWWWWK..
  KWAAAWWPPPP.
  KWAAAWWPSSP.
  KWWWWWWPSSP.
  KWAAAAWPSSP.
  KKKKKKKPSSP.
  .......PSSP.
  .......PPPP.
`);

const PLANE = art(`
  W..........
  WWW........
  .WWWWW.....
  .WWWWWWWWWW
  .SSSSSSS...
  SSS........
`);

const BUG = [
  art(`
    .w...w.
    .ww.ww.
    ..RRR..
    .RDRDR.
    ..D.D..
  `),
  art(`
    .......
    www.www
    ..RRR..
    .RDRDR.
    ..D.D..
  `),
];

const SPARK = art(`
  ..W..
  .....
  W.W.W
  .....
  ..W..
`);

const PUFF = art(`
  ..XXX...
  .XXXXXX.
  XXYYXXXX
  .XXXXXX.
`);

const DISH = art(`
  .......dd
  .....ddd.
  ...dddd..
  .ddddd...
  dddd.....
  .dd.s....
  ...s.....
  ..sss....
`);

const CLOUDS = [
  art(`
    ......WWWW.........
    ...WWWWWWWWW..WWW..
    ..WWWWWWWWWWWWWWWW.
    WWWWWWWWWWWWWWWWWWW
    .SSSSSSSSSSSSSSSSS.
  `),
  art(`
    ....WWW......
    ..WWWWWWWW...
    WWWWWWWWWWWWW
    .SSSSSSSSSSS.
  `),
];

const BIRD = [
  art(`
    B.....B
    .B...B.
    ..BBB..
  `),
  art(`
    .......
    BBBBBBB
    ..BBB..
  `),
];

// ------------------------------------------------------------- helpers
const u = (v) => v * P; // canvas pixels to SVG units
const sprite = (rows, palette) => {
  const px = new Pixels(rows[0].length, rows.length);
  px.sprite(0, 0, rows, palette);
  return px;
};
/** A shaded box, lit from the upper right like everything else here. */
function box(px, x, y, w, h, s) {
  px.rect(x, y, w, h, s.o);
  px.rect(x + 1, y + 1, w - 2, h - 2, s.b);
  px.rect(x + 1, y + 1, w - 2, 1, s.h);
  px.rect(x + w - 2, y + 1, 1, h - 2, s.h);
  px.rect(x + 1, y + h - 2, w - 2, 1, s.l);
  px.rect(x + 1, y + 2, 1, h - 4, s.l);
}
/** A group shown only inside the given [start, end) windows of the loop. */
function during(css, name, windows, inner, { still = false } = {}) {
  css.push(stepKeyframes(name, LOOP, windows));
  return `<g style="opacity:${still ? 1 : 0};${anim(name, LOOP, { timing: "step-end" })}">${inner}</g>`;
}
/** A group moved along [time, x, y, easing?] points over the loop. */
function moving(css, name, points, inner, { still = [0, 0] } = {}) {
  css.push(timedKeyframes(name, LOOP, points.map(([t, x, y, e]) => [t, `translate(${n2(x)}px,${n2(y)}px)`, e])));
  return `<g style="transform:translate(${still[0]}px,${still[1]}px);${anim(name, LOOP)}">${inner}</g>`;
}

// ------------------------------------------------------------- the scene
function paintBack(T, night) {
  const px = new Pixels(W, H);

  // sky bands, with a checker row where the warm horizon colours meet
  T.sky.forEach(([y0, c], i) => {
    const y1 = i + 1 < T.sky.length ? T.sky[i + 1][0] : H;
    px.rect(0, y0, W, y1 - y0, c);
  });
  for (const y of T.dither) {
    const above = T.sky.filter(([y0]) => y0 < y).at(-1)[1];
    for (let x = y % 2; x < W; x += 2) px.set(x, y, above);
  }

  // stars, sparse behind the name so the type stays clean
  if (night) {
    const r = rng(7);
    for (let i = 0; i < 300; i++) {
      const x = Math.floor(r() * W);
      const y = Math.floor(r() * 84);
      const inText = x > 8 && x < 140 && y > 5 && y < 60;
      const nearMoon = (x - 234) ** 2 + (y - 15) ** 2 < 15 ** 2;
      if (nearMoon || (inText && r() < 0.85)) continue;
      const b = r();
      px.set(x, y, T.stars[inText ? 0 : b < 0.55 ? 0 : b < 0.85 ? 1 : 2]);
    }
    px.sprite(224, 5, MOON, { M: T.orb.c, S: T.orb.shade, H: T.orb.hi, D: T.orb.limb });
  } else {
    px.disc(234, 15, 9.6, T.orb.c);
    px.disc(234, 15, 7.2, T.orb.hi);
  }

  // the launch tower: two rails, cross braces, a platform and a beacon mast
  const { x0, x1, top } = TOWER;
  px.rect(x0, top, 1, FLOOR - top, T.tower);
  px.rect(x1, top, 1, FLOOR - top, T.tower);
  for (let y = top; y < FLOOR - 1; y += 6) {
    px.rect(x0, y, x1 - x0 + 1, 1, T.tower);
    for (let i = 1; i < 6; i++) {
      px.set(Math.round(x0 + (i / 6) * (x1 - x0)), y + i, T.towerDim);
      px.set(Math.round(x1 - (i / 6) * (x1 - x0)), y + i, T.towerDim);
    }
  }
  px.rect(x0 - 2, top - 2, x1 - x0 + 5, 2, T.tower);
  px.rect(x0 + 4, top - 8, 1, 6, T.tower);
  // the countdown screen bolted to the tower
  px.rect(201, 67, 18, 7, T.steel.o);
  px.rect(202, 68, 16, 5, T.display);

  // mission control: a hut with a lit window and a dish on the roof
  px.rect(234, 87, 14, 11, T.hut.O);
  px.rect(235, 88, 12, 9, T.hut.B);
  px.rect(235, 88, 12, 1, T.hut.h);
  px.rect(237, 90, 4, 3, T.hut.L);
  px.rect(243, 90, 2, 7, T.hut.D);
  px.sprite(236, 79, DISH, { d: T.hut.d, s: T.hut.s });

  // the floor: a deck with seams, and the pad with hazard stripes
  px.rect(0, FLOOR, W, H - FLOOR, T.floor.base);
  px.rect(0, FLOOR, W, 1, T.floor.top);
  for (let x = 12; x < W; x += 24) px.rect(x, FLOOR + 2, 1, H - FLOOR - 2, T.floor.seam);
  px.rect(PAD.x, PAD.y, PAD.w, 1, T.steel.h);
  for (let x = PAD.x; x < PAD.x + PAD.w; x++)
    for (let y = PAD.y + 1; y < FLOOR; y++) px.set(x, y, (x + y) % 6 < 3 ? T.floor.stripe : T.floor.dark);

  // the conveyor: a moving top (drawn as treads later), a body with bolts, legs
  px.rect(0, BELT.top, BELT.x1, 1, T.belt.top);
  px.rect(0, BELT.top + 1, BELT.x1, 3, T.belt.side);
  for (let x = 3; x < BELT.x1 - 2; x += 8) px.set(x, BELT.top + 2, T.belt.bolt);
  px.rect(BELT.x1, BELT.top, 2, 4, T.steel.o);
  for (let x = 6; x < BELT.x1; x += 24) px.rect(x, BELT.top + 4, 2, FLOOR - BELT.top - 4, T.belt.leg);
  return px;
}

/** Everything that stands in front of the items on the belt. */
function paintFront(T) {
  const px = new Pixels(W, H);
  const s = T.steel;

  // DESIGN: a hood over the belt with a drawing screen and a lamp
  {
    const { x, y, w, h } = DESIGN;
    box(px, x, y, w, h, s);
    for (const cx of [x, x + w - 3]) {
      px.rect(cx, y + 12, 3, h - 12, T.curtain[0]);
      for (let yy = y + 13; yy < y + h; yy += 2) px.set(cx + 1, yy, T.curtain[1]);
    }
    px.rect(x + 4, y + 3, 17, 10, s.o);
    px.rect(x + 5, y + 4, 15, 8, T.screen);
    px.rect(x + 12, y - 3, 1, 3, s.o);
    px.rect(x + 11, y - 4, 3, 1, T.lampOff);
    px.rect(x + 7, y + 16, 11, 1, s.l);
    px.rect(x + 7, y + 18, 11, 1, s.l);
  }

  // BUILD: a bigger hood with a window, a progress bar, a gear and a chimney
  {
    const { x, y, w, h } = BUILD;
    box(px, x, y, w, h, s);
    for (const cx of [x, x + w - 3]) {
      px.rect(cx, y + 14, 3, h - 14, T.curtain[0]);
      for (let yy = y + 15; yy < y + h; yy += 2) px.set(cx + 1, yy, T.curtain[1]);
    }
    px.rect(x + 4, y + 3, 13, 10, s.o);
    px.rect(x + 5, y + 4, 11, 8, T.glass);
    px.rect(x + 4, y + 16, 21, 3, s.o);
    px.rect(x + 5, y + 17, 19, 1, s.d);
    // a little cog
    const cog = art(`
      ..g.g..
      .ggggg.
      gggoggg
      .gg.gg.
      gggoggg
      .ggggg.
      ..g.g..
    `);
    px.sprite(x + 19, y + 4, cog, { g: s.h, o: s.o });
    px.rect(x + 20, y - 6, 5, 6, s.o);
    px.rect(x + 21, y - 5, 3, 5, s.l);
    px.rect(x + 19, y - 7, 7, 1, s.o);
    px.rect(x + 8, y - 3, 1, 3, s.o);
    px.rect(x + 7, y - 4, 3, 1, T.lampOff);
  }

  // TEST: an open gate with a scanner beam, a status lamp and a display
  {
    const { x, y, w, posts, top } = GATE;
    for (const pxx of posts) box(px, pxx, top, 3, BELT.top - top, s);
    box(px, x, y, w, 6, s);
    px.rect(x + 7, y + 1, 21, 4, s.o);
    px.rect(x + 8, y + 2, 19, 2, T.display);
    px.rect(posts[0] + 3, top, 2, 1, s.o);
    px.rect(posts[1] - 2, top, 2, 1, s.o);
    px.rect(x + 15, y - 1, 5, 1, s.o);
    px.rect(x + 16, y - 3, 3, 2, T.lampOff);
  }
  return px;
}

// ------------------------------------------------------------- moving parts
function treads(T, css) {
  // the belt surface moves one tread every 4 pixels, a pixel at a time
  css.push(`@keyframes belt{from{transform:translateX(0)}to{transform:translateX(${u(4)}px)}}`);
  let dashes = "";
  for (let x = -4; x < BELT.x1; x += 4) dashes += `<rect x="${u(x)}" y="${u(BELT.top)}" width="${u(2)}" height="${P}"/>`;
  return (
    `<clipPath id="belt-clip"><rect x="0" y="${u(BELT.top)}" width="${u(BELT.x1)}" height="${P}"/></clipPath>` +
    `<g clip-path="url(#belt-clip)"><g fill="${T.belt.tread}" style="${anim("belt", 0.267, { timing: "steps(4)" })}">${dashes}</g></g>`
  );
}

/** The app with each project's screen, one per loop of the super cycle. */
function appVariants(T, css, x, y) {
  return PROJECTS.map((p, k) => {
    const rows = APP.map((row, r) => (r >= 2 && r <= 6 ? row[0] + p.screen[r - 2] + row.slice(7) : row));
    css.push(stepKeyframes(`appv${k}`, SUPER, [[k * LOOP, (k + 1) * LOOP]]));
    return `<g style="opacity:${k ? 0 : 1};${anim(`appv${k}`, SUPER, { timing: "step-end" })}">${sprite(rows, T.app).toSVG(P, { x, y })}</g>`;
  }).join("");
}

function items(T, css, night) {
  const at = (x, rows) => [u(x), u(ITEM_Y + 10 - rows.length)];
  let out = "";

  // the idea arrives as a paper plane
  const plane = sprite(PLANE, T.plane).toSVG(P, { x: u(4), y: u(ITEM_Y + 2) });
  out += during(
    css,
    "plane-on",
    [AT.plane],
    moving(css, "plane-go", [
      [0, -96, -96], [AT.plane[0], -96, -96], [0.6, -66, -82], [1.0, -36, -56], [1.3, -12, -24], [AT.plane[1], 0, 0], [LOOP, 0, 0],
    ], plane),
  );
  // ...and pops into a light bulb, which rides into DESIGN
  const [bx, by] = at(4, BULB);
  const glow = night ? `<circle cx="${bx + 16}" cy="${by + 12}" r="22" fill="url(#bulb-glow)"/>` : "";
  out += during(
    css,
    "bulb-on",
    [AT.bulb],
    moving(css, "bulb-go", [[0, 0, 0], [1.8, 0, 0], [AT.bulb[1], u(22), 0], [LOOP, u(22), 0]],
      glow + sprite(BULB, T.bulb).toSVG(P, { x: bx, y: by })),
  );
  // a blueprint comes out of DESIGN, waits in the open, and goes into BUILD
  const [px0, py0] = at(34, BLUEPRINT);
  out += during(
    css,
    "plan-on",
    [AT.blueprint],
    moving(css, "plan-go", [[0, 0, 0], [AT.blueprint[0], 0, 0], [5.8, u(15), 0], [6.4, u(15), 0], [AT.blueprint[1], u(32), 0], [LOOP, u(32), 0]],
      sprite(BLUEPRINT, T.blueprint).toSVG(P, { x: px0, y: py0 })),
  );
  // the app comes out of BUILD, is tested, and is loaded into the rocket
  const [ax, ay] = at(80, APP);
  const appPath = [[0, 0, 0], [AT.app[0], 0, 0], [12.13, u(28), 0], [15.3, u(28), 0], [AT.load, u(80), 0], [LOOP, u(80), 0]];
  css.push(timedKeyframes("app-fade", LOOP, [[0, 0], [AT.app[0], 1], [AT.load, 1], [AT.app[1], 0], [LOOP, 0]], "opacity"));
  out +=
    `<g style="opacity:1;${anim("app-fade", LOOP, { timing: "step-end" })}">` +
    moving(css, "app-go", appPath, appVariants(T, css, ax, ay), { still: [u(28), 0] }) +
    `</g>`;
  return out;
}

/** A little burst of light where something appears or vanishes. */
function pop(T, css, name, x, y, t, color) {
  css.push(timedKeyframes(`${name}-s`, LOOP, [[0, "scale(.4)"], [t, "scale(.4)"], [t + 0.4, "scale(1.4)"], [LOOP, "scale(1.4)"]]));
  return during(
    css,
    name,
    [[t, t + 0.4]],
    `<g transform="translate(${u(x) + 10} ${u(y) + 10})"><g style="${anim(`${name}-s`, LOOP)}">${sprite(SPARK, { W: color }).toSVG(P, { x: -10, y: -10 })}</g></g>`,
  );
}

function machines(T, css) {
  let out = "";
  const lamp = (name, x, y, color, windows) =>
    during(css, name, windows, `<rect x="${u(x)}" y="${u(y)}" width="${u(3)}" height="${u(1)}" fill="${color}"/><circle cx="${u(x) + 6}" cy="${u(y) + 2}" r="12" fill="url(#lamp-glow)"/>`);

  // DESIGN draws a wireframe on its screen while the idea is inside
  {
    const { x, y } = DESIGN;
    out += lamp("d-lamp", x + 11, y - 4, T.amber, [AT.design]);
    const sx = x + 5;
    const sy = y + 4;
    const parts = [
      [[sx, sy, 15, 1, T.dim], [sx + 1, sy, 2, 1, T.line]],
      [[sx + 1, sy + 2, 6, 1, T.line], [sx + 1, sy + 6, 6, 1, T.line], [sx + 1, sy + 3, 1, 3, T.line], [sx + 6, sy + 3, 1, 3, T.line]],
      [[sx + 9, sy + 2, 5, 1, T.line], [sx + 9, sy + 4, 4, 1, T.dim]],
      [[sx + 9, sy + 6, 3, 1, T.amber]],
    ];
    parts.forEach((rects, i) => {
      const t = AT.design[0] + 0.25 + i * 0.4;
      const body = rects.map(([rx, ry, rw, rh, c]) => `<rect x="${u(rx)}" y="${u(ry)}" width="${u(rw)}" height="${u(rh)}" fill="${c}"/>`).join("");
      out += during(css, `wf${i}`, [[t, LOOP - 0.3]], body, { still: true });
    });
  }

  // BUILD fills its progress bar, throws sparks and puffs from the chimney
  {
    const { x, y } = BUILD;
    out += lamp("b-lamp", x + 7, y - 4, T.amber, [AT.build]);
    const [b0, b1] = AT.build;
    for (let i = 0; i < 10; i++) {
      const t = b0 + 0.2 + (i * (b1 - b0 - 0.4)) / 10;
      out += during(css, `bar${i}`, [[t, 11]], `<rect x="${u(x + 5 + i * 2)}" y="${u(y + 17)}" width="${u(i === 9 ? 1 : 2)}" height="${P}" fill="${T.green}"/>`, { still: true });
    }
    css.push(`@keyframes spark{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--dx),-22px);opacity:0}}`);
    let sparks = `<rect x="${u(x + 5)}" y="${u(y + 4)}" width="${u(11)}" height="${u(8)}" fill="${T.hot}" opacity=".28"/>`;
    const r = rng(17);
    for (let i = 0; i < 7; i++) {
      const sx = x + 6 + Math.floor(r() * 9);
      sparks += `<rect x="${u(sx)}" y="${u(y + 10)}" width="${P}" height="${P}" fill="${i % 2 ? T.amber : "#fff6c8"}" style="--dx:${n2((r() - 0.5) * 16)}px;${anim("spark", n2(0.45 + r() * 0.3), { delay: -n2(r()), timing: "ease-out" })}"/>`;
    }
    out += during(css, "b-sparks", [AT.build], `<g clip-path="url(#window-clip)">${sparks}</g>`);
    css.push(`@keyframes chimney{0%{transform:translate(0,0);opacity:0}15%{opacity:.85}100%{transform:translate(18px,-34px);opacity:0}}`);
    let puffs = "";
    for (let i = 0; i < 3; i++) {
      puffs += `<g style="${anim("chimney", 1.5, { delay: -i * 0.5, timing: "ease-out" })}">${sprite(PUFF, { X: T.smoke[0], Y: T.smoke[1] }).toSVG(3, { x: u(x + 19), y: u(y - 10) })}</g>`;
    }
    out += during(css, "b-puffs", [[AT.build[0], AT.build[1] + 0.8]], puffs);
  }

  // TEST: a scan, a bug, a second scan, a pass
  {
    const { x, y, posts, top } = GATE;
    const lx = x + 16;
    out += `<rect x="${u(lx)}" y="${u(y - 3)}" width="${u(3)}" height="${u(2)}" fill="${T.green}"/>`;
    out += during(css, "t-red", [[AT.bug[0], AT.swat[1]]], `<rect x="${u(lx)}" y="${u(y - 3)}" width="${u(3)}" height="${u(2)}" fill="${T.red}"/><circle cx="${u(lx) + 6}" cy="${u(y - 2)}" r="14" fill="url(#red-glow)"/>`);
    const beam = `<rect x="${u(posts[0] + 3)}" y="${u(top + 1)}" width="${u(posts[1] - posts[0] - 3)}" height="${P}" fill="${T.scan}" opacity=".9"/><rect x="${u(posts[0] + 3)}" y="${u(top + 1) - 6}" width="${u(posts[1] - posts[0] - 3)}" height="6" fill="${T.scan}" opacity=".25"/>`;
    const sweep = (name, [a, b]) =>
      during(css, name, [[a, b]], moving(css, `${name}-y`, [[0, 0, 0], [a, 0, 0], [b, 0, u(BELT.top - top - 3)], [LOOP, 0, u(BELT.top - top - 3)]], beam));
    out += sweep("scan1", AT.scan1) + sweep("scan2", AT.scan2);
    const word = (name, text, color, windows, still = false) =>
      during(css, name, windows, `<text class="m" x="${u(x + 17) + 2}" y="${u(y + 4) - 1}" text-anchor="middle" font-size="11" letter-spacing="1.5" fill="${color}">${text}</text>`, { still });
    out += word("t-ready", "READY", T.displayInk, [[0, AT.scan1[0]], [AT.pass[1], LOOP]]);
    out += word("t-scan", "SCAN", T.scan, [AT.scan1, AT.scan2].map(([a]) => [a, a + 0.4]));
    out += word("t-bug", "BUG!", T.red, [[AT.bug[0], AT.scan2[0]]]);
    out += word("t-pass", "PASS", T.green, [[AT.scan2[1], AT.pass[1]]], true);
  }
  return out;
}

function bug(T, css) {
  // it crawls out of the app, buzzes toward Kuro and meets his paw
  const frames = BUG.map((b, i) => `<g class="bug${i}">${sprite(b, T.bug).toSVG(P)}</g>`).join("");
  css.push(stepKeyframes("bug0", 0.16, [[0, 0.08]]), stepKeyframes("bug1", 0.16, [[0.08, 0.16]]));
  css.push(`.bug0{${anim("bug0", 0.16, { timing: "step-end" })}}.bug1{opacity:0;${anim("bug1", 0.16, { timing: "step-end" })}}`);
  const [a] = AT.bug;
  const sx = u(110);
  const sy = u(ITEM_Y - 1);
  const path = [
    [0, 0, 0], [a, 0, 0], [a + 0.15, 4, -14], [a + 0.35, 20, -22], [a + 0.55, 36, -12], [a + 0.75, 52, -20],
    [a + 0.95, 62, -8], [AT.swat[0], 70, -6], [AT.squash, 72, -4], [LOOP, 72, -4],
  ];
  return (
    during(css, "bug-on", [[a, AT.squash]], `<g transform="translate(${sx} ${sy})">${moving(css, "bug-go", path, frames)}</g>`) +
    pop(T, css, "squash", 127, ITEM_Y - 3, AT.squash, T.amber)
  );
}

function rocket(T, css, night) {
  const { x, y } = ROCKET;
  const rows = ROCKET_ART.length;
  const body = sprite(ROCKET_ART, T.rocket).toSVG(P, { x: u(x), y: u(y) });
  const fx = u(x + 5);
  const fy = u(y + rows);
  // flame: two frames flickering under the engine bell
  css.push(stepKeyframes("fl0", 0.14, [[0, 0.07]]), stepKeyframes("fl1", 0.14, [[0.07, 0.14]]));
  css.push(`.fl0{${anim("fl0", 0.14, { timing: "step-end" })}}.fl1{opacity:0;${anim("fl1", 0.14, { timing: "step-end" })}}`);
  const flame =
    `<circle cx="${fx + 16}" cy="${fy + 10}" r="30" fill="url(#flame-glow)"/>` +
    FLAME.map((f, i) => `<g class="fl${i}">${sprite(f, T.flame).toSVG(P, { x: fx, y: fy })}</g>`).join("");
  const burning = during(css, "flame-on", [[AT.count[3], AT.ascent[1] + 0.3], [AT.descent[0], AT.descent[1] + 0.2]], flame);
  // the hatch light blinks green once the app is aboard
  const hatch = during(css, "hatch", [[AT.load, AT.count[3]]], `<rect x="${u(x + 6)}" y="${u(y + 30)}" width="${u(2)}" height="${u(2)}" fill="${T.rocket.L}"/>`);
  // a shiver on the pad before it goes
  const shake = [[0, 0, 0], [AT.count[0], 0, 0]];
  for (let t = AT.count[0] + 0.08, k = 0; t < AT.ascent[0]; t += 0.08, k++) shake.push([n2(t), k % 2 ? -1.5 : 1.5, 0]);
  shake.push([AT.ascent[0], 0, 0], [LOOP, 0, 0]);
  // up with an ease-in, back down with an ease-out
  const [a0, a1] = AT.ascent;
  const [d0, d1] = AT.descent;
  const climb = [[0, 0, 0], [a0, 0, 0]];
  for (let i = 1; i <= 8; i++) climb.push([n2(a0 + ((a1 - a0) * i) / 8), 0, -LIFT * (i / 8) ** 2]);
  climb.push([d0, 0, -LIFT]);
  for (let i = 1; i <= 8; i++) climb.push([n2(d0 + ((d1 - d0) * i) / 8), 0, -LIFT * (1 - i / 8) ** 2]);
  climb.push([LOOP, 0, 0]);
  return moving(css, "rocket-y", climb, moving(css, "rocket-x", shake, body + hatch) + burning);
}

function launchSite(T, css) {
  let out = "";
  // the service arm: across to the rocket, folded away while it flies
  const arm = new Pixels(W, H);
  arm.rect(194, 61, 11, 1, T.tower);
  arm.rect(194, 64, 11, 1, T.tower);
  for (let x = 195; x < 205; x += 2) arm.set(x, 62, T.towerDim), arm.set(x + 1, 63, T.towerDim);
  const folded = new Pixels(W, H);
  folded.rect(203, 52, 1, 13, T.tower);
  folded.rect(201, 52, 1, 13, T.tower);
  for (let y = 53; y < 64; y += 2) folded.set(202, y, T.towerDim);
  out += during(css, "arm-out", [[0, AT.count[1]], [AT.ready, LOOP]], arm.toSVG(P), { still: true });
  out += during(css, "arm-in", [[AT.count[1], AT.ready]], folded.toSVG(P));

  // the beacon on the mast
  css.push(`@keyframes beacon{0%,60%{opacity:1}61%,100%{opacity:.15}}`);
  out += `<g style="${anim("beacon", 1.6, { timing: "step-end" })}"><rect x="${u(TOWER.x0 + 3)}" y="${u(TOWER.top - 9)}" width="${u(3)}" height="${u(1)}" fill="${T.red}"/><circle cx="${u(TOWER.x0 + 4) + 2}" cy="${u(TOWER.top - 9) + 2}" r="12" fill="url(#red-glow)"/></g>`;

  // the countdown screen
  const [c3, c2, c1, go] = AT.count;
  const words = [
    ["READY", [[0, c3], [AT.ready, LOOP]], T.displayInk, true],
    ["T-3", [[c3, c2]], T.displayInk],
    ["T-2", [[c2, c1]], T.displayInk],
    ["T-1", [[c1, go]], T.displayInk],
    ["LIFT", [[go, AT.shipped]], T.green],
    ["ORBIT", [[AT.shipped, AT.descent[0]]], T.scan],
    ["LAND", [[AT.descent[0], AT.ready]], T.displayInk],
  ];
  words.forEach(([text, windows, color, still], i) => {
    out += during(css, `cd${i}`, windows, `<text class="m" x="${u(210)}" y="${u(72) - 1}" text-anchor="middle" font-size="11" letter-spacing="1.5" fill="${color}">${text}</text>`, { still });
  });

  // smoke rolling off the pad at liftoff, and again at touchdown
  const puff = (i, t, dx, dy, s) => {
    css.push(timedKeyframes(`sm${i}`, LOOP, [
      [0, `translate(0,0) scale(.5)`], [t, `translate(0,0) scale(.5)`], [t + 2.4, `translate(${dx}px,${dy}px) scale(${s})`], [LOOP, `translate(${dx}px,${dy}px) scale(${s})`],
    ]));
    css.push(timedKeyframes(`smo${i}`, LOOP, [[0, 0], [t - 0.01, 0], [t, 0.95], [t + 2.4, 0], [LOOP, 0]], "opacity"));
    return `<g style="opacity:0;${anim(`smo${i}`, LOOP)}"><g transform="translate(${u(185)} ${u(93)})"><g style="${anim(`sm${i}`, LOOP, { timing: "ease-out" })}">${sprite(PUFF, { X: T.smoke[0], Y: T.smoke[1] }).toSVG(P, { x: -16, y: -8 })}</g></g></g>`;
  };
  let k = 0;
  for (let i = 0; i < 8; i++) out += puff(k++, AT.count[3] + i * 0.12, (i % 2 ? 1 : -1) * (40 + i * 13), -6 - (i % 3) * 8, 1.9 + (i % 3) * 0.35);
  for (let i = 0; i < 4; i++) out += puff(k++, AT.descent[1] - 0.2 + i * 0.1, (i % 2 ? 1 : -1) * (30 + i * 14), -4 - i * 3, 1.3);

  // a trail left in the sky as it climbs
  const [a0, a1] = AT.ascent;
  for (let i = 1; i <= 5; i++) {
    const rise = i * 84;
    const t = a0 + (a1 - a0) * Math.sqrt(rise / LIFT);
    const name = `tr${i}`;
    css.push(timedKeyframes(name, LOOP, [[0, "scale(.6)"], [t, "scale(.6)"], [t + 2.2, "scale(1.8)"], [LOOP, "scale(1.8)"]]));
    css.push(timedKeyframes(`${name}o`, LOOP, [[0, 0], [t - 0.01, 0], [t, 0.8], [t + 2.2, 0], [LOOP, 0]], "opacity"));
    out += `<g style="opacity:0;${anim(`${name}o`, LOOP)}"><g transform="translate(${u(185)} ${u(96) - rise})"><g style="${anim(name, LOOP, { timing: "ease-out" })}">${sprite(PUFF, { X: T.smoke[0], Y: T.smoke[1] }).toSVG(3, { x: -12, y: -6 })}</g></g></g>`;
  }
  return out;
}

/**
 * The constellation of shipped work. Every star waits dim; when its project
 * lifts off, a spark falls from where the rocket left, the star lights with a
 * ring, its name shows for a moment, and a dashed line joins it to the last.
 * After the fifth launch the sky resets for the next super cycle. At rest
 * (reduced motion), all five are lit and joined.
 */
function shipped(T, css, night) {
  const lit = night ? "#fff6c8" : T.accent;
  const dim = night ? "#4a5390" : "#ffffff";
  const line = night ? "#8f9cff" : "#ffffff";
  const c = ([x, y]) => [u(x) + P / 2, u(y) + P / 2];
  let out = "";
  PROJECTS.forEach((p, k) => {
    const [cx, cy] = c(p.star);
    const t0 = n2(k * LOOP + AT.shipped);
    if (k) {
      const [px0, py0] = c(PROJECTS[k - 1].star);
      css.push(stepKeyframes(`sl${k}`, SUPER, [[t0, SUPER - 0.3]], "opacity", 0.75, 0));
      out += `<path d="M${px0} ${py0}L${cx} ${cy}" fill="none" stroke="${line}" stroke-width="2" stroke-dasharray="4 6" style="opacity:.75;${anim(`sl${k}`, SUPER, { timing: "step-end" })}"/>`;
    }
    out += `<rect x="${cx - 2}" y="${cy - 2}" width="4" height="4" fill="${dim}" opacity="${night ? 1 : 0.55}"/>`;
    const star =
      `<g fill="${lit}"><rect x="${cx - 2}" y="${cy - 10}" width="4" height="20" opacity=".6"/>` +
      `<rect x="${cx - 10}" y="${cy - 2}" width="20" height="4" opacity=".6"/><rect x="${cx - 4}" y="${cy - 4}" width="8" height="8"/></g>`;
    css.push(stepKeyframes(`ss${k}`, SUPER, [[t0, SUPER - 0.3]]));
    out += `<g style="opacity:1;${anim(`ss${k}`, SUPER, { timing: "step-end" })}">${star}</g>`;
    // the ring
    css.push(timedKeyframes(`sr${k}`, SUPER, [[0, "scale(.2)"], [t0, "scale(.2)", "ease-out"], [t0 + 0.7, "scale(2.4)"], [SUPER, "scale(2.4)"]]));
    css.push(stepKeyframes(`so${k}`, SUPER, [[t0, t0 + 0.7]]));
    out += `<g style="opacity:0;${anim(`so${k}`, SUPER, { timing: "step-end" })}"><g transform="translate(${cx} ${cy})"><g style="${anim(`sr${k}`, SUPER)}"><circle r="10" fill="none" stroke="${lit}" stroke-width="2"/></g></g></g>`;
    // the spark that falls from where the rocket left
    const from = `translate(${u(185) + 2}px,-24px)`;
    const to = `translate(${cx}px,${cy}px)`;
    css.push(timedKeyframes(`sc${k}`, SUPER, [[0, from], [n2(t0 - 0.6), from, "ease-in"], [t0, to], [SUPER, to]]));
    css.push(stepKeyframes(`sco${k}`, SUPER, [[n2(t0 - 0.6), t0]]));
    out += `<g style="opacity:0;${anim(`sco${k}`, SUPER, { timing: "step-end" })}"><g style="${anim(`sc${k}`, SUPER)}"><rect x="-3" y="-3" width="6" height="6" fill="${lit}"/><rect x="-2" y="-14" width="4" height="10" fill="${lit}" opacity=".45"/></g></g>`;
    // its name, for a moment, where it crosses no line
    const [lx, ly, anchor] = p.label;
    css.push(stepKeyframes(`sw${k}`, SUPER, [[n2(t0 + 0.2), n2(k * LOOP + AT.descent[0] + 0.8)]]));
    out += `<g style="opacity:0;${anim(`sw${k}`, SUPER, { timing: "step-end" })}"><text class="m" x="${n2(cx + u(lx))}" y="${n2(cy + u(ly))}" text-anchor="${anchor}" font-size="11" letter-spacing="1.6" fill="${lit}">${esc(p.name)}</text></g>`;
  });
  return out;
}

function stageLabels(T, css) {
  const y = u(FLOOR) + 26;
  const stages = [
    ["YOUR IDEA", 3, "start", [[AT.plane[0], AT.bulb[1]]]],
    ["DESIGN", DESIGN.x + DESIGN.w / 2, "middle", [AT.design]],
    ["BUILD", BUILD.x + BUILD.w / 2, "middle", [AT.build]],
    ["TEST", GATE.x + GATE.w / 2, "middle", [[AT.scan1[0], AT.scan2[1]]]],
    ["LAUNCH", ROCKET.x + 9, "middle", [[AT.count[0], AT.shipped]]],
  ];
  return stages
    .map(([text, cx, anchor, windows], i) => {
      const t = `<text class="m" x="${n2(u(cx))}" y="${y}" text-anchor="${anchor}" font-size="11" letter-spacing="1.8" fill="FILL">${text}</text>`;
      return t.replace("FILL", T.label) + during(css, `st${i}`, windows, t.replace("FILL", T.labelOn));
    })
    .join("");
}

// ------------------------------------------------------------- sky life
function sparkle(T, css) {
  const r = rng(3);
  css.push(`@keyframes tw{0%,100%{opacity:1}50%{opacity:.15}}`);
  let out = "";
  for (let i = 0; i < 30; i++) {
    const x = Math.floor(r() * W);
    const y = 2 + Math.floor(r() * 56);
    if ((x - 234) ** 2 + (y - 15) ** 2 < 17 ** 2 || (x < 142 && y > 4 && y < 60) || (x > 170 && x < 200) || (x > 142 && x < 212 && y < 26)) continue;
    const big = r() < 0.35;
    const style = anim("tw", n2(2.2 + r() * 3.4), { delay: -n2(r() * 5), timing: "ease-in-out" });
    out += big
      ? `<g style="${style}" fill="${T.stars[3]}"><rect x="${u(x)}" y="${u(y - 1)}" width="${P}" height="${u(3)}" opacity=".55"/><rect x="${u(x - 1)}" y="${u(y)}" width="${u(3)}" height="${P}" opacity=".55"/><rect x="${u(x)}" y="${u(y)}" width="${P}" height="${P}"/></g>`
      : `<rect style="${style}" fill="${T.stars[2]}" x="${u(x)}" y="${u(y)}" width="${P}" height="${P}"/>`;
  }
  return out;
}

function skyLife(T, css, night) {
  if (night) {
    css.push(timedKeyframes("sat", 52, [[0, "translate(-20px,0)"], [52, "translate(1020px,-18px)"]]));
    css.push(`@keyframes blink{0%,100%{opacity:1}50%{opacity:.2}}`);
    return (
      sparkle(T, css) +
      `<g style="transform:translate(-20px,0);${anim("sat", 52)}"><rect x="0" y="16" width="3" height="3" fill="#dfe6ff" style="${anim("blink", 1.4)}"/></g>`
    );
  }
  // daytime: clouds drift over the right half, birds pass
  let out = "";
  css.push(`@keyframes drift{0%,100%{transform:translateX(0)}50%{transform:translateX(-46px)}}`);
  const clouds = [[0, 150, 3, 24, 0], [1, 192, 22, 30, -9], [1, 158, 36, 26, -4]];
  for (const [k, x, y, dur, delay] of clouds) {
    out += `<g style="${anim("drift", dur, { delay, timing: "ease-in-out" })}">${sprite(CLOUDS[k], { W: "#ffffff", S: "#d7e8f7" }).toSVG(P, { x: u(x), y: u(y) })}</g>`;
  }
  const bird = BIRD.map((b, i) => `<g class="b${i}">${sprite(b, { B: "#2b2f45" }).toSVG(2)}</g>`).join("");
  css.push(stepKeyframes("flap0", 0.5, [[0, 0.25]]), stepKeyframes("flap1", 0.5, [[0.25, 0.5]]));
  css.push(`.b0{${anim("flap0", 0.5, { timing: "step-end" })}}.b1{opacity:0;${anim("flap1", 0.5, { timing: "step-end" })}}`);
  css.push(`@keyframes fly{from{transform:translate(560px,0)}to{transform:translate(1040px,-40px)}}`);
  // (in the still picture they rest in the open sky right of the name)
  for (const [y, dur, delay, still] of [[150, 19, 0, 640], [196, 23, -9, 708], [118, 29, -16, 600]]) {
    out += `<g style="transform:translate(${still}px,0);${anim("fly", dur, { delay })}"><g transform="translate(0 ${y})">${bird}</g></g>`;
  }
  return out;
}

// ------------------------------------------------------------- type
function typing(T, x, y, size) {
  const cw = size * 0.6364;
  const TYPE = 0.075;
  const DEL = 0.035;
  const HOLD = 2.2;
  const GAP = 0.4;
  let t = 0;
  const slots = person.roles.map((role) => {
    const s = { role, t0: t, n: role.length };
    s.typed = t + s.n * TYPE;
    s.held = s.typed + HOLD;
    s.gone = s.held + s.n * DEL;
    t = s.gone + GAP;
    return s;
  });
  const total = n2(t);
  const kt = (v) => (v / total).toFixed(4);
  let defs = "";
  let body = "";
  const cursorV = [];
  const cursorT = [];
  slots.forEach((s, i) => {
    const values = ["0"];
    const times = ["0"];
    for (let k = 1; k <= s.n; k++) {
      values.push(n2(k * cw));
      times.push(kt(s.t0 + k * TYPE));
    }
    for (let k = 1; k <= s.n; k++) {
      values.push(n2((s.n - k) * cw));
      times.push(kt(s.held + k * DEL));
    }
    for (let j = 0; j < values.length; j++) {
      cursorV.push(n2(x + Number(values[j])));
      cursorT.push(times[j]);
    }
    const still = i === 0 ? n2(s.n * cw) : 0;
    defs += `<clipPath id="role${i}"><rect x="${x}" y="${y - size}" height="${size * 1.4}" width="${still}"><animate attributeName="width" dur="${total}s"${smilBegin()} repeatCount="indefinite" calcMode="discrete" values="${values.join(";")}" keyTimes="${times.join(";")}"/></rect></clipPath>`;
    body += `<text clip-path="url(#role${i})" x="${x}" y="${y}" font-size="${size}" fill="${T.role}">${esc(s.role)}</text>`;
  });
  const pairs = cursorT.map((tt, i) => [Number(tt), cursorV[i]]).sort((a, b) => a[0] - b[0]);
  const uniq = pairs.filter((p, i) => i === 0 || p[0] > pairs[i - 1][0]);
  if (uniq[0][0] !== 0) uniq.unshift([0, x]);
  body += `<rect x="${n2(x + slots[0].n * cw + 3)}" y="${y - size * 0.78}" width="${n2(size * 0.5)}" height="${n2(size * 0.86)}" fill="${T.accent}" style="${anim("caret", 1.05, { timing: "step-end" })}"><animate attributeName="x" dur="${total}s"${smilBegin()} repeatCount="indefinite" calcMode="discrete" values="${uniq.map((p) => n2(p[1] + 3)).join(";")}" keyTimes="${uniq.map((p) => p[0].toFixed(4)).join(";")}"/></rect>`;
  return { defs, body };
}

function textBlock(T, css) {
  const x = 56;
  css.push(`@keyframes caret{0%{opacity:1}50%{opacity:0}}`);
  css.push(`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}`);
  const name = (line, y) =>
    `<text x="${x + 4}" y="${y + 4}" fill="${T.shadow}">${esc(line)}</text><text x="${x}" y="${y}" fill="${T.ink}">${esc(line)}</text>`;
  const roles = typing(T, x + 30, 212, 22);
  const pillW = 30 + [...person.status].length * (13 * 0.6364 + 1.8) + 12;
  const body =
    `<g class="m">` +
    `<rect x="${x}" y="28" rx="14" width="${n2(pillW)}" height="28" fill="${T.pill}" fill-opacity=".78" stroke="${T.line}"/>` +
    `<circle cx="${x + 16}" cy="42" r="5" fill="${T.live}" style="${anim("pulse", 1.8, { timing: "ease-in-out" })}"/>` +
    `<text x="${x + 30}" y="46.5" font-size="13" letter-spacing="1.8" fill="${T.status}">${esc(person.status)}</text>` +
    `<g font-size="60">${name(person.name[0], 112)}${name(person.name[1], 172)}</g>` +
    `<text x="${x}" y="212" font-size="22" fill="${T.accent}">&gt;</text>` +
    roles.body +
    `</g>`;
  return { defs: roles.defs, body };
}

// ------------------------------------------------------------- assemble
export function hero(mode) {
  const T = THEMES[mode];
  const night = mode === "night";
  const css = [];
  const back = paintBack(T, night);
  const front = paintFront(T);
  const kuro = kuroActor({
    prefix: "k",
    period: LOOP,
    start: u(KURO.x),
    y: u(KURO.y),
    size: 128,
    rest: { act: "idle", x: u(KURO.x) },
    script: [
      { act: "sleep", until: 1.3 },
      { act: "alert", until: 2.1 },
      { act: "idle", until: 4.2 },
      { act: "scratch", until: 5.4 },
      { act: "idle", until: 12.7 },
      { act: "alert", until: AT.swat[0] },
      { act: "swatW", until: AT.swat[1] },
      { act: "idle", until: AT.count[3] },
      { act: "alert", until: 20.6 },
      { act: "idle", until: 26.0 },
      { act: "tired", until: 26.8 },
      { act: "sleep", until: LOOP },
    ],
  });
  css.push(kuro.css);
  const text = textBlock(T, css);
  css.push(`@keyframes glow{0%,100%{opacity:${T.orb.glowOp}}50%{opacity:${n2(T.orb.glowOp * 0.7)}}}`);

  const defs =
    `<radialGradient id="orb-glow"><stop offset="0" stop-color="${T.orb.glow}"/><stop offset=".35" stop-color="${T.orb.glow}" stop-opacity=".35"/><stop offset="1" stop-color="${T.orb.glow}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="lamp-glow"><stop offset="0" stop-color="${T.amber}" stop-opacity=".55"/><stop offset="1" stop-color="${T.amber}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="red-glow"><stop offset="0" stop-color="${T.red}" stop-opacity=".55"/><stop offset="1" stop-color="${T.red}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="bulb-glow"><stop offset="0" stop-color="#ffd76a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="flame-glow"><stop offset="0" stop-color="#ffb35c" stop-opacity=".7"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>` +
    `<clipPath id="window-clip"><rect x="${u(BUILD.x + 5)}" y="${u(BUILD.y + 4)}" width="${u(11)}" height="${u(8)}"/></clipPath>` +
    kuroSymbols("k", { rim: T.rim, cells: ["3,3", "7,3", "3,2", "5,0", "6,0", "7,0", "2,0", "2,1", "4,0", "4,1"] }) +
    text.defs;

  const body =
    `<g shape-rendering="crispEdges">${back.toSVG(P)}</g>` +
    `<circle cx="${u(234) + 2}" cy="${u(15) + 2}" r="${night ? 92 : 120}" fill="url(#orb-glow)" style="${anim("glow", 7, { timing: "ease-in-out" })}"/>` +
    skyLife(T, css, night) +
    shipped(T, css, night) +
    treads(T, css) +
    items(T, css, night) +
    pop(T, css, "pop-idea", 6, ITEM_Y + 2, AT.plane[1], T.amber) +
    `<g shape-rendering="crispEdges">${front.toSVG(P)}</g>` +
    machines(T, css) +
    bug(T, css) +
    rocket(T, css, night) +
    launchSite(T, css) +
    stageLabels(T, css) +
    text.body +
    kuro.body;

  const scene = night
    ? "Pixel art at night under the moon and stars"
    : "Pixel art on a clear day with drifting clouds";
  return svgDoc({
    width: W * P,
    height: H * P,
    title: "Adrian Kim P. De Guzman",
    desc:
      `${scene}: a little launch site where ideas become products. A paper plane labelled "your idea" lands on a conveyor, ` +
      `passes through DESIGN and BUILD, and is checked at TEST, where Kuro the black cat swats the bug that crawls out. ` +
      `Then it is loaded into a rocket that launches off the top of the picture and lands again. Each loop ships one of Kim's ` +
      `projects (Pieces of Home, DevTayo, SARO, ARGUSPH, Book Collection): the app's screen changes, and every launch lights ` +
      `that project's star in a constellation of shipped work. ` +
      `Text: Adrian Kim P. De Guzman, full-stack developer, mobile developer, QA tester. ${person.status.toLowerCase()}.`,
    css: fontCSS(["mono"]) + css.join("") + reducedMotion,
    defs,
    body,
  });
}
