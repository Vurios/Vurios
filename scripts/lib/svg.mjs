// Small helpers for writing SVG by hand: escaping, embedded fonts, text
// measurement and the document wrapper. No dependencies.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const scriptsDir = join(dirname(fileURLToPath(import.meta.url)), "..");
export const readJSON = (rel) => JSON.parse(readFileSync(join(scriptsDir, rel), "utf8"));

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Round to 2 decimals so the files stay small and diff cleanly. */
export const n2 = (v) => Math.round(v * 100) / 100;

// ------------------------------------------------------------------ fonts
// Fonts are embedded as base64 woff2, because an SVG shown through <img>
// (which is how GitHub shows README images) cannot load anything external.
const FONTS = {
  mono: { family: "Departure Mono", file: "DepartureMono.woff2", weight: 400 },
  sans: { family: "Space Grotesk", file: "SpaceGrotesk-400.woff2", weight: 400 },
  sansBold: { family: "Space Grotesk", file: "SpaceGrotesk-600.woff2", weight: 600 },
};

export const MONO = `"Departure Mono",ui-monospace,monospace`;
export const SANS = `"Space Grotesk",system-ui,sans-serif`;

export function fontCSS(keys) {
  return keys
    .map((k) => {
      const f = FONTS[k];
      const b64 = readFileSync(join(scriptsDir, "fonts", f.file)).toString("base64");
      return `@font-face{font-family:"${f.family}";src:url(data:font/woff2;base64,${b64}) format("woff2");font-weight:${f.weight}}`;
    })
    .join("") + `.m{font-family:${MONO}}.s{font-family:${SANS}}`;
}

const metrics = readJSON("data/metrics.json");

/** Width of `text` in px at `size`, from the fonts' advance widths (no kerning). */
export function measure(text, size, font = "mono") {
  const m = metrics[font === "mono" ? "Departure Mono" : font === "sansBold" ? "Space Grotesk 600" : "Space Grotesk 400"];
  let w = 0;
  for (const ch of text) w += m.advances[ch] ?? m.fallback;
  return w * size;
}

/** Greedy word wrap to `maxWidth` px. Returns an array of lines. */
export function wrap(text, size, maxWidth, font = "sans") {
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next, size, font) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Word wrap that evens out two-line text, so no word is left alone. */
export function balance(text, size, maxWidth, font = "sans") {
  const lines = wrap(text, size, maxWidth, font);
  if (lines.length !== 2) return lines;
  const words = text.split(/\s+/);
  let best = lines;
  const widest = (l) => Math.max(...l.map((s) => measure(s, size, font)));
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    if (widest(pair) < widest(best)) best = pair;
  }
  return best;
}

/** Fit `text` into `maxWidth` by trimming with an ellipsis. */
export function fit(text, size, maxWidth, font = "mono") {
  if (measure(text, size, font) <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && measure(`${t}…`, size, font) > maxWidth) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

// ------------------------------------------------------------------ document
// `slice` is for a picture that sits flush against its neighbours in the
// README: it fills its box exactly, so no hairline opens between them.
export function svgDoc({ width, height, title, desc, css = "", defs = "", body, slice = false }) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"${slice ? ` preserveAspectRatio="none"` : ""} role="img" aria-labelledby="title desc">` +
    `<title id="title">${esc(title)}</title><desc id="desc">${esc(desc)}</desc>` +
    (css ? `<style>${css}</style>` : "") +
    (defs ? `<defs>${defs}</defs>` : "") +
    body +
    `</svg>\n`
  );
}

/** Deterministic PRNG, so redraws do not shuffle the stars around. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
