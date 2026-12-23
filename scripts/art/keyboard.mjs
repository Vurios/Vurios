// The tech stack as Kim's keyboard: a key for every tool, a row for every
// kind, named on the wide key at the start of the row. The keys go down one
// at a time, as if someone were typing. Kuro has taken the space bar.
import { svgDoc, fontCSS, esc, n2, measure, readJSON } from "../lib/svg.mjs";
import { anim, timedKeyframes, reducedMotion } from "../lib/anim.mjs";
import { THEME, brand } from "../lib/theme.mjs";
import { kuroSymbols, kuroActor } from "../lib/kuro.mjs";
import { keyboard } from "../lib/content.mjs";

const W = 1000;
const X = 26; // the first key
const Y = 66;
const PITCH = 84; // from one row to the next
const GAP = 6;
const UNIT = (W - X * 2 + GAP) / 10.25; // a plain key and its gap
const KEY = PITCH - GAP;
const LIP = 7; // how much of a key's side shows
const NAMES = [1.5, 1.75, 2, 2.25]; // widths of the keys that name the rows
const H = Y + 5 * PITCH + 20;
const BEAT = 0.55; // seconds between key presses
const icons = readJSON("data/icons.json").icons;

const LOOK = {
  night: { case: "#1a2150", caseHi: "#3a4791", caseLo: "#080c22", well: "#0a0f2b", key: "#2b3474", side: "#161d4a", hi: "#47539f", ink: "#f3f4ff", name: "#ffc861", nameSide: "#a8701f", nameHi: "#ffe2a3", nameInk: "#1a1230", rim: "#5d6cc4" },
  day: { case: "#d9cdb3", caseHi: "#fffaf0", caseLo: "#a89b7c", well: "#a99c7f", key: "#fffdf7", side: "#d3c6aa", hi: "#ffffff", ink: "#141a3a", name: "#b8460f", nameSide: "#6e2606", nameHi: "#e07a3a", nameInk: "#fffaf0", rim: null },
};

export function keyboardSVG(mode) {
  const t = THEME[mode];
  const c = LOOK[mode];
  const all = keyboard.rows.flatMap((r) => r.keys);
  const loop = all.length * BEAT + 2;
  const css = [];

  /** A key cap with its corner at (x, y): `face` is what is printed on it. */
  const cap = (x, y, units, face, { name = false, press = null } = {}) => {
    const w = units * UNIT - GAP;
    const [top, side, hi] = name ? [c.name, c.nameSide, c.nameHi] : [c.key, c.side, c.hi];
    let move = "";
    if (press != null) {
      const id = `k${press}`;
      const a = 0.6 + press * BEAT;
      css.push(timedKeyframes(id, loop, [[0, "translateY(0)"], [a, "translateY(0)"], [a + 0.08, `translateY(${LIP - 2}px)`], [a + 0.24, `translateY(${LIP - 2}px)`], [a + 0.36, "translateY(0)"], [loop, "translateY(0)"]]));
      move = ` style="${anim(id, loop)}"`;
    }
    return (
      `<g transform="translate(${n2(x)} ${y})"><rect y="${LIP}" width="${n2(w)}" height="${KEY - LIP}" rx="9" fill="${side}"/>` +
      `<g${move}><rect width="${n2(w)}" height="${KEY - LIP}" rx="9" fill="${top}"/><rect x="7" y="1.5" width="${n2(w - 14)}" height="2" rx="1" fill="${hi}"/>${face(w)}</g></g>`
    );
  };
  const tool = (k) => (w) => {
    if (measure(k.name, 12.5, "sansBold") > w - 6) throw new Error(`keyboard: "${k.name}" does not fit its key`);
    return (
      `<g transform="translate(${n2(w / 2 - 15)} 12) scale(1.25)" fill="${brand(icons[k.icon], k.icon, t)}"><path d="${icons[k.icon].d}"/></g>` +
      `<text class="s" x="${n2(w / 2)}" y="60" text-anchor="middle" font-size="12.5" font-weight="600" fill="${c.ink}">${esc(k.name)}</text>`
    );
  };

  let keys = "";
  let n = 0;
  keyboard.rows.forEach((r, i) => {
    const y = Y + i * PITCH;
    let x = X;
    if (measure(r.title, 13) + r.title.length * 0.6 > NAMES[i] * UNIT - 24) throw new Error(`keyboard: "${r.title}" does not fit`);
    keys += cap(x, y, NAMES[i], () => `<text class="m" x="13" y="42" font-size="13" letter-spacing=".6" fill="${c.nameInk}">${esc(r.title)}</text>`, { name: true });
    x += NAMES[i] * UNIT;
    r.keys.forEach((k, j) => {
      const units = j === r.keys.length - 1 ? 10.25 - NAMES[i] - (r.keys.length - 1) : 1;
      keys += cap(x, y, units, tool(k), { press: n++ });
      x += units * UNIT;
    });
  });

  // the bottom row: two keys, the space bar with Kuro on it, two keys
  const y = Y + 4 * PITCH;
  let x = X;
  for (const k of keyboard.space.before) {
    keys += cap(x, y, 1, tool(k));
    x += UNIT;
  }
  const bar = 10.25 - keyboard.space.before.length - keyboard.space.after.length;
  const barX = x;
  keys += cap(x, y, bar, () => "");
  x += bar * UNIT;
  for (const k of keyboard.space.after) {
    keys += cap(x, y, 1, tool(k));
    x += UNIT;
  }
  const size = 80;
  const left = barX + 6;
  const right = barX + bar * UNIT - size - 14;
  const mid = barX + (bar * UNIT) / 2 - size / 2;
  const cat = kuroActor({
    prefix: "q",
    period: 36,
    start: left,
    y: y - 14,
    size,
    rest: { act: "sleep", x: mid },
    script: [
      { act: "idle", until: 3 },
      { act: "walkE", until: 7, to: mid },
      { act: "tired", until: 8.5 },
      { act: "sleep", until: 20 },
      { act: "alert", until: 21 },
      { act: "walkE", until: 25, to: right },
      { act: "idle", until: 28 },
      { act: "walkW", until: 36, to: left },
    ],
  });
  css.push(cat.css);

  return svgDoc({
    width: W,
    height: H,
    title: "Tech stack and tools",
    desc:
      "Drawn as a keyboard with a key for every tool. " +
      keyboard.rows.map((r) => `${r.title.toLowerCase()}: ${r.keys.map((k) => k.name).join(", ")}.`).join(" ") +
      ` Beside the space bar: ${[...keyboard.space.before, ...keyboard.space.after].map((k) => k.name).join(", ")}. Kuro the cat is asleep on the space bar.`,
    css: fontCSS(["mono", "sansBold"]) + css.join("") + reducedMotion,
    defs: kuroSymbols("q", { rim: c.rim, cells: ["3,3", "7,3", "3,2", "2,0", "2,1", "3,0", "3,1", "4,2", "4,3"] }),
    body:
      `<rect x="1" y="7" width="${W - 2}" height="${H - 8}" rx="24" fill="${c.caseLo}"/>` +
      `<rect x="1" y="1" width="${W - 2}" height="${H - 10}" rx="24" fill="${c.case}"/>` +
      `<rect x="24" y="2" width="${W - 48}" height="2" rx="1" fill="${c.caseHi}"/>` +
      `<text class="m" x="30" y="38" font-size="15" letter-spacing="2.4" fill="${mode === "night" ? t.accent : "#8c3208"}">TECH STACK &amp; TOOLS</text>` +
      `<rect x="${X - 8}" y="${Y - 8}" width="${W - X * 2 + 16}" height="${5 * PITCH + 10}" rx="14" fill="${c.well}"/>` +
      keys +
      cat.body,
  });
}
