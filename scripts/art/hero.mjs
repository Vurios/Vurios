// The hero: Mayon Volcano over the rice fields of Albay. Night for the dark
// theme (moon, stars, a glowing crater), day for the light theme (sun,
// clouds, birds). Kuro walks in, keeps watch, naps, and runs off after
// whatever crosses the sky.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, rng, n2 } from "../lib/svg.mjs";
import { anim, timedKeyframes, stepKeyframes, reducedMotion, smilBegin } from "../lib/anim.mjs";
import { kuroSymbols, kuroActor } from "../lib/kuro.mjs";
import { person } from "../lib/content.mjs";

const W = 250; // canvas pixels across
const H = 105; // and down
const P = 4; // SVG units per pixel: the picture is 1000 x 420
const LOOP = 30; // Kuro's routine, seconds

const THEMES = {
  night: {
    sky: [
      [0, "#050817"], [12, "#080c20"], [22, "#0b1129"], [32, "#0f1633"], [41, "#141b3f"], [50, "#1a214b"],
      [58, "#222758"], [65, "#2d2c62"], [71, "#3b3069"], [76, "#4d346e"], [80, "#623870"], [84, "#7a3e6d"], [88, "#934766"],
    ],
    dither: [71, 76, 80, 84, 88],
    stars: ["#3a4278", "#6b75b8", "#aab3f0", "#e6e9ff"],
    orb: { c: "#efe6c8", shade: "#d6c9a2", hi: "#fffaf0", limb: "#c9bb93", glow: "#f5ecd2", glowOp: 0.28 },
    mayon: { shade: "#10153a", lit: "#1e2656", ridge: "#323d7c", edge: "#171d47", gullyLit: "#161d4a", gullyShade: "#0b0f2c",
      hazeLit: ["#252a5e", "#2c2c62"], hazeShade: ["#17193f", "#1d1b45"] },
    plume: ["#2b3266", "#3a427a"],
    hills: "#0a0d27", hillsTop: "#161c47", palm: "#070a1f", trunk: "#070a1f",
    water: "#0e1538", dike: "#080b22", glint: "#f5ecd2",
    ground: "#05081a", groundTop: "#0c1231", grass: "#131a40", patch: "#141b45",
    hut: { R: "#0d1230", r: "#111739", h: "#1d2552", W: "#0b0f2a", w: "#0e1331", O: "#ffcf6b", D: "#070a1c", F: "#090d24", S: "#080b20", L: "#0b0f28" },
    scope: { T: "#3b4a8f", t: "#6d7fd6", L: "#2a3470", E: "#c7d0ff" },
    ink: "#f6eedb", shadow: "#232a63", accent: "#ffc861", role: "#c9cff7", mute: "#9aa2cf", live: "#5ef2a6", pill: "#0b1029", line: "#2a3168",
    rim: "#3e4a96",
  },
  day: {
    sky: [
      [0, "#2f7fd0"], [11, "#3a8ad6"], [21, "#4796dc"], [30, "#56a2e1"], [39, "#67aee6"], [47, "#79b9ea"],
      [55, "#8cc4ee"], [62, "#a0cff1"], [69, "#b4d9f3"], [75, "#c8e2f3"], [80, "#dbeaf1"], [84, "#ebefe9"], [88, "#f6efdc"],
    ],
    dither: [69, 75, 80, 84, 88],
    stars: [],
    orb: { c: "#ffe27a", shade: "#ffd04f", hi: "#fff6cf", glow: "#fff3c4", glowOp: 0.55 },
    mayon: { shade: "#6c7d9f", lit: "#8b9cbc", ridge: "#b2c0d8", edge: "#7a8aab", gullyLit: "#7a8bad", gullyShade: "#5e6f92",
      hazeLit: ["#a2b3cc", "#b7c5d9"], hazeShade: ["#8a9bb9", "#a1b1ca"] },
    plume: ["#f3f6fb", "#ffffff"],
    hills: "#3f7f4a", hillsTop: "#5c9f5a", palm: "#2f6b3c", trunk: "#6b5137",
    water: "#9fd4ee", dike: "#4f8f45", glint: "#eefaff",
    ground: "#4a873b", groundTop: "#5f9f4b", grass: "#78b85c", patch: "#5f9f4b",
    hut: { R: "#8a5b2e", r: "#a06c38", h: "#b98445", W: "#c69356", w: "#b07c45", O: "#4a3420", D: "#5d4026", F: "#6b4a2a", S: "#5d4026", L: "#7a5532" },
    scope: { T: "#2f3a6e", t: "#5a68b0", L: "#3a3f5a", E: "#c9d3ff" },
    ink: "#141a3a", shadow: "#a8d2f2", accent: "#b8460f", role: "#26305e", mute: "#3f4a78", live: "#1f9d5c", pill: "#f4f8fd", line: "#b9d3ea",
    rim: null,
  },
};

// ---------------------------------------------------------------- shapes
const MAYON = { cx: 165, base: 93, h: 65, r: 88, p: 1.85 };

function mayonTop(x) {
  const d = Math.abs(x - MAYON.cx);
  if (d > MAYON.r) return null;
  if (d === 0) return MAYON.base - MAYON.h + 1; // the crater
  const e = Math.max(0, d - 2);
  return Math.round(MAYON.base - MAYON.h * Math.pow(1 - e / (MAYON.r - 2), MAYON.p));
}

const hillTop = (x) => Math.round(87 + 2.4 * Math.sin(x / 19 + 0.5) + 1.4 * Math.sin(x / 7.3 + 2));

const PALM = art(`
  .....LLL.........
  ..LLLLLLLLL......
  .LLL..L.LLLLLL...
  LL...LL.T..LLLL..
  L...L...T....LLL.
  ...L....T......LL
  ........T........
  ........T........
  .......T.........
  .......T.........
  .......T.........
  ......TT.........
  ......T..........
  ......T..........
  .....TT..........
  .....T...........
`);

const PALM_SMALL = art(`
  ...LLLL....
  .LLL.LLLL..
  LL..T...LL.
  L...T....L.
  ....T......
  ...T.......
  ...T.......
  ...T.......
  ..TT.......
  ..T........
`);

const HUT = art(`
  ..........hR..........
  .........hRRR.........
  ........hRrRRR........
  .......hRRRRrRR.......
  ......hRRrRRRRRR......
  .....hRRRRRRrRRRR.....
  ....hRRrRRRRRRRRrR....
  ...hRRRRRRrRRRRRRRR...
  ..hRRRrRRRRRRRRrRRRR..
  .hRRRRRRRRrRRRRRRRRRR.
  hRRrRRRRRRRRRRRrRRRRRR
  ..WwWwWwWwWwWwWwWwWw..
  ..WwOOOwWwWwWwWDDDWw..
  ..WwOOOwWwWwWwWDDDWw..
  ..WwOOOwWwWwWwWDDDWw..
  ..WwWwWwWwWwWwWDDDWw..
  ..WwWwWwWwWwWwWDDDWw..
  .FFFFFFFFFFFFFFFFFFFF.
  ..S.......S.....L.S...
  ..S.......S.....LLS...
  ..S.......S......LS...
  ..S.......S......LSL..
`);

const SCOPE = art(`
  ..........tE
  ........tTTt
  ......tTTT..
  ....tTTT....
  ...TTTT.....
  ....L.......
  ....L.......
  ...L.L......
  ..L...L.....
  .L.....L....
  L.......L...
`);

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

// ---------------------------------------------------------------- scene
function paintScene(T) {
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

  // static stars: dimmer where the name sits so the type stays clean
  if (T.stars.length) {
    const r = rng(7);
    for (let i = 0; i < 260; i++) {
      const x = Math.floor(r() * W);
      const y = Math.floor(r() * 70);
      const inText = x < 138 && y > 10 && y < 78;
      const nearMoon = (x - 214) ** 2 + (y - 20) ** 2 < 15 ** 2;
      if (nearMoon || (inText && r() < 0.8)) continue;
      const b = r();
      px.set(x, y, T.stars[inText ? 0 : b < 0.55 ? 0 : b < 0.85 ? 1 : 2]);
    }
  }

  // the moon (or the sun)
  const { c, shade, hi, limb } = T.orb;
  if (T.stars.length) {
    px.sprite(204, 10, MOON, { M: c, S: shade, H: hi, D: limb });
  } else {
    px.disc(214, 20, 9.6, c);
    px.disc(214, 20, 7.2, hi);
  }

  // Mayon: lit from the upper right, the terminator leaning left as it falls
  const m = T.mayon;
  for (let x = MAYON.cx - MAYON.r; x <= MAYON.cx + MAYON.r; x++) {
    const top = mayonTop(x);
    if (top == null) continue;
    for (let y = top; y <= MAYON.base; y++) {
      const terminator = MAYON.cx + 1 - Math.round((y - 28) * 0.16 + 1.2 * Math.sin(y / 4.5));
      const lit = x >= terminator;
      let col = lit ? m.lit : m.shade;
      if (y >= 86) col = lit ? m.hazeLit[1] : m.hazeShade[1];
      else if (y >= 80) col = lit ? m.hazeLit[0] : m.hazeShade[0];
      if (y === top) col = lit ? m.ridge : m.edge;
      px.set(x, y, col);
    }
  }
  // gullies run from just under the summit down the flanks
  const gullies = [[-1.05, 33, 70], [-0.62, 31, 78], [-0.3, 32, 64], [0.12, 31, 74], [0.42, 33, 79], [0.78, 32, 70], [1.12, 34, 76]];
  for (const [a, y0, y1] of gullies) {
    for (let y = y0; y <= y1; y++) {
      const x = Math.round(MAYON.cx + a * (y - 29) + 0.8 * Math.sin(y / 3 + a * 5));
      const top = mayonTop(x);
      if (top == null || y <= top + 1) continue;
      const terminator = MAYON.cx + 1 - Math.round((y - 28) * 0.16 + 1.2 * Math.sin(y / 4.5));
      if (y < 80) px.set(x, y, x >= terminator ? m.gullyLit : m.gullyShade);
    }
  }

  // hills in front of the volcano's foot, palms along the ridge
  for (let x = 0; x < W; x++) {
    const top = hillTop(x);
    px.rect(x, top, 1, 94 - top, T.hills);
    if (T.stars.length === 0 || x > 110) px.set(x, top, T.hillsTop);
  }
  const palms = [[4, PALM], [44, PALM_SMALL], [58, PALM], [100, PALM_SMALL], [118, PALM_SMALL], [182, PALM], [244, PALM_SMALL]];
  for (const [x, sprite] of palms) {
    const base = hillTop(x + 6);
    px.sprite(x, base - sprite.length + 1, sprite, { L: T.palm, T: T.trunk });
  }

  // rice paddies, then the ground
  for (let y = 93; y < 99; y++) px.rect(0, y, W, 1, y === 95 || y === 98 ? T.dike : T.water);
  px.rect(0, 99, W, H - 99, T.ground);
  px.rect(0, 99, W, 1, T.groundTop);
  px.rect(196, 99, 40, 2, T.patch);
  const g = rng(11);
  for (let x = 0; x < W; x += 1 + Math.floor(g() * 4)) {
    if (x > 16 && x < 44) continue; // under the hut
    px.set(x, 98, T.grass);
    if (g() < 0.35) px.set(x, 97, T.grass);
  }

  // the bahay kubo, the telescope
  px.sprite(16, 77, HUT, T.hut);
  px.sprite(234, 89, SCOPE, T.scope);
  return px;
}

// ---------------------------------------------------------------- moving parts
function sparkle(T, css) {
  if (!T.stars.length) return "";
  const r = rng(3);
  css.push(`@keyframes tw{0%,100%{opacity:1}50%{opacity:.15}}`);
  let out = "";
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(r() * W);
    const y = 2 + Math.floor(r() * 62);
    if ((x - 214) ** 2 + (y - 20) ** 2 < 16 ** 2 || (x < 140 && y > 8 && y < 80)) continue;
    const big = r() < 0.35;
    const style = anim("tw", n2(2.2 + r() * 3.4), { delay: -n2(r() * 5), timing: "ease-in-out" });
    out += big
      ? `<g style="${style}" fill="${T.stars[3]}"><rect x="${x * P}" y="${(y - 1) * P}" width="${P}" height="${3 * P}" opacity=".55"/><rect x="${(x - 1) * P}" y="${y * P}" width="${3 * P}" height="${P}" opacity=".55"/><rect x="${x * P}" y="${y * P}" width="${P}" height="${P}"/></g>`
      : `<rect style="${style}" fill="${T.stars[2]}" x="${x * P}" y="${y * P}" width="${P}" height="${P}"/>`;
  }
  return out;
}

/** A cat-head constellation above the name. Look closely. */
function constellation(T, css) {
  if (!T.stars.length) return "";
  const pts = [[134, 12], [137, 3], [143, 8], [149, 3], [152, 12], [149, 18], [143, 20], [137, 18]];
  const eyes = [[140, 12], [146, 12]];
  const c = (x) => x * P + P / 2;
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${c(x)} ${c(y)}`).join("") + "Z";
  css.push(`@keyframes cn{0%,100%{opacity:.18}45%,60%{opacity:.5}}`);
  const stars = [...pts, ...eyes].map(([x, y]) => `<rect x="${x * P}" y="${y * P}" width="${P}" height="${P}"/>`).join("");
  return (
    `<g style="${anim("cn", 14, { timing: "ease-in-out" })}"><path d="${d}" fill="none" stroke="#8f9cff" stroke-width="1.5" stroke-dasharray="3 5"/></g>` +
    `<g fill="${T.stars[3]}">${stars}</g>` +
    `<text class="m" x="${134 * P}" y="${27 * P}" font-size="11" letter-spacing="2" fill="#5d66a6">FELIS KURO</text>`
  );
}

function orbGlow(T, css) {
  css.push(`@keyframes glow{0%,100%{opacity:${T.orb.glowOp}}50%{opacity:${n2(T.orb.glowOp * 0.7)}}}`);
  return (
    `<radialGradient id="orb-glow"><stop offset="0" stop-color="${T.orb.glow}" stop-opacity="1"/><stop offset=".35" stop-color="${T.orb.glow}" stop-opacity=".35"/><stop offset="1" stop-color="${T.orb.glow}" stop-opacity="0"/></radialGradient>`
  );
}

function volcanoLife(T, css) {
  const night = T.stars.length > 0;
  let out = "";
  // the plume: three puffs drifting off the summit, one after another
  css.push(`@keyframes puff{0%{transform:translate(0,0);opacity:0}12%{opacity:.9}100%{transform:translate(64px,-36px);opacity:0}}`);
  const puff = art(`
    ..XXX...
    .XXXXXX.
    XXYYXXXX
    .XXXXXX.
  `);
  for (let i = 0; i < 3; i++) {
    const p = new Pixels(8, 4);
    p.sprite(0, 0, puff, { X: T.plume[0], Y: T.plume[1] });
    out += `<g style="${anim("puff", 9, { delay: -i * 3, timing: "ease-out" })}">${p.toSVG(P, { x: (MAYON.cx - 3) * P, y: 22 * P })}</g>`;
  }
  if (!night) return out;
  // a warm crater and a thin lava line down the south-east gully
  css.push(`@keyframes ember{0%,100%{opacity:1}50%{opacity:.55}}`);
  const lava = new Pixels(W, H);
  for (let y = 30; y <= 47; y++) {
    const x = Math.round(MAYON.cx + 0.42 * (y - 29) + 0.8 * Math.sin(y / 3 + 2.1));
    lava.set(x, y, y < 36 ? "#ffb35c" : y < 42 ? "#ff7a35" : "#c94a2a");
  }
  const crater = new Pixels(W, H);
  crater.rect(MAYON.cx - 1, 28, 3, 1, "#ffd27a");
  crater.set(MAYON.cx, 29, "#ff9a4a");
  out += `<circle cx="${MAYON.cx * P + 2}" cy="${28 * P}" r="34" fill="url(#ember-glow)" style="${anim("ember", 3.2, { timing: "ease-in-out" })}"/>`;
  out += `<g style="${anim("ember", 3.2, { timing: "ease-in-out" })}">${lava.toSVG(P)}${crater.toSVG(P)}</g>`;
  return out;
}

function paddyGlints(T, css) {
  css.push(`@keyframes glint{0%,100%{opacity:.6}50%{opacity:.15}}`);
  const r = rng(5);
  let out = "";
  for (const y of [93, 94, 96, 97]) {
    for (let i = 0; i < 5; i++) {
      const x = (i % 2 ? 128 : 58) + Math.floor(r() * 56);
      const w = 1 + Math.floor(r() * 3);
      out += `<rect fill="${T.glint}" x="${x * P}" y="${y * P}" width="${w * P}" height="${P}" style="${anim("glint", n2(1.6 + r() * 2), { delay: -n2(r() * 2), timing: "ease-in-out" })}"/>`;
    }
  }
  return out;
}

function hutLight(T, css) {
  if (!T.stars.length) return "";
  css.push(`@keyframes flicker{0%,100%{opacity:.5}40%{opacity:.75}70%{opacity:.4}}`);
  return `<circle cx="${(16 + 5) * P}" cy="${(77 + 13) * P}" r="26" fill="url(#lamp)" style="${anim("flicker", 2.6, { timing: "ease-in-out" })}"/>`;
}

/** Something crosses the sky at 25.6s and wakes Kuro: a meteor, or a bird. */
function skyVisitor(T, css) {
  if (T.stars.length) {
    css.push(timedKeyframes("meteor", LOOP, [[0, "translate(0,0)"], [25.6, "translate(0,0)"], [26.5, "translate(84px,146px)"], [30, "translate(84px,146px)"]]));
    css.push(stepKeyframes("meteor-on", LOOP, [[25.6, 26.5]]));
    css.push(timedKeyframes("sat", 48, [[0, "translate(-20px,0)"], [48, "translate(1020px,-30px)"]]));
    css.push(`@keyframes blink{0%,100%{opacity:1}50%{opacity:.2}}`);
    return (
      `<linearGradient id="trail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>` +
      `<g style="opacity:0;${anim("meteor-on", LOOP, { timing: "step-end" })}"><g style="${anim("meteor", LOOP)}"><g transform="translate(902 -12) rotate(60.1)"><rect x="-90" y="-1.5" width="90" height="3" fill="url(#trail)"/><rect x="-4" y="-2" width="5" height="5" fill="#fff"/></g></g></g>` +
      `<g style="${anim("sat", 48)}"><rect x="0" y="52" width="3" height="3" fill="#dfe6ff" style="${anim("blink", 1.4)}"/></g>`
    );
  }
  // daytime: clouds drift, birds pass, one swoops low at 25.6s
  let out = "";
  css.push(`@keyframes drift{from{transform:translateX(-120px)}to{transform:translateX(1080px)}}`);
  const clouds = [[0, 1, 70, 0], [1, 6, 90, -40], [0, 2, 110, -75], [1, 7, 80, -20]];
  for (const [k, y, dur, delay] of clouds) {
    const sprite = CLOUDS[k];
    const p = new Pixels(sprite[0].length, sprite.length);
    p.sprite(0, 0, sprite, { W: "#ffffff", S: "#d7e8f7" });
    out += `<g style="${anim("drift", dur, { delay })}">${p.toSVG(P, { y: y * P })}</g>`;
  }
  const bird = (cls) =>
    BIRD.map((b, i) => {
      const p = new Pixels(7, 3);
      p.sprite(0, 0, b, { B: "#2b2f45" });
      return `<g class="${cls}${i}">${p.toSVG(2)}</g>`;
    }).join("");
  css.push(stepKeyframes("flap0", 0.5, [[0, 0.25]]), stepKeyframes("flap1", 0.5, [[0.25, 0.5]]));
  css.push(`.b0{${anim("flap0", 0.5, { timing: "step-end" })}}.b1{opacity:0;${anim("flap1", 0.5, { timing: "step-end" })}}`);
  css.push(`@keyframes fly{from{transform:translate(-40px,0)}to{transform:translate(1040px,-60px)}}`);
  for (const [y, dur, delay] of [[30, 26, 0], [44, 31, -12], [22, 37, -20]]) {
    out += `<g style="${anim("fly", dur, { delay })}"><g transform="translate(0 ${y})">${bird("b")}</g></g>`;
  }
  css.push(timedKeyframes("swoop", LOOP, [[0, "translate(-40px,0)"], [25.4, "translate(-40px,0)"], [26.6, "translate(1040px,30px)"], [30, "translate(1040px,30px)"]]));
  out += `<g style="${anim("swoop", LOOP)}"><g transform="translate(0 318) scale(1.6)">${bird("b")}</g></g>`;
  return out;
}

// ---------------------------------------------------------------- type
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
  // the cursor follows whichever role is on screen; keyTimes must rise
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
  const roles = typing(T, x + 30, 266, 22);
  const label = `${person.place} · ${person.coords}`;
  const pillW = 26 + 13 * 0.6364 * person.status.length + 2 * person.status.length + 14;
  const body =
    `<g class="m">` +
    // a tiny antenna before the place line
    `<g fill="${T.accent}"><rect x="${x}" y="58" width="2" height="12"/><rect x="${x - 4}" y="54" width="10" height="2"/><rect x="${x - 6}" y="50" width="2" height="2"/><rect x="${x + 6}" y="50" width="2" height="2"/></g>` +
    `<text x="${x + 16}" y="68" font-size="14" letter-spacing="1.6" fill="${T.accent}">${esc(label)}</text>` +
    `<g font-size="64">${name(person.name[0], 146)}${name(person.name[1], 214)}</g>` +
    `<text x="${x}" y="266" font-size="22" fill="${T.accent}">&gt;</text>` +
    roles.body +
    `<rect x="${x}" y="286" rx="13" width="${n2(pillW)}" height="26" fill="${T.pill}" fill-opacity=".72" stroke="${T.line}"/>` +
    `<circle cx="${x + 15}" cy="299" r="4.5" fill="${T.live}" style="${anim("pulse", 1.8, { timing: "ease-in-out" })}"/>` +
    `<text x="${x + 28}" y="303.5" font-size="13" letter-spacing="2" fill="${T.mute}">${esc(person.status)}</text>` +
    `</g>`;
  return { defs: roles.defs, body };
}

// ---------------------------------------------------------------- assemble
export function hero(mode) {
  const T = THEMES[mode];
  const css = [];
  const px = paintScene(T);
  const glowDefs = orbGlow(T, css);
  const visitor = skyVisitor(T, css);
  const kuro = kuroActor({
    prefix: "k",
    period: LOOP,
    start: 1012,
    y: 284,
    size: 128,
    rest: { act: "idle", x: 812 },
    script: [
      { act: "walkW", until: 4.4, to: 812 },
      { act: "alert", until: 5.2 },
      { act: "idle", until: 8 },
      { act: "scratch", until: 9.8 },
      { act: "idle", until: 11.6 },
      { act: "tired", until: 13.2 },
      { act: "sleep", until: 26.2 },
      { act: "alert", until: 27.2 },
      { act: "walkE", until: 30, to: 1012 },
    ],
  });
  css.push(kuro.css);
  const text = textBlock(T, css);
  const night = mode === "night";

  const defs =
    glowDefs +
    `<radialGradient id="ember-glow"><stop offset="0" stop-color="#ff8a3d" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="lamp"><stop offset="0" stop-color="#ffcf6b" stop-opacity=".5"/><stop offset="1" stop-color="#ffcf6b" stop-opacity="0"/></radialGradient>` +
    kuroSymbols("k", { rim: T.rim }) +
    text.defs;

  // pieces that sit behind the painted scene go first, the rest on top
  const behind = `<circle cx="${214 * P + 2}" cy="${20 * P + 2}" r="${night ? 92 : 120}" fill="url(#orb-glow)" style="${anim("glow", 7, { timing: "ease-in-out" })}"/>`;
  const sky = night ? sparkle(T, css) + constellation(T, css) : "";
  const body =
    `<g shape-rendering="crispEdges">${px.toSVG(P)}</g>` +
    behind +
    sky +
    visitor +
    volcanoLife(T, css) +
    paddyGlints(T, css) +
    hutLight(T, css) +
    text.body +
    kuro.body;

  return svgDoc({
    width: W * P,
    height: H * P,
    title: "Adrian Kim P. De Guzman",
    desc: night
      ? "Pixel art: Mayon Volcano at night over the rice fields of Albay, a glowing crater, the moon and a sky of stars. Kuro the black cat walks in, keeps watch by a telescope, naps, and runs after a shooting star. Text: Adrian Kim P. De Guzman, full-stack developer, mobile developer, QA tester. Ligao City, Albay, Philippines. Open to opportunities."
      : "Pixel art: Mayon Volcano on a clear day over the rice fields of Albay, with drifting clouds and birds. Kuro the black cat walks in, keeps watch by a telescope, naps, and runs after a bird. Text: Adrian Kim P. De Guzman, full-stack developer, mobile developer, QA tester. Ligao City, Albay, Philippines. Open to opportunities.",
    css: fontCSS(["mono"]) + css.join("") + reducedMotion,
    defs,
    body,
  });
}
