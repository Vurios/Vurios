// The tech stack as the workshop's parts cabinet: one drawer per tool, with
// its logo and a name plate. Kim takes the projects one at a time; the
// drawers each one needs light up and slide out. Little squares on a drawer
// say which projects it belongs to, so the picture tells it standing still
// too. One drawer has a cat in it.
import { Pixels } from "../lib/pixels.mjs";
import { svgDoc, fontCSS, esc, n2, measure, readJSON } from "../lib/svg.mjs";
import { anim, stepKeyframes, reducedMotion } from "../lib/anim.mjs";
import { THEME, brand, frame, frameDefs } from "../lib/theme.mjs";
import { kuroSymbols } from "../lib/kuro.mjs";
import { toolbox as groups, missions } from "../lib/content.mjs";

const W = 1000;
const COLS = 9;
const D = { w: 98, h: 102, gap: 7 };
const X0 = (W - COLS * D.w - (COLS - 1) * D.gap) / 2;
const TABS = 64; // where the project tabs start
const TOP = 134; // and the first row of drawers
const ROW = D.h + 36;
const HOLD = 3; // seconds per project
const LOOP = HOLD * missions.length;
const icons = readJSON("data/icons.json").icons;

const LOOK = {
  night: {
    project: { PH: "#ff9c5a", DT: "#c79bff", SR: "#62c8ff", AR: "#ffd23a", LB: "#5ef2a6" },
    rim: "#070b20", face: "#18204f", faceHi: "#38458c", faceLo: "#0f1539", well: "#0f1539", wellHi: "#0a0f2b",
    plate: "#e9dcc0", plateLo: "#b8a67f", plateInk: "#1a1230", pull: "#8a93c2", pullLo: "#3b4683", lit: "#ffc861", litFace: "#2b3478",
  },
  day: {
    project: { PH: "#d9661a", DT: "#8a4fd6", SR: "#1f86c9", AR: "#c99a00", LB: "#1f9d5c" },
    rim: "#b9a98a", face: "#e9dfca", faceHi: "#fffaf0", faceLo: "#d3c6aa", well: "#fbf6ea", wellHi: "#dccfb4",
    plate: "#fffdf7", plateLo: "#c9bb9c", plateInk: "#141a3a", pull: "#8f8468", pullLo: "#6e6449", lit: "#b8460f", litFace: "#fff3d6",
  },
};

const rect = (x, y, w, h, c, extra = "") => `<rect x="${n2(x)}" y="${n2(y)}" width="${w}" height="${h}" fill="${c}"${extra}/>`;

/** The metal box of a drawer front, two units to the pixel. */
function front(c, face = c.face) {
  return (
    `<path fill="${c.rim}" d="M2 0h${D.w - 4}v2h2v${D.h - 4}h-2v2h${4 - D.w}v-2h-2v${4 - D.h}h2z"/>` +
    rect(2, 2, D.w - 4, D.h - 4, face) +
    rect(2, 2, D.w - 4, 2, c.faceHi) +
    rect(2, D.h - 6, D.w - 4, 4, c.faceLo) +
    rect(8, 10, D.w - 16, 48, c.well) +
    rect(8, 10, D.w - 16, 2, c.wellHi)
  );
}

export function toolbox(mode) {
  const t = THEME[mode];
  const c = LOOK[mode];
  const night = mode === "night";
  const css = [];
  const H = TOP + groups.length * ROW - 4;
  const all = groups.flatMap((g) => g.tools);

  // the projects, as tabs: the one being built is lit, and they are the key
  const gap = 8;
  const tw = (W - X0 * 2 - gap * (missions.length - 1)) / missions.length;
  let tabs = "";
  missions.forEach((m, i) => {
    const x = X0 + i * (tw + gap);
    const label = (m.short ?? m.name).toUpperCase();
    css.push(stepKeyframes(`p${i}`, LOOP, [[i * HOLD, (i + 1) * HOLD]]));
    const text = (ink) =>
      rect(x + 12, TABS + 11, 12, 12, c.project[m.code]) +
      rect(x + 14, TABS + 13, 4, 2, "#ffffff", ' opacity=".6"') +
      `<text class="m" x="${n2(x + 33)}" y="${TABS + 22}" font-size="13" letter-spacing=".6" fill="${ink}">${esc(label)}</text>`;
    if (measure(label, 13) + label.length * 0.6 + 40 > tw) throw new Error(`toolbox: tab "${label}" is too wide`);
    tabs +=
      `<rect x="${n2(x + 0.5)}" y="${TABS + 0.5}" width="${n2(tw - 1)}" height="33" rx="6" fill="${t.bg2}" stroke="${t.line2}"/>` +
      text(t.mute) +
      `<g opacity="0" style="${anim(`p${i}`, LOOP, { timing: "step-end" })}"><rect x="${n2(x + 0.5)}" y="${TABS + 0.5}" width="${n2(tw - 1)}" height="33" rx="6" fill="${c.litFace}" stroke="${c.lit}" stroke-width="2"/>${text(t.ink)}</g>`;
  });

  let body = "";
  let defs = "";
  const seen = new Set();
  groups.forEach((g, r) => {
    const y = TOP + r * ROW;
    const lw = measure(g.title, 12) + g.title.length * 2;
    body +=
      `<text class="m" x="${X0}" y="${y - 10}" font-size="12" letter-spacing="2" fill="${t.accent}">${esc(g.title)}</text>` +
      rect(X0 + lw + 10, y - 15, n2(W - X0 * 2 - lw - 10), 1, t.line2);
    if (g.tools.length > COLS) throw new Error(`toolbox: ${g.title} has more than ${COLS} drawers`);
    g.tools.forEach((tool, i) => {
      const x = X0 + i * (D.w + D.gap);
      const on = tool.on ?? [];
      const icon = icons[tool.icon];
      const colour = brand(icon, tool.icon, t);
      if (measure(tool.name, 11) > D.w - 12) throw new Error(`toolbox: "${tool.name}" does not fit its plate`);
      if (!seen.has(tool.icon)) {
        seen.add(tool.icon);
        defs += `<radialGradient id="g-${tool.icon}"><stop offset="0" stop-color="${colour}" stop-opacity="${night ? 0.42 : 0.2}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`;
      }
      const spans = on.map((code) => missions.findIndex((m) => m.code === code)).map((k) => [k * HOLD, (k + 1) * HOLD]);
      const id = `d${r}${i}`;
      const pips = on.map((code, k) => rect(D.w / 2 - (on.length * 11 - 3) / 2 + k * 11, 85, 8, 8, c.project[code])).join("");
      const face =
        `<ellipse cx="${D.w / 2}" cy="35" rx="40" ry="24" fill="url(#g-${tool.icon})"/>` +
        `<g transform="translate(${D.w / 2 - 17} 17) scale(${n2(34 / 24)})" fill="${colour}"><path d="${icon.d}"/></g>` +
        rect(5, 62, D.w - 10, 18, c.plateLo) +
        rect(5, 62, D.w - 10, 16, c.plate) +
        `<text class="m" x="${D.w / 2}" y="74" text-anchor="middle" font-size="11" fill="${c.plateInk}">${esc(tool.name)}</text>` +
        // drawers no project uses yet show their pull instead
        (pips || rect(D.w / 2 - 12, 86, 24, 4, c.pull) + rect(D.w / 2 - 12, 90, 24, 2, c.pullLo));
      let lit = "";
      let move = "";
      if (spans.length) {
        css.push(stepKeyframes(id, LOOP, spans));
        css.push(stepKeyframes(`${id}m`, LOOP, spans, "transform", "translateY(5px)", "translateY(0)"));
        move = ` style="${anim(`${id}m`, LOOP, { timing: "step-end" })}"`;
        lit =
          `<g opacity="0" style="${anim(id, LOOP, { timing: "step-end" })}">` +
          `<path fill="${c.lit}" d="M0 -4h${D.w}v2h2v2h2v${D.h}h-2v2h-2v2h${-D.w}v-2h-2v-2h-2v${-D.h}h2v-2h2z"/>` +
          `${front(c, c.litFace)}</g>`;
      }
      // the dark slot behind it shows when the drawer slides
      body +=
        `<g transform="translate(${n2(x)} ${y})">` +
        (spans.length ? rect(2, 0, D.w - 4, 8, c.rim) : "") +
        `<g${move}><g shape-rendering="crispEdges">${front(c)}${lit}</g>${face}</g></g>`;
    });
    // the empty place in the third row belongs to Kuro
    for (let i = g.tools.length; i < COLS; i++) {
      const x = X0 + i * (D.w + D.gap);
      css.push(stepKeyframes("z0", 1.5, [[0, 0.75]]) + stepKeyframes("z1", 1.5, [[0.75, 1.5]]));
      body +=
        `<g transform="translate(${n2(x)} ${y})"><g shape-rendering="crispEdges">` +
        `<path fill="${c.rim}" d="M2 0h${D.w - 4}v2h2v${D.h - 4}h-2v2h${4 - D.w}v-2h-2v${4 - D.h}h2z"/>` +
        rect(2, 2, D.w - 4, 62, night ? "#0a0f2b" : "#8c7a5c") +
        `</g>` +
        `<g transform="translate(14 0)"><g style="${anim("z0", 1.5, { timing: "step-end" })}"><use href="#tb-2-0" width="70" height="70"/></g><g opacity="0" style="${anim("z1", 1.5, { timing: "step-end" })}"><use href="#tb-2-1" width="70" height="70"/></g></g>` +
        `<g shape-rendering="crispEdges">${rect(-2, 52, D.w + 4, 50, c.rim)}${rect(0, 54, D.w, 46, c.face)}${rect(0, 54, D.w, 2, c.faceHi)}${rect(0, 96, D.w, 4, c.faceLo)}` +
        rect(5, 62, D.w - 10, 18, c.plateLo) +
        rect(5, 62, D.w - 10, 16, c.plate) +
        rect(D.w / 2 - 12, 86, 24, 4, c.pull) +
        rect(D.w / 2 - 12, 90, 24, 2, c.pullLo) +
        `</g><text class="m" x="${D.w / 2}" y="74" text-anchor="middle" font-size="11" fill="${c.plateInk}">Kuro (QA)</text></g>`;
    }
  });

  const names = (codes) => codes.map((k) => missions.find((m) => m.code === k).name).join(", ");
  return svgDoc({
    width: W,
    height: H,
    title: "Tech stack and tools",
    desc:
      groups.map((g) => `${g.title.toLowerCase()}: ${g.tools.map((k) => (k.on ? `${k.name} (${names(k.on)})` : k.name)).join(", ")}.`).join(" ") +
      " Drawn as a parts cabinet: the drawers each project needs light up in turn, and Kuro the cat sleeps in one of them.",
    css: fontCSS(["mono"]) + css.join("") + reducedMotion,
    defs: frameDefs(t) + defs + kuroSymbols("tb", { rim: night ? "#4a58a8" : null, cells: ["2,0", "2,1"] }),
    body: frame(t, W, H, { label: "TECH STACK & TOOLS", meta: `${all.length} DRAWERS · LIT BY PROJECT`, seed: 21 }) + tabs + body,
  });
}
