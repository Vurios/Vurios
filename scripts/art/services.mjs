// What Kim can build for you, as a game's mission-select screen: four
// tiles, a cursor that walks across them, and a prompt to start one. The
// whole picture links to an email.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, n2, measure, wrap } from "../lib/svg.mjs";
import { anim, stepKeyframes, timedKeyframes, reducedMotion } from "../lib/anim.mjs";
import { THEME, frame, frameDefs } from "../lib/theme.mjs";
import { services, contact } from "../lib/content.mjs";

const W = 1000;
const H = 374;
const TILE = { x: 30, y: 64, w: 226, h: 240, gap: 12 };
const STEP = 2.4; // seconds the cursor rests on each tile
const LOOP = STEP * 4;

const ICONS = {
  web: art(`
    XXXXXXXXXXXXXXXX
    XRXYXGXXXXXXXXXX
    X..............X
    X.BBBBB.LLLLLL.X
    X.BBBBB........X
    X.BBBBB.LLLLL..X
    X.BBBBB........X
    X.......LLLLLL.X
    X..............X
    X.AAAA.........X
    X..............X
    XXXXXXXXXXXXXXXX
  `),
  mobile: art(`
    ..XXXXXXXXXX..
    .X..........X.
    .X.SSSSSSSS.X.
    .X.SAAAAAAS.X.
    .X.SSSSSSSS.X.
    .X.SLLLLLLS.X.
    .X.SSSSSSSS.X.
    .X.SLLLLSSS.X.
    .X.SSSSSSSS.X.
    .X.SGGGGGGS.X.
    .X.SSSSSSSS.X.
    .X..........X.
    .X....XX....X.
    ..XXXXXXXXXX..
  `),
  ai: art(`
    ......A.........
    ......A.........
    .....AAA....W...
    .....AAA...WWW..
    ....AAAAA...W...
    ..AAAAAAAAA.....
    AAAAAAAAAAAAA...
    ..AAAAAAAAA.....
    ....AAAAA.......
    .....AAA.....G..
    .....AAA....GGG.
    ......A....GGGGG
    ......A.....GGG.
    .............G..
  `),
  qa: art(`
    ....XXXXX.......
    ..XX.....XX.....
    .X..R...R..X....
    .X...RRR...X....
    X...RRRRR...X...
    X..RRDRDRR..X...
    X...RRRRR...X...
    X...R.R.R...X...
    .X.........X....
    .X.........X....
    ..XX.....XX.....
    ....XXXXXHH.....
    ..........HHH...
    ...........HHH..
    ............HHH.
    .............HH.
  `),
};

export function servicesCard(mode) {
  const t = THEME[mode];
  const night = mode === "night";
  const css = [];
  const palette = night
    ? { X: "#c9cff7", R: "#ff5d6c", Y: "#ffc861", G: "#5ef2a6", B: "#7fb2ff", L: "#6a73a8", A: "#ffc861", S: "#1d2556", W: "#eef0ff", D: "#9e2340", H: "#ffc861" }
    : { X: "#141a3a", R: "#e8364e", Y: "#e0a526", G: "#1f9d5c", B: "#2f7fe8", L: "#857d68", A: "#b8460f", S: "#e9e2d0", W: "#2f7fe8", D: "#8c1b33", H: "#b8460f" };

  let tiles = "";
  services.forEach((s, i) => {
    const x = TILE.x + i * (TILE.w + TILE.gap);
    const y = TILE.y;
    const lines = wrap(s.line, 15, TILE.w - 36, "sans");
    if (lines.length > 3) throw new Error(`services: "${s.title}" runs to ${lines.length} lines`);
    const seenW = measure(s.seen, 10.5) + s.seen.length * 1.2;
    if (seenW > TILE.w - 36) throw new Error(`services: "${s.seen}" is too wide`);
    const icon = ICONS[s.icon];
    const px = new Pixels(icon[0].length, icon.length);
    px.sprite(0, 0, icon, palette);
    // the icon hops while the cursor is on its tile
    const hop = [[0, "translateY(0)"]];
    const a = i * STEP;
    for (let k = 0; k < 4; k++) hop.push([n2(a + k * 0.6), "translateY(0)"], [n2(a + k * 0.6 + 0.3), "translateY(-6px)"]);
    hop.push([n2(a + 2.4), "translateY(0)"], [LOOP, "translateY(0)"]);
    css.push(timedKeyframes(`hop${i}`, LOOP, hop));
    tiles +=
      `<rect x="${x}" y="${y}" width="${TILE.w}" height="${TILE.h}" rx="12" fill="${t.bg2}" stroke="${t.line2}"/>` +
      `<text class="m" x="${x + 18}" y="${y + 28}" font-size="12" letter-spacing="1.6" fill="${t.faint}">0${i + 1}</text>` +
      `<g style="${anim(`hop${i}`, LOOP, { timing: "steps(2)" })}"><g shape-rendering="crispEdges">${px.toSVG(4, { x: x + 18, y: y + 44 + (16 - icon.length) * 2 })}</g></g>` +
      `<text class="m" x="${x + 18}" y="${y + 138}" font-size="17" letter-spacing="1" fill="${t.ink}">${esc(s.title)}</text>` +
      lines.map((l, j) => `<text class="s" x="${x + 18}" y="${y + 164 + j * 20}" font-size="15" fill="${t.ink}" opacity=".8">${esc(l)}</text>`).join("") +
      `<text class="m" x="${x + 18}" y="${y + TILE.h - 16}" font-size="10.5" letter-spacing="1.2" fill="${t.accent}">${esc(s.seen)}</text>`;
  });

  // the cursor: a bright frame and a pointer, walking from tile to tile
  const moves = [];
  for (let i = 0; i < 4; i++) moves.push([n2(i * STEP), `translateX(${i * (TILE.w + TILE.gap)}px)`]);
  moves.push([LOOP, `translateX(${3 * (TILE.w + TILE.gap)}px)`]);
  css.push(timedKeyframes("cursor", LOOP, moves));
  const pointer = art(`
    X......
    XX.....
    XXX....
    XXXX...
    XXXXX..
    XXXXXX.
    XXX....
    X.XX...
    ...XX..
  `);
  const pp = new Pixels(7, 9);
  pp.sprite(0, 0, pointer, { X: t.accent });
  const cursor =
    `<g style="${anim("cursor", LOOP, { timing: "step-end" })}">` +
    `<rect x="${TILE.x - 1}" y="${TILE.y - 1}" width="${TILE.w + 2}" height="${TILE.h + 2}" rx="13" fill="none" stroke="${t.accent}" stroke-width="2.5"/>` +
    `<g shape-rendering="crispEdges">${pp.toSVG(3, { x: TILE.x + TILE.w - 34, y: TILE.y + 14 })}</g>` +
    `</g>`;

  // the prompt along the bottom
  css.push(stepKeyframes("blink", 1.2, [[0, 0.7]]));
  const by = H - 36;
  const prompt =
    `<rect x="30" y="${by - 30}" width="${W - 60}" height="1" fill="${t.line}"/>` +
    `<text class="m" x="30" y="${by}" font-size="13" fill="${t.accent}" style="${anim("blink", 1.2, { timing: "step-end" })}">&gt;</text>` +
    `<text class="m" x="48" y="${by}" font-size="13" letter-spacing="2" fill="${t.ink}">CLICK TO START A MISSION</text>` +
    `<text class="m" x="${W - 30}" y="${by}" text-anchor="end" font-size="13" letter-spacing="1.6" fill="${t.accent}">${esc(contact.email.toUpperCase())} ↗</text>`;

  return svgDoc({
    width: W,
    height: H,
    title: "What I can build for you",
    desc:
      services.map((s) => `${s.title}: ${s.line} Seen in ${s.seen.toLowerCase()}.`).join(" ") +
      ` Click to start a mission: ${contact.email}.`,
    css: fontCSS(["mono", "sans"]) + css.join("") + reducedMotion,
    defs: frameDefs(t),
    body: frame(t, W, H, { label: "WHAT I CAN BUILD FOR YOU", meta: "REMOTE-FRIENDLY", seed: 6 }) + tiles + cursor + prompt,
  });
}
