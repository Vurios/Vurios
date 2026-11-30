// The hero: Kim's workshop, open late. A brick workshop on a quiet street,
// with a neon sign on the roof, a lit garage with the workbench, an OPEN sign
// in the window, an A-frame board on the pavement saying what Kim is open to, and
// a mailbox at the kerb with Kim's address beside it. A paper plane (your
// idea) glides into the mailbox and the flag goes up; the monitor upstairs
// starts typing and sparks fly at the bench; a bug gets out of the jar,
// circles the street lamp with the moths and comes for Kuro, who winds up and
// swats it right out of the air (head of QA). Night for the dark theme, a
// sunny afternoon for the light one.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, rng, n2 } from "../lib/svg.mjs";
import { anim, timedKeyframes, stepKeyframes, reducedMotion, smilBegin } from "../lib/anim.mjs";
import { kuroSymbols, kuroActor } from "../lib/kuro.mjs";
import { person, contact } from "../lib/content.mjs";

const W = 250; // canvas pixels across
const H = 110; // and down
const P = 4; // SVG units per pixel: the picture is 1000 x 440
const LOOP = 24; // one evening at the workshop, in seconds

// ------------------------------------------------------------- the plan
// Where everything stands, in canvas pixels.
const FLOOR = 96; // the pavement
const SHOP = { x0: 146, x1: 234, top: 38, mid: 61 };
const SIGN = { x0: 150, x1: 224, y0: 21, y1: 31 };
const UPSTAIRS = [154, 180, 206]; // three windows, 18 wide, rows 44 to 57
const GARAGE = { x0: 154, x1: 204, y0: 62, open: 67 };
const OPEN = { x0: 210, x1: 228, y0: 70, y1: 86 };
const LAMP = { x: 86, head: 91, bulb: 95, y: 57 }; // low enough to clear the typed role
const BOX = { x0: 131, x1: 142, y0: 81, y1: 88, post: 136 };
const KURO = { x: 96, y: 67 }; // his sprite cell (32 x 32, one canvas pixel a dot)
const JAR = { x: 186, y: 77 };
// the A-frame board on the pavement, under the name: its chalk face (the
// frame is a pixel narrower each side at the top), a header with a handle
// above it, and legs splayed out to the kerb
const BOARD = { x0: 16, x1: 64, y0: 63, y1: 88 };
// Where the bug hangs in the air, just out of reach of Kuro's paw (the paw's
// tip lands on canvas x 96, row 83, in the strike frame of his swat)
const HOVER = { x: 87, y: 79 };

// When everything happens, in seconds into the loop.
// Kuro's swat is two frames, 0.16 s each, on a clock that starts at 0: the
// paw is up while (t mod 0.32) >= 0.16 and down below that. 14.56 s is a
// paw-up frame and 14.72 s the strike, so the bug is hit at 14.72.
const AT = {
  plane: [2.4, 4.8],
  flag: [4.9, 21.5],
  typing: [5.2, 20.0],
  sparks: [6.0, 9.6],
  bugOut: 10.0,
  hover: 14.1, // it hangs in front of him, buzzing
  swat: [14.56, 14.88], // wind up, strike
  hit: 14.72,
  landed: 15.2, // on its back on the pavement
  fixed: [14.9, 16.8],
  back: 16.8, // a new bug waits in the jar for next time
};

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
    brick: { b: "#232a5e", m: "#171d48", h: "#2d3672" },
    trim: { b: "#3a4791", h: "#5865b0", d: "#151b47" },
    frame: "#070a20",
    room: "#33295a", lit: "#6a4a6e", warm: "#ffc861", warm2: "#ffb35c",
    screen: "#061427", code: ["#5ef2a6", "#7fd1ff", "#ffc861"],
    glass: "#9fd8ff", glare: null,
    door: { a: "#2c3470", b: "#1b2252" },
    shop: { wall: "#5b3f56", peg: "#6e4c62", hole: "#46304a", floor: "#2a2140" },
    wood: { top: "#d69a64", side: "#8a5a3c", leg: "#5a3a28" },
    tool: "#c9cff7", toolDim: "#7a83bd", board: "#1f7a52",
    laptop: { b: "#2f3870", s: "#5ef2a6" },
    sign: { b: "#10163d", f: "#3a4791", t: "#ffd98a", glow: "#ffb35c" },
    open: { b: "#0b1029", t: "#5ef2a6", glow: "#5ef2a6" },
    walk: { top: "#2a336e", b: "#1b2356", seam: "#141a44", spill: "#8a6a4a" },
    curb: "#3a4791", road: "#0c1131", lane: "#5a4c2c",
    post: "#3a4791", postD: "#232a5e",
    bulb: "#fff1b8", cone: "#ffc861",
    mail: { b: "#ff5d6c", s: "#c43a4f", d: "#7a1f33", slot: "#2a0f1a", flag: "#ffc861" },
    email: "#aab3e0",
    moth: "#e6e9ff",
    plane: { W: "#ffffff", S: "#aeb5d8" },
    bug: { R: "#ff5d6c", D: "#9e2340", w: "#e8f0ff" },
    spark: "#fff6c8",
    trophy: { Y: "#ffc861", y: "#c98a12" },
    books: ["#ff5d6c", "#5ef2a6", "#7fb2ff", "#ffc861", "#c9cff7"],
    plant: { g: "#3fbf7f", d: "#2a8a5a", pot: "#c4432d" },
    chalk: { b: "#11261f", dust: "#1d3a30", t: "#eef3ea", hi: "#ffd98a" },
    fix: "#5ef2a6",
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
    brick: { b: "#c45f45", m: "#a14a34", h: "#d8765a" },
    trim: { b: "#efe3cc", h: "#fffaf0", d: "#cdb994" },
    frame: "#3a4570",
    room: "#8fc3e6", lit: "#c8e6fa", warm: "#ffd23a", warm2: "#ffb52e",
    screen: "#122046", code: ["#45e3a0", "#5fc0f5", "#ffb52e"],
    glass: "#cfeaff", glare: "#e6f5ff",
    door: { a: "#8a95b8", b: "#6c789e" },
    shop: { wall: "#ead9bb", peg: "#dcc59e", hole: "#b99f78", floor: "#c4b190" },
    wood: { top: "#d69a64", side: "#9c6a46", leg: "#6e4a32" },
    tool: "#3a4570", toolDim: "#7c88ae", board: "#22a06b",
    laptop: { b: "#3a4570", s: "#45e3a0" },
    sign: { b: "#f6efdc", f: "#3a4570", t: "#b8460f", glow: null },
    open: { b: "#f6efdc", t: "#1f9d5c", glow: null },
    walk: { top: "#ece6d6", b: "#ddd5c1", seam: "#c9c1ab", spill: null },
    curb: "#bfb6a0", road: "#59668f", lane: "#f6efdc",
    post: "#3a4570", postD: "#27315a",
    bulb: "#d9dde8", cone: null,
    mail: { b: "#e8364e", s: "#b8293d", d: "#7a1f33", slot: "#3a0f1a", flag: "#ffb52e" },
    email: "#f6efdc",
    moth: null,
    plane: { W: "#ffffff", S: "#b9c6dc" },
    bug: { R: "#e8364e", D: "#8c1b33", w: "#ffffff" },
    spark: "#ffb52e",
    trophy: { Y: "#ffc43a", y: "#c98a12" },
    books: ["#e8364e", "#22a06b", "#2f7fe8", "#e0a526", "#3a4570"],
    plant: { g: "#22a06b", d: "#177a50", pot: "#c4432d" },
    chalk: { b: "#1e4436", dust: "#2b5646", t: "#f4f7f0", hi: "#ffd23a" },
    fix: "#1f9d5c",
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

// your idea, nose to the right
const PLANE = art(`
  W..........
  WWW........
  .WWWWW.....
  .WWWWWWWWWW
  .SSSSSSS...
  SSS........
`);

// the bug: a ladybird of a thing, wings up and down
const BUG = [
  art(`
    w.D...D.w
    ww.D.D.ww
    .wwDDDww.
    ..RRRRR..
    .RRDRDRR.
    .RRRRRRR.
    ..RDRDR..
    .D.....D.
  `),
  art(`
    ..D...D..
    ...D.D...
    ...DDD...
    wwRRRRRww
    wRRDRDRRw
    .RRRRRRR.
    ..RDRDR..
    .D.....D.
  `),
];
// knocked out of the air: on its back, legs up
const BUG_DOWN = art(`
  .D.D.D.D.
  ..RRRRR..
  .RRDRDRR.
  ..RRRRR..
  ...DDD...
`);
// the moment the paw lands
const HIT = art(`
  ....W....
  .W..W..W.
  ..W.Y.W..
  ...YYY...
  WWYYWYYWW
  ...YYY...
  ..W.Y.W..
  .W..W..W.
  ....W....
`);
const TICK = art(`
  ......G
  .....GG
  G...GG.
  GG.GG..
  .GGG...
  ..G....
`);

const SPARK = art(`
  ..W..
  .....
  W.W.W
  .....
  ..W..
`);

const MOTH = [
  art(`
    W.W
    .W.
  `),
  art(`
    ...
    WWW
  `),
];

const ENVELOPE = art(`
  EEEEEEE
  EE...EE
  E.E.E.E
  E..E..E
  EEEEEEE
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

// Kim's name in a 5 x 7 bitmap face, two canvas pixels a dot. Every letter
// sits one dot from the next, so the name reads as a word (a monospace font
// left wide gaps round the narrow letters).
const FACE = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["####", "#...", "#...", "###.", "#...", "#...", "####"],
  G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
  I: ["###", ".#.", ".#.", ".#.", ".#.", ".#.", "###"],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  ".": [".", ".", ".", ".", ".", ".", "#"],
  " ": ["..", "..", "..", "..", "..", "..", ".."],
};
/** One line of the face as rows of "#" and ".", a dot apart. */
function faceRows(text) {
  const glyphs = [...text.toUpperCase()].map((ch) => FACE[ch] ?? FACE[" "]);
  return Array.from({ length: 7 }, (_, r) => glyphs.map((g) => g[r]).join("."));
}

// ------------------------------------------------------------- helpers
const u = (v) => v * P; // canvas pixels to SVG units
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16;
const sprite = (rows, palette) => {
  const px = new Pixels(rows[0].length, rows.length);
  px.sprite(0, 0, rows, palette);
  return px;
};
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
/** A smooth curve through the waypoints (Catmull-Rom), `per` points a stretch. */
function glide(way, per = 8) {
  const out = [];
  for (let i = 0; i < way.length - 1; i++) {
    const [a, b, c, d] = [way[i - 1] ?? way[i], way[i], way[i + 1], way[i + 2] ?? way[i + 1]];
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const cr = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
      out.push([cr(a[0], b[0], c[0], d[0]), cr(a[1], b[1], c[1], d[1])]);
    }
  }
  out.push(way.at(-1));
  return out;
}
/**
 * Keyframes [time, x, y] along a dense curve from t0 to t1. `progress` maps
 * the share of the way flown (0..1) to the share of the time taken, so the
 * speed changes only as smoothly as that easing does: no stops between
 * waypoints.
 */
function flight(curve, t0, t1, progress) {
  const len = [0];
  for (let i = 1; i < curve.length; i++) len.push(len[i - 1] + Math.hypot(curve[i][0] - curve[i - 1][0], curve[i][1] - curve[i - 1][1]));
  return curve.map(([x, y], i) => [t0 + progress(len[i] / len.at(-1)) * (t1 - t0), u(x), u(y)]);
}
const easeOutTime = (f) => 1 - Math.pow(1 - f, 1 / 1.6); // fast in, gentle arrival
const easeInOutTime = (f) => Math.acos(1 - 2 * f) / Math.PI; // gentle start and arrival

/** Windows of [a, b) every `step` seconds from t0 to t1, `on` seconds long. */
function every(t0, t1, step, on, phase = 0) {
  const out = [];
  for (let t = t0 + phase; t + 0.01 < t1; t += step) out.push([n2(t), n2(Math.min(t + on, t1))]);
  return out;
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

  // stars, kept off the name, the shop and the lamp
  if (night) {
    const r = rng(7);
    for (let i = 0; i < 300; i++) {
      const x = Math.floor(r() * W);
      const y = Math.floor(r() * 84);
      const inText = x > 8 && x < 140 && y > 4 && y < 58;
      const onShop = x > SIGN.x0 - 3 && x < SHOP.x1 + 3 && y > SIGN.y0 - 3;
      const nearMoon = (x - 236) ** 2 + (y - 13) ** 2 < 15 ** 2;
      if (nearMoon || onShop || (x > 78 && x < 112 && y > 44) || (inText && r() < 0.85)) continue;
      const b = r();
      px.set(x, y, T.stars[inText ? 0 : b < 0.55 ? 0 : b < 0.85 ? 1 : 2]);
    }
    px.sprite(226, 3, MOON, { M: T.orb.c, S: T.orb.shade, H: T.orb.hi, D: T.orb.limb });
  } else {
    px.disc(236, 12, 9.6, T.orb.c);
    px.disc(236, 12, 7.2, T.orb.hi);
  }

  // ---- the shop: bricks between stone pilasters, a cornice, a sign on posts
  const { x0, x1, top, mid } = SHOP;
  px.rect(SIGN.x0 + 8, SIGN.y1, 1, top - SIGN.y1, T.postD);
  px.rect(SIGN.x1 - 9, SIGN.y1, 1, top - SIGN.y1, T.postD);
  px.rect(SIGN.x0, SIGN.y0, SIGN.x1 - SIGN.x0, SIGN.y1 - SIGN.y0, T.sign.f);
  px.rect(SIGN.x0 + 1, SIGN.y0 + 1, SIGN.x1 - SIGN.x0 - 2, SIGN.y1 - SIGN.y0 - 2, T.sign.b);
  px.rect(x0, top, x1 - x0, FLOOR - top, T.brick.b);
  for (let y = top + 1; y < FLOOR; y += 3) {
    px.rect(x0, y, x1 - x0, 1, T.brick.m);
    const off = ((y - top - 1) / 3) % 2 ? 0 : 3;
    for (let x = x0 + off; x < x1; x += 6) px.rect(x, y + 1, 1, 2, T.brick.m);
  }
  const rb = rng(11);
  for (let i = 0; i < 40; i++) {
    const bx = x0 + 1 + Math.floor(rb() * (x1 - x0 - 6));
    const by = top + 2 + 3 * Math.floor(rb() * ((FLOOR - top - 3) / 3));
    px.rect(bx, by, 4, 1, T.brick.h);
  }
  px.rect(x0 - 2, top - 3, x1 - x0 + 4, 3, T.trim.b);
  px.rect(x0 - 2, top - 3, x1 - x0 + 4, 1, T.trim.h);
  px.rect(x0, top, 3, FLOOR - top, T.trim.d);
  px.rect(x1 - 3, top, 3, FLOOR - top, T.trim.d);
  px.rect(x0, mid, x1 - x0, 2, T.trim.b);
  px.rect(x0, mid, x1 - x0, 1, T.trim.h);

  // ---- upstairs: Kim's desk, a shelf with the trophy, a wall of books
  for (const wx of UPSTAIRS) {
    px.rect(wx - 1, 43, 20, 16, T.frame);
    px.rect(wx, 44, 18, 14, T.room);
    px.rect(wx - 2, 58, 22, 1, T.trim.b);
    if (night) {
      // lamplight from the left, dithered
      for (let y = 44; y < 58; y++)
        for (let x = wx; x < wx + 18; x++) if (dith(x, y) < 0.55 - (x - wx) / 30 - (y - 44) / 40) px.set(x, y, T.lit);
    }
  }
  {
    const wx = UPSTAIRS[0];
    px.rect(wx + 2, 54, 14, 1, T.wood.top);
    px.rect(wx + 3, 55, 1, 3, T.wood.leg);
    px.rect(wx + 14, 55, 1, 3, T.wood.leg);
    px.rect(wx + 5, 47, 9, 6, T.laptop.b);
    px.rect(wx + 6, 48, 7, 4, T.screen);
    px.rect(wx + 9, 53, 1, 1, T.laptop.b);
    px.rect(wx + 2, 50, 2, 1, T.warm);
    px.rect(wx + 2, 51, 1, 3, T.toolDim);
  }
  {
    const wx = UPSTAIRS[1];
    px.rect(wx + 1, 52, 16, 1, T.wood.top);
    px.rect(wx + 3, 46, 5, 3, T.trophy.Y);
    px.rect(wx + 4, 49, 3, 1, T.trophy.y);
    px.rect(wx + 5, 50, 1, 1, T.trophy.y);
    px.rect(wx + 4, 51, 3, 1, T.trophy.Y);
    px.set(wx + 2, 47, T.trophy.y);
    px.set(wx + 8, 47, T.trophy.y);
    px.rect(wx + 11, 49, 4, 3, T.plant.pot);
    px.rect(wx + 11, 46, 1, 3, T.plant.g);
    px.rect(wx + 13, 45, 1, 4, T.plant.d);
    px.rect(wx + 14, 46, 2, 1, T.plant.g);
    px.rect(wx + 10, 47, 2, 1, T.plant.g);
    px.rect(wx + 9, 44, 1, 14, T.frame);
  }
  {
    const wx = UPSTAIRS[2];
    for (const row of [46, 52]) {
      px.rect(wx + 1, row + 5, 16, 1, T.wood.top);
      for (let i = 0; i < 13; i++) {
        const c = T.books[(i * 3 + row) % T.books.length];
        const tall = (i * 7 + row) % 3;
        px.rect(wx + 2 + i, row + 1 + tall, 1, 4 - tall, c);
      }
    }
  }
  if (T.glare) {
    // daylight on the glass
    for (const wx of UPSTAIRS) for (let k = 0; k < 6; k++) px.set(wx + 11 + k, 44 + k, T.glare), px.set(wx + 12 + k, 44 + k, T.glare);
  }

  // ---- the garage, door rolled up, the workbench inside
  const g = GARAGE;
  px.rect(g.x0, g.y0, g.x1 - g.x0, FLOOR - g.y0, T.frame);
  for (let y = g.y0; y < g.open; y++) px.rect(g.x0 + 1, y, g.x1 - g.x0 - 2, 1, y % 2 ? T.door.a : T.door.b);
  px.rect(g.x0 + 2, g.open, g.x1 - g.x0 - 4, FLOOR - g.open, T.shop.wall);
  px.rect(g.x0 + 2, FLOOR - 4, g.x1 - g.x0 - 4, 4, T.shop.floor);
  // the pegboard and the tools on it
  px.rect(158, 69, 42, 9, T.shop.peg);
  for (let y = 70; y < 78; y += 2) for (let x = 159; x < 200; x += 3) px.set(x, y, T.shop.hole);
  for (let i = 0; i < 6; i++) px.set(162 + i, 70 + i, T.tool); // a wrench
  px.rect(161, 70, 2, 2, T.tool);
  px.rect(167, 75, 2, 2, T.tool);
  px.rect(172, 70, 1, 4, T.mail.b); // a screwdriver
  px.rect(172, 74, 1, 3, T.tool);
  px.rect(177, 70, 6, 2, T.tool); // a hammer
  px.rect(179, 72, 1, 5, T.wood.side);
  px.disc(190, 72, 2.2, T.tool); // a magnifier
  px.disc(190, 72, 1.1, T.shop.peg);
  px.rect(192, 74, 1, 1, T.tool);
  px.rect(193, 75, 1, 2, T.tool);
  // the bench
  px.rect(157, 84, 44, 1, T.wood.top);
  px.rect(157, 85, 44, 3, T.wood.side);
  px.rect(158, 88, 2, FLOOR - 88, T.wood.leg);
  px.rect(198, 88, 2, FLOOR - 88, T.wood.leg);
  // the laptop, the phone on its stand, a circuit board
  px.rect(161, 77, 11, 7, T.laptop.b);
  px.rect(162, 78, 9, 5, T.screen);
  px.rect(160, 83, 13, 1, T.tool);
  px.rect(176, 78, 3, 6, T.laptop.b);
  px.rect(177, 79, 1, 3, T.laptop.s);
  px.rect(180, 82, 4, 2, T.board);
  px.set(181, 82, T.warm);
  // the bug jar: glass sides and a lid
  px.rect(JAR.x, JAR.y, 6, 1, T.toolDim);
  px.rect(JAR.x, JAR.y + 1, 1, 6, T.glass);
  px.rect(JAR.x + 5, JAR.y + 1, 1, 6, T.glass);
  px.rect(JAR.x + 1, JAR.y + 6, 4, 1, T.glass);
  // the hanging lamp
  px.rect(179, g.open, 1, 2, T.frame);
  px.rect(177, g.open + 2, 5, 1, T.mail.b);
  px.rect(178, g.open + 3, 3, 1, T.bulb);

  // the OPEN window
  px.rect(OPEN.x0 - 1, OPEN.y0 - 1, OPEN.x1 - OPEN.x0 + 2, OPEN.y1 - OPEN.y0 + 2, T.frame);
  px.rect(OPEN.x0, OPEN.y0, OPEN.x1 - OPEN.x0, OPEN.y1 - OPEN.y0, night ? T.open.b : T.room);
  px.rect(OPEN.x0 - 2, OPEN.y1 + 1, OPEN.x1 - OPEN.x0 + 4, 1, T.trim.b);
  if (!night) {
    // a hanging board by day
    px.rect(OPEN.x0 + 7, OPEN.y0, 1, 3, T.frame);
    px.rect(OPEN.x0 + 10, OPEN.y0, 1, 3, T.frame);
    px.rect(OPEN.x0 + 2, OPEN.y0 + 3, 14, 8, T.open.b);
  }

  // ---- the street: pavement, kerb, road
  px.rect(0, FLOOR, W, 5, T.walk.b);
  px.rect(0, FLOOR, W, 1, T.walk.top);
  for (let x = 10; x < W; x += 16) px.rect(x, FLOOR + 1, 1, 4, T.walk.seam);
  px.rect(0, FLOOR + 5, W, 1, T.curb);
  px.rect(0, FLOOR + 6, W, H - FLOOR - 6, T.road);
  // lane marks, with a gap where the address is painted on the road
  for (let x = 4; x < W; x += 18) if (x + 9 < 86 || x > 160) px.rect(x, FLOOR + 10, 9, 1, T.lane);

  // ---- the street lamp
  const l = LAMP;
  px.rect(l.x, l.y, 2, FLOOR - l.y, T.post);
  px.rect(l.x + 1, l.y, 1, FLOOR - l.y, T.postD);
  px.rect(l.x - 2, FLOOR - 3, 6, 3, T.post);
  px.rect(l.x, l.y - 1, 10, 1, T.post);
  px.rect(l.head, l.y, 8, 3, T.postD);
  px.rect(l.head + 1, l.y + 3, 6, 1, T.bulb);

  // ---- the A-frame board on the pavement: legs first, then the face
  const s = BOARD;
  const inset = (y) => Math.round(((s.y1 - y) / (s.y1 - s.y0)) * 1.5); // the taper
  // the back legs, behind, then the front legs splayed out to the kerb
  for (let y = s.y1; y < FLOOR; y++) {
    const o = Math.floor((y - s.y1) / 3);
    px.rect(s.x0 + 5 + o, y, 2, 1, T.wood.leg);
    px.rect(s.x1 - 7 - o, y, 2, 1, T.wood.leg);
  }
  for (let y = s.y1; y < FLOOR; y++) {
    const o = Math.floor((y - s.y1) / 3);
    px.rect(s.x0 + 1 - o, y, 2, 1, T.wood.side);
    px.rect(s.x1 - 3 + o, y, 2, 1, T.wood.side);
  }
  // the header, with its handle cut through
  px.rect(s.x0 + 4, s.y0 - 4, s.x1 - s.x0 - 8, 4, T.wood.side);
  px.rect(s.x0 + 4, s.y0 - 4, s.x1 - s.x0 - 8, 1, T.wood.top);
  px.rect((s.x0 + s.x1) / 2 - 5, s.y0 - 3, 10, 2, T.frame);
  // the frame, a pixel narrower each side at the top, and the chalk face
  for (let y = s.y0; y < s.y1; y++) {
    const i = inset(y);
    px.rect(s.x0 + i, y, s.x1 - s.x0 - 2 * i, 1, y === s.y0 ? T.wood.top : T.wood.side);
    if (y > s.y0 + 1 && y < s.y1 - 2) px.rect(s.x0 + i + 2, y, s.x1 - s.x0 - 2 * i - 4, 1, T.chalk.b);
  }
  // old chalk, wiped but not gone
  const rc = rng(5);
  for (let i = 0; i < 22; i++) px.set(s.x0 + 4 + Math.floor(rc() * (s.x1 - s.x0 - 8)), s.y0 + 3 + Math.floor(rc() * (s.y1 - s.y0 - 6)), T.chalk.dust);

  // ---- the mailbox (its flag moves, so it is drawn later)
  const b = BOX;
  px.rect(b.post, b.y1, 2, FLOOR - b.y1, T.post);
  px.rect(b.x0 + 1, b.y0, b.x1 - b.x0 - 2, 1, T.mail.b);
  px.rect(b.x0, b.y0 + 1, b.x1 - b.x0, b.y1 - b.y0 - 1, T.mail.b);
  px.rect(b.x1 - 1, b.y0 + 1, 1, b.y1 - b.y0 - 1, T.mail.s);
  px.rect(b.x0, b.y1 - 1, b.x1 - b.x0, 1, T.mail.d);
  px.rect(b.x0 + 2, b.y0 + 2, b.x1 - b.x0 - 5, 1, T.mail.slot);
  px.rect(b.x0 + 1, b.y0 + 1, 3, 1, T.mail.s);
  return px;
}

// ------------------------------------------------------------- the action
/** Night light: the lamp's cone, the garage lamp on the bench, the spill on
 * the pavement. Stepped shapes at low opacity, so they light without dots. */
function lights(T, night) {
  if (!night) return "";
  const cone = new Pixels(W, H);
  for (let y = LAMP.y + 4; y < FLOOR; y++) {
    const hw = Math.round(3 + (y - LAMP.y - 4) * 0.4);
    cone.rect(LAMP.bulb - hw, y, hw * 2 + 1, 1, T.cone);
  }
  const shop = new Pixels(W, H);
  for (let y = GARAGE.open + 4; y < 84; y++) {
    const hw = Math.round(2 + (y - GARAGE.open - 4) * 0.9);
    shop.rect(179 - hw, y, hw * 2 + 1, 1, T.warm2);
  }
  const spill = new Pixels(W, H);
  for (let y = FLOOR; y < FLOOR + 5; y++) spill.rect(GARAGE.x0 - 2 - (y - FLOOR) * 2, y, GARAGE.x1 - GARAGE.x0 + 4 + (y - FLOOR) * 4, 1, T.warm2);
  return (
    `<g shape-rendering="crispEdges">` +
    `<g opacity=".12">${cone.toSVG(P)}</g>` +
    `<g opacity=".14">${shop.toSVG(P)}</g>` +
    `<g opacity=".2">${spill.toSVG(P)}</g>` +
    `</g>`
  );
}

function signText(T, css, night) {
  const text = "KIM'S WORKSHOP";
  const size = 28;
  const cw = size * 0.6364;
  const x0 = n2(u(SIGN.x0) + (u(SIGN.x1 - SIGN.x0) - cw * text.length) / 2);
  const y = u(SIGN.y0) + 30;
  const letters = (fill) =>
    [...text]
      .map((ch, i) => {
        if (ch === " ") return "";
        const x = n2(x0 + i * cw);
        const t = `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}">${esc(ch)}</text>`;
        // the second O misbehaves now and then
        return night && i === 12 ? `<g class="flick">${t}</g>` : t;
      })
      .join("");
  if (!night) return `<g class="m">${letters(T.sign.t)}</g>`;
  css.push(stepKeyframes("flick", LOOP, [[8.0, 8.15], [8.3, 8.4], [19.2, 19.3]], "opacity", 0.15, 1));
  css.push(`.flick{${anim("flick", LOOP, { timing: "step-end" })}}`);
  return (
    `<g class="m" filter="url(#neon)" opacity=".85">${letters(T.sign.glow)}</g>` +
    `<g class="m">${letters(T.sign.t)}</g>`
  );
}

function openSign(T, css, night) {
  const size = 16;
  const x = n2(u(OPEN.x0) + (u(OPEN.x1 - OPEN.x0) - 4 * size * 0.6364) / 2);
  const y = u(OPEN.y0) + (night ? 38 : 34);
  const t = (fill) => `<text class="m" x="${x}" y="${y}" font-size="${size}" fill="${fill}">OPEN</text>`;
  if (!night) return t(T.open.t);
  css.push(`@keyframes hum{0%,100%{opacity:1}50%{opacity:.82}}`);
  return `<g style="${anim("hum", 3.2, { timing: "ease-in-out" })}"><g filter="url(#neon)" opacity=".9">${t(T.open.glow)}</g>${t(T.open.t)}</g>`;
}

function mailFlag(T, css) {
  const up = new Pixels(6, 8);
  up.rect(0, 0, 1, 8, T.post);
  up.rect(1, 0, 3, 3, T.mail.flag);
  const down = new Pixels(6, 8);
  down.rect(0, 5, 5, 1, T.post);
  down.rect(3, 6, 3, 2, T.mail.flag);
  return (
    during(css, "flag-up", [AT.flag], up.toSVG(P, { x: u(BOX.x1), y: u(BOX.y0 - 3) }), { still: true }) +
    during(css, "flag-down", [[0, AT.flag[0]], [AT.flag[1], LOOP]], down.toSVG(P, { x: u(BOX.x1), y: u(BOX.y0 - 3) }))
  );
}

function plane(T, css) {
  const art = sprite(PLANE, T.plane).toSVG(P);
  // One glide with no stops, the speed easing off only at the mailbox
  const way = [[-16, 60], [34, 57], [86, 66], [118, 76], [BOX.x0 + 1, BOX.y0 + 1]];
  const path = [[0, u(way[0][0]), u(way[0][1])], ...flight(glide(way), AT.plane[0], AT.plane[1], easeOutTime), [LOOP, u(BOX.x0 + 1), u(BOX.y0 + 1)]];
  return during(css, "plane-on", [AT.plane], moving(css, "plane-go", path, art));
}

/** The monitor upstairs types while there is work on. */
function typing(T, css) {
  const wx = UPSTAIRS[0];
  const rows = [
    [wx + 6, 48, 4],
    [wx + 7, 49, 5],
    [wx + 7, 50, 3],
    [wx + 6, 51, 6],
  ];
  let out = "";
  rows.forEach(([x, y, w], i) => {
    const on = every(AT.typing[0], AT.typing[1], 2.4, 2.4 - i * 0.45, i * 0.45);
    out += during(css, `code${i}`, on, `<rect x="${u(x)}" y="${u(y)}" width="${u(w)}" height="${P}" fill="${T.code[i % 3]}"/>`, { still: true });
  });
  return out;
}

function sparks(T, css) {
  const s = sprite(SPARK, { W: T.spark });
  return (
    during(css, "spark-a", every(AT.sparks[0], AT.sparks[1], 0.6, 0.15), s.toSVG(P, { x: u(179), y: u(78) })) +
    during(css, "spark-b", every(AT.sparks[0], AT.sparks[1], 0.6, 0.15, 0.3), s.toSVG(P / 2, { x: u(182), y: u(79) }))
  );
}

function bug(T, css) {
  const pal = { R: T.bug.R, D: T.bug.D, w: T.bug.w };
  const frames = BUG.map((rows, i) => `<g class="bf${i}">${sprite(rows, pal).toSVG(P)}</g>`).join("");
  css.push(stepKeyframes("bf0", 0.2, [[0, 0.1]]), stepKeyframes("bf1", 0.2, [[0.1, 0.2]]));
  css.push(`.bf0{${anim("bf0", 0.2, { timing: "step-end" })}}.bf1{opacity:0;${anim("bf1", 0.2, { timing: "step-end" })}}`);
  // in the jar, waiting (half size, it is far away on the bench)
  const jarBug = sprite(BUG[1], pal).toSVG(P / 2, { x: u(JAR.x + 1) + 1, y: u(JAR.y + 2) });
  const inJar = during(css, "bug-jar", [[0, AT.bugOut], [AT.back, LOOP]], jarBug, { still: true });
  // out of the jar and the garage, round the lamp and a quarter more, then
  // down to hang in front of Kuro: one smooth flight timed by distance, so
  // it never stalls at a turn, then a small buzzing hover until the paw lands
  const c = [LAMP.bulb - 4, LAMP.y + 2];
  const H = HOVER;
  const lap = [];
  for (let k = 0; k <= 15; k++) {
    const a = (k / 12) * Math.PI * 2; // twelve points a lap, anticlockwise on screen
    lap.push([c[0] + 9 * Math.cos(a), c[1] - 7 * Math.sin(a)]);
  }
  const way = [[JAR.x, JAR.y], [168, 66], [138, 56], ...lap, [H.x - 2, H.y - 6], [H.x, H.y - 1]];
  const settle = AT.hover + 0.2;
  const path = [[0, u(JAR.x), u(JAR.y)], ...flight(glide(way, 6), AT.bugOut, settle, easeInOutTime)];
  for (let k = 1; k <= 14; k++) {
    const f = k / 14; // the buzz: a small wobble that drifts onto the spot
    path.push([settle + f * (AT.hit - settle), u(H.x + Math.sin(f * Math.PI * 4) * 1.2), u(H.y - 1 + f + Math.sin(f * Math.PI * 6) * 0.8)]);
  }
  path.push([LOOP, u(H.x), u(H.y)]);
  const flying = during(css, "bug-fly", [[AT.bugOut, AT.hit]], moving(css, "bug-go", path, frames));
  // the hit, where paw meets bug
  const hit = during(css, "hit", [[AT.hit, AT.hit + 0.26]], sprite(HIT, { W: "#ffffff", Y: T.spark }).toSVG(P, { x: u(H.x + 3), y: u(H.y - 1) }));
  // knocked out of the air: on its back, down to the pavement, then gone
  const down = sprite(BUG_DOWN, pal).toSVG(P);
  const fall = [
    [0, u(H.x - 2), u(H.y + 1)],
    [AT.hit, u(H.x - 2), u(H.y + 1), "ease-in"],
    [AT.landed, u(H.x - 5), u(FLOOR - 5)],
    [LOOP, u(H.x - 5), u(FLOOR - 5)],
  ];
  const fallen = during(css, "bug-down", [[AT.hit, AT.back]], moving(css, "bug-fall", fall, down));
  // the verdict, over the spot
  const tick = sprite(TICK, { G: T.fix }).toSVG(P, { x: u(101), y: u(57) });
  const fixed = during(
    css,
    "fixed",
    [AT.fixed],
    tick + `<text class="m" x="${u(110)}" y="${u(62) + 2}" font-size="13" letter-spacing="1" fill="${T.accent}">BUG FIXED</text>`,
  );
  return inJar + flying + hit + fallen + fixed;
}

function moths(T, css) {
  if (!T.moth) return "";
  const frames = MOTH.map((rows, i) => `<g class="mf${i}">${sprite(rows, { W: T.moth }).toSVG(2)}</g>`).join("");
  css.push(stepKeyframes("mf0", 0.24, [[0, 0.12]]), stepKeyframes("mf1", 0.24, [[0.12, 0.24]]));
  css.push(`.mf0{${anim("mf0", 0.24, { timing: "step-end" })}}.mf1{opacity:0;${anim("mf1", 0.24, { timing: "step-end" })}}`);
  css.push(`@keyframes orbit{to{transform:rotate(360deg)}}@keyframes orbit2{to{transform:rotate(-360deg)}}`);
  const cx = u(LAMP.bulb) + 2;
  const cy = u(LAMP.y + 5);
  return (
    `<g transform="translate(${cx} ${cy})"><g style="${anim("orbit", 2.9)}"><g transform="translate(26 0)">${frames}</g></g></g>` +
    `<g transform="translate(${cx} ${cy + 6})"><g style="${anim("orbit2", 4.1, { delay: -1.3 })}"><g transform="translate(0 38)">${frames}</g></g></g>`
  );
}

/** What Kim is open to, in chalk, with a live dot and an arrow to the mailbox. */
function chalkboard(T, css) {
  const cx = u((BOARD.x0 + BOARD.x1) / 2);
  const y0 = u(BOARD.y0);
  const line = (y, size, fill, text, extra = "") =>
    `<text class="m" x="${cx}" y="${y}" font-size="${size}" text-anchor="middle" letter-spacing="1" fill="${fill}"${extra}>${esc(text)}</text>`;
  // the arrow, drawn in chalk: a shaft and a head pointing at the mailbox
  const ay = y0 + 79;
  const arrow =
    `<path d="M${cx - 34} ${ay}h62M${cx + 20} ${ay - 7}l8 7-8 7" fill="none" stroke="${T.chalk.t}" stroke-opacity=".8" ` +
    `stroke-width="3" stroke-linecap="square" stroke-linejoin="miter"/>`;
  return (
    `<circle cx="${cx - 33}" cy="${y0 + 18}" r="3.5" fill="${T.live}" style="${anim("pulse", 1.8, { timing: "ease-in-out" })}"/>` +
    line(y0 + 22, 12, T.chalk.hi, "OPEN TO", ` dx="7"`) +
    line(y0 + 44, 15, T.chalk.t, "FREELANCE") +
    line(y0 + 64, 15, T.chalk.t, "& INTERNSHIPS") +
    arrow
  );
}

function emailLine(T) {
  const x = u(98);
  const y = u(FLOOR + 11) + 2;
  return (
    sprite(ENVELOPE, { E: T.email }).toSVG(2, { x: x - 22, y: y - 10 }) +
    `<text class="m" x="${x}" y="${y}" font-size="13" letter-spacing=".5" fill="${T.email}">${esc(contact.email)}</text>`
  );
}

function sparkle(T, css) {
  const r = rng(3);
  css.push(`@keyframes tw{0%,100%{opacity:1}50%{opacity:.15}}`);
  let out = "";
  for (let i = 0; i < 36; i++) {
    const x = Math.floor(r() * W);
    const y = 2 + Math.floor(r() * 56);
    const skip =
      (x - 236) ** 2 + (y - 13) ** 2 < 17 ** 2 ||
      (x < 142 && y > 4 && y < 60) ||
      (x > SIGN.x0 - 4 && x < SHOP.x1 + 4 && y > SIGN.y0 - 4) ||
      (x > 76 && x < 114 && y > 40);
    if (skip) continue;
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
  // daytime: clouds drift above the roof, birds pass
  let out = "";
  css.push(`@keyframes drift{0%,100%{transform:translateX(0)}50%{transform:translateX(-46px)}}`);
  const clouds = [[0, 150, 2, 24, 0], [1, 198, 8, 30, -9]];
  for (const [k, x, y, dur, delay] of clouds) {
    out += `<g style="${anim("drift", dur, { delay, timing: "ease-in-out" })}">${sprite(CLOUDS[k], { W: "#ffffff", S: "#d7e8f7" }).toSVG(P, { x: u(x), y: u(y) })}</g>`;
  }
  const bird = BIRD.map((b, i) => `<g class="b${i}">${sprite(b, { B: "#2b2f45" }).toSVG(2)}</g>`).join("");
  css.push(stepKeyframes("flap0", 0.5, [[0, 0.25]]), stepKeyframes("flap1", 0.5, [[0.25, 0.5]]));
  css.push(`.b0{${anim("flap0", 0.5, { timing: "step-end" })}}.b1{opacity:0;${anim("flap1", 0.5, { timing: "step-end" })}}`);
  css.push(`@keyframes fly{from{transform:translate(560px,0)}to{transform:translate(1040px,-30px)}}`);
  // (in the still picture they rest in the open sky right of the name)
  for (const [y, dur, delay, still] of [[48, 19, 0, 600], [66, 23, -9, 660], [30, 29, -16, 560]]) {
    out += `<g style="transform:translate(${still}px,0);${anim("fly", dur, { delay })}"><g transform="translate(0 ${y})">${bird}</g></g>`;
  }
  return out;
}

// ------------------------------------------------------------- type
function typeRoles(T, x, y, size) {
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
  // the name: a shadow one pixel down and right, then the ink
  const face = new Pixels(W, H);
  const lines = [
    [person.name[0], 9],
    [person.name[1], 27],
  ];
  for (const [tone, d] of [[T.shadow, 1], [T.ink, 0]])
    for (const [text, y0] of lines)
      faceRows(text).forEach((row, r) =>
        [...row].forEach((ch, c) => {
          if (ch === "#") face.rect(x / P + c * 2 + d, y0 + r * 2 + d, 2, 2, tone);
        }),
      );
  const roles = typeRoles(T, x + 30, 212, 22);
  const body =
    `<g shape-rendering="crispEdges">${face.toSVG(P)}</g>` +
    `<g class="m">` +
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
  const kuro = kuroActor({
    prefix: "k",
    period: LOOP,
    start: u(KURO.x),
    y: u(KURO.y),
    size: 128,
    rest: { act: "idle", x: u(KURO.x) },
    script: [
      { act: "sleep", until: 2.0 },
      { act: "alert", until: 3.0 },
      { act: "idle", until: 5.8 },
      { act: "scratch", until: 7.0 },
      { act: "idle", until: 10.2 },
      { act: "alert", until: AT.swat[0] },
      { act: "swatW", until: AT.swat[1] },
      { act: "idle", until: 18.0 },
      { act: "scratch", until: 19.2 },
      { act: "idle", until: 21.0 },
      { act: "tired", until: 21.8 },
      { act: "sleep", until: LOOP },
    ],
  });
  css.push(kuro.css);
  const text = textBlock(T, css);
  css.push(`@keyframes glow{0%,100%{opacity:${T.orb.glowOp}}50%{opacity:${n2(T.orb.glowOp * 0.7)}}}`);

  const defs =
    `<radialGradient id="orb-glow"><stop offset="0" stop-color="${T.orb.glow}"/><stop offset=".35" stop-color="${T.orb.glow}" stop-opacity=".35"/><stop offset="1" stop-color="${T.orb.glow}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="lamp-glow"><stop offset="0" stop-color="${T.warm}" stop-opacity=".5"/><stop offset="1" stop-color="${T.warm}" stop-opacity="0"/></radialGradient>` +
    `<filter id="neon" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="3.5"/></filter>` +
    kuroSymbols("k", { rim: T.rim, cells: ["3,3", "7,3", "3,2", "5,0", "6,0", "7,0", "2,0", "2,1", "4,0", "4,1"] }) +
    text.defs;

  const lampGlow = night
    ? `<circle cx="${u(LAMP.bulb) + 2}" cy="${u(LAMP.y + 4)}" r="70" fill="url(#lamp-glow)"/>` +
      `<circle cx="${u(179) + 2}" cy="${u(GARAGE.open + 4)}" r="64" fill="url(#lamp-glow)" opacity=".6"/>`
    : "";

  const body =
    `<g shape-rendering="crispEdges">${back.toSVG(P)}</g>` +
    `<circle cx="${u(236) + 2}" cy="${u(13) + 2}" r="${night ? 92 : 120}" fill="url(#orb-glow)" style="${anim("glow", 7, { timing: "ease-in-out" })}"/>` +
    lampGlow +
    lights(T, night) +
    skyLife(T, css, night) +
    signText(T, css, night) +
    openSign(T, css, night) +
    `<g shape-rendering="crispEdges">` +
    typing(T, css) +
    sparks(T, css) +
    mailFlag(T, css) +
    emailLine(T) +
    `</g>` +
    chalkboard(T, css) +
    text.body +
    kuro.body +
    `<g shape-rendering="crispEdges">` +
    plane(T, css) +
    bug(T, css) +
    moths(T, css) +
    `</g>`;

  const scene = night
    ? "Pixel art at night under the moon and stars"
    : "Pixel art on a sunny afternoon";
  return svgDoc({
    width: W * P,
    height: H * P,
    title: "Adrian Kim P. De Guzman",
    desc:
      `${scene}: Kim's workshop, a brick building on a quiet street with a sign on the roof that reads KIM'S WORKSHOP, ` +
      `a garage with a workbench, tools and a laptop, an OPEN sign in the window, an A-frame board on the pavement that reads ` +
      `OPEN TO FREELANCE & INTERNSHIPS with an arrow to the mailbox at the kerb, beside the address ${contact.email}. ` +
      `A paper plane, your idea, glides into the mailbox and the flag goes up. The monitor upstairs starts typing and sparks fly at the ` +
      `bench. A bug escapes from a jar, circles the street lamp and hangs in front of Kuro the black cat, who winds up and ` +
      `swats it out of the air: it lands on its back, and the verdict reads BUG FIXED. ` +
      `Text: Adrian Kim P. De Guzman, full-stack developer, mobile developer, QA tester. ${person.status.toLowerCase()}.`,
    css: fontCSS(["mono"]) + css.join("") + reducedMotion,
    defs,
    body,
  });
}
