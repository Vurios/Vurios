// Link buttons as little keycaps, each with a drawn pixel icon.
import { Pixels, art } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc } from "../lib/svg.mjs";
import { THEME } from "../lib/theme.mjs";
import { links } from "../lib/content.mjs";

const W = 232;
const H = 58;

const ICONS = {
  portfolio: art(`
    ....XXXX....
    ..XX.XX.XX..
    .X..X..X..X.
    .X..X..X..X.
    XXXXXXXXXXXX
    X...X..X...X
    X...X..X...X
    XXXXXXXXXXXX
    .X..X..X..X.
    .X..X..X..X.
    ..XX.XX.XX..
    ....XXXX....
  `),
  email: art(`
    ............
    XXXXXXXXXXXX
    XX........XX
    X.X......X.X
    X..X....X..X
    X...X..X...X
    X....XX....X
    X..........X
    X..........X
    XXXXXXXXXXXX
  `),
  linkedin: art(`
    XXXXXXXXXXXX
    X..........X
    X.XX.......X
    X..........X
    X.XX.XXXX..X
    X.XX.XX.XX.X
    X.XX.XX.XX.X
    X.XX.XX.XX.X
    X.XX.XX.XX.X
    X..........X
    XXXXXXXXXXXX
  `),
  resume: art(`
    .XXXXXXX....
    .X.....XX...
    .X.....X.X..
    .X.....XXXX.
    .X.XXX....X.
    .X........X.
    .X.XXXXXX.X.
    .X........X.
    .X.XXXXXX.X.
    .X........X.
    .X.XXXX...X.
    .XXXXXXXXXX.
  `),
};

export function linkButton(mode, id) {
  const t = THEME[mode];
  const l = links.find((x) => x.id === id);
  const icon = ICONS[id];
  const px = new Pixels(12, 12);
  px.sprite(0, 0, icon, { X: t.accent });
  return svgDoc({
    width: W,
    height: H,
    title: l.label,
    desc: `${l.label}: ${l.href.replace(/^mailto:/, "")}`,
    css: fontCSS(["mono"]),
    body:
      // the key's side, then its face
      `<rect x="1" y="5" width="${W - 2}" height="${H - 6}" rx="12" fill="${t.line2}"/>` +
      `<rect x="1" y="1" width="${W - 2}" height="${H - 7}" rx="12" fill="${t.bg}" stroke="${t.line2}" stroke-width="1.5"/>` +
      `<g shape-rendering="crispEdges">${px.toSVG(2, { x: 20, y: 14 + (12 - icon.length) })}</g>` +
      `<text class="m" x="56" y="33" font-size="15" letter-spacing="2.4" fill="${t.ink}">${esc(l.label)}</text>` +
      `<text class="m" x="${W - 22}" y="33" text-anchor="end" font-size="15" fill="${t.faint}">↗</text>`,
  });
}
