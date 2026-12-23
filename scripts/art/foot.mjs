// The bottom row of a card whose button is a link. A README can only link a
// whole picture, so such a card is cut into pieces that sit flush together:
// the card itself (no link), then a row of blank edge, button, and tail.
// Only the button is wrapped in a link; the rest cannot be clicked.
import { svgDoc, fontCSS, esc, n2, measure, readJSON } from "../lib/svg.mjs";
import { THEME, brand } from "../lib/theme.mjs";

export const FOOT = 68; // height of the row
export const BUTTON = 240; // width of every button
const W = 1000;
const icons = readJSON("data/icons.json").icons;

/** The outline of a card's top piece: rounded above, open below. */
export const topEdge = (t, h, w = W) =>
  `<path d="M1 ${h + 2}V19a18 18 0 0 1 18 -18H${w - 19}a18 18 0 0 1 18 18V${h + 2}" fill="${t.bg}" stroke="${t.line}" stroke-width="1.5"/>`;

/** The blank bottom-left corner, `w` wide. */
export function pad(mode, w) {
  const t = THEME[mode];
  return svgDoc({
    width: w,
    height: FOOT,
    title: "",
    desc: "",
    slice: true,
    body:
      `<path d="M1 -2V${FOOT - 19}a18 18 0 0 0 18 18H${w + 2}V-2z" fill="${t.bg}"/>` +
      `<path d="M1 -2V${FOOT - 19}a18 18 0 0 0 18 18H${w + 2}" fill="none" stroke="${t.line}" stroke-width="1.5"/>`,
  });
}

/** A pixel button on the card's bottom edge. */
export function button(mode, label) {
  const t = THEME[mode];
  const [face, lip, ink] = mode === "night" ? ["#ffc861", "#a8701f", "#1a1230"] : ["#b8460f", "#6e2606", "#fffaf0"];
  const text = `${label} ↗`;
  const w = measure(text, 14.5) + text.length * 1.2;
  if (w > BUTTON - 24) throw new Error(`button "${label}" is too wide`);
  const edge = (y) => `M4 ${y}h${BUTTON - 8}v2h2v2h2v36h-2v2h-2v2h${8 - BUTTON}v-2h-2v-2h-2v-36h2v-2h2z`;
  return svgDoc({
    width: BUTTON,
    height: FOOT,
    title: label,
    desc: label.toLowerCase(),
    slice: true,
    css: fontCSS(["mono"]),
    body:
      `<path d="M-2 -2h${BUTTON + 4}v${FOOT + 1}h${-BUTTON - 4}z" fill="${t.bg}"/><path d="M-2 ${FOOT - 1}h${BUTTON + 4}" stroke="${t.line}" stroke-width="1.5"/>` +
      `<g shape-rendering="crispEdges"><path fill="${lip}" d="${edge(4)}"/><path fill="${face}" d="${edge(0)}"/></g>` +
      `<text class="m" x="${n2((BUTTON - w) / 2)}" y="27" font-size="14.5" letter-spacing="1.2" fill="${ink}">${esc(text)}</text>`,
  });
}

/** What is left of the row: tools with their logos, or a line of text. */
export function tail(mode, left, { tools = [], text = "", from = left + 40 } = {}) {
  const t = THEME[mode];
  const w = W - left;
  let x = from - left;
  let body =
    `<path d="M-2 -2H${w - 1}V${FOOT - 19}a18 18 0 0 1 -18 18H-2z" fill="${t.bg}"/>` +
    `<path d="M${w - 1} -2V${FOOT - 19}a18 18 0 0 1 -18 18H-2" fill="none" stroke="${t.line}" stroke-width="1.5"/>`;
  for (const k of tools) {
    const icon = icons[k.icon];
    body +=
      `<g transform="translate(${n2(x)} 13) scale(.75)" fill="${brand(icon, k.icon, t)}"><path d="${icon.d}"/></g>` +
      `<text class="m" x="${n2(x + 25)}" y="27" font-size="13" fill="${t.mute}">${esc(k.name)}</text>`;
    x += 25 + measure(k.name, 13) + 20;
  }
  if (text) {
    body += `<text class="m" x="${n2(x)}" y="27" font-size="13" letter-spacing=".6" fill="${t.mute}">${esc(text)}</text>`;
    x += measure(text, 13) + text.length * 0.6;
  }
  if (x > w - 12) throw new Error(`tail: too long by ${Math.round(x - w + 12)}px`);
  return svgDoc({
    width: w,
    height: FOOT,
    title: "",
    desc: tools.map((k) => k.name).join(", ") || text,
    slice: true,
    css: fontCSS(["mono"]),
    body,
  });
}
