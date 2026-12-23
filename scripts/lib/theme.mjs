// Colours for the cards. Night is a mission-control screen; day is the same
// dossier printed on paper.
import { esc, n2, rng } from "./svg.mjs";

export const THEME = {
  night: {
    bg: "#0b1029", bg2: "#0f1536", line: "#232b5e", line2: "#2f3870",
    ink: "#eef0ff", mute: "#a3abd6", faint: "#6a73a8",
    accent: "#ffc861", ember: "#ff7a3d", live: "#5ef2a6",
    star: "#f3f4ff", starDim: "#3b4378", glow: "#9fb0ff", chip: "#141c45", dust: "#29306a",
  },
  day: {
    bg: "#fbf8f1", bg2: "#f3eee2", line: "#e2d9c4", line2: "#d3c8ae",
    ink: "#141a3a", mute: "#4a5379", faint: "#857d68",
    accent: "#b8460f", ember: "#c9481a", live: "#1f8f55",
    star: "#1b2355", starDim: "#cdc3aa", glow: "#7f8fd6", chip: "#f1eadb", dust: "#e4dbc6",
  },
};

/**
 * The card every panel sits on: rounded, hairline border, a little texture
 * (star dust at night, a dot grid on paper), pixel brackets in the corners
 * and a mono label top-left.
 */
export function frame(t, w, h, { label, meta = "", live = false, seed = 1, clear = null, plain = false }) {
  const night = t === THEME.night;
  const r = rng(seed);
  let texture = "";
  if (plain) {
    // no texture: the card carries on into the row below it
  } else if (night) {
    for (let i = 0; i < Math.round((w * h) / 2600); i++) {
      const x = Math.round(r() * (w - 40)) + 20;
      const y = Math.round(r() * (h - 40)) + 20;
      if (clear && x > clear[0] && x < clear[0] + clear[2] && y > clear[1] && y < clear[1] + clear[3]) continue;
      texture += `<rect x="${x}" y="${y}" width="2" height="2" fill="${r() < 0.8 ? t.dust : t.starDim}"/>`;
    }
  } else {
    texture = `<rect x="12" y="12" width="${w - 24}" height="${h - 24}" fill="url(#paper-dots)"/>`;
  }
  const b = 12; // bracket inset
  const L = 12; // bracket length
  const bracket = (x, y, dx, dy) =>
    `<rect x="${dx > 0 ? x : x - L}" y="${y}" width="${L}" height="2"/><rect x="${x}" y="${dy > 0 ? y : y - L + 2}" width="2" height="${L}"/>`;
  const brackets =
    bracket(b, b, 1, 1) + bracket(w - b - 2, b, -1, 1) + bracket(b, h - b - 2, 1, -1) + bracket(w - b - 2, h - b - 2, -1, -1);
  const metaText = meta
    ? `<text class="m" x="${w - 30}" y="42" text-anchor="end" font-size="12" letter-spacing="1.6" fill="${t.faint}">${esc(meta)}</text>` +
      (live
        ? `<circle cx="${n2(w - 30 - metaWidth(meta) - 12)}" cy="38" r="4" fill="${t.live}" class="pulse"/>`
        : "")
    : "";
  return (
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="${t.bg}" stroke="${t.line}" stroke-width="1.5"/>` +
    texture +
    `<g fill="${t.accent}" opacity=".7">${brackets}</g>` +
    `<text class="m" x="30" y="42" font-size="13" letter-spacing="2.4" fill="${t.accent}">${esc(label)}</text>` +
    metaText
  );
}

const metaWidth = (s) => [...s].length * (12 * 0.6364 + 1.6);

/** <defs> the frame needs on paper. */
export const frameDefs = (t) =>
  t === THEME.day
    ? `<pattern id="paper-dots" width="14" height="14" patternUnits="userSpaceOnUse"><rect x="6" y="6" width="2" height="2" fill="${t.dust}"/></pattern>`
    : "";

/** The status-dot pulse used by `live` frames. */
export const pulseCSS = (anim) => `@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}.pulse{${anim("pulse", 1.8, { timing: "ease-in-out" })}}`;

/** Brand colours too pale to read on paper, deepened for the day cards. */
const ON_PAPER = { react: "#0f8fb5", supabase: "#1a9c66", java: "#d97706", canva: "#0099a1", javascript: "#e0b400", xampp: "#e8650f" };
export const brand = (icon, key, t) => (t === THEME.day && ON_PAPER[key]) || icon.hex || t.ink;
