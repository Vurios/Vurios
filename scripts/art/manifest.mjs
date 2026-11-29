// Payload manifest: which tools flew on which mission, read straight from
// each project's stack. A matrix instead of a wall of logos.
import { svgDoc, fontCSS, esc, n2, readJSON } from "../lib/svg.mjs";
import { THEME, frame, frameDefs } from "../lib/theme.mjs";
import { manifest, missions, alsoKnown } from "../lib/content.mjs";

const W = 1000;
const ROW = 34;
const icons = readJSON("data/icons.json").icons;

function table(t, rows, x, y) {
  const codes = missions.map((m) => m.code);
  const colX = (i) => x + 236 + i * 40;
  let out = codes
    .map((c, i) => `<text class="m" x="${colX(i) + 9}" y="${y}" text-anchor="middle" font-size="11" letter-spacing="1.2" fill="${t.faint}">${c}</text>`)
    .join("");
  rows.forEach((r, j) => {
    const ry = y + 22 + j * ROW;
    const icon = icons[r.icon];
    out +=
      `<rect x="${x}" y="${ry - 4}" width="${236 + codes.length * 40 - 22}" height="1" fill="${t.line}"/>` +
      `<g transform="translate(${x} ${ry + 4}) scale(.75)" fill="${t.mute}"><path d="${icon.d}"/></g>` +
      `<text class="m" x="${x + 30}" y="${ry + 18}" font-size="14" fill="${t.ink}">${esc(r.tool)}</text>` +
      `<text class="m" x="${x + 200}" y="${ry + 18}" text-anchor="end" font-size="11" fill="${t.faint}">×${r.on.length}</text>` +
      codes
        .map((c, i) => {
          const cx = colX(i);
          return r.on.includes(c)
            ? `<rect x="${cx}" y="${ry + 4}" width="18" height="18" rx="2" fill="${t.accent}"/><rect x="${cx + 3}" y="${ry + 7}" width="5" height="3" fill="#fff" opacity=".45"/>`
            : `<rect x="${cx + 7}" y="${ry + 11}" width="4" height="4" fill="${t.line2}"/>`;
        })
        .join("");
  });
  return out;
}

export function manifestSVG(mode) {
  const t = THEME[mode];
  const half = Math.ceil(manifest.length / 2);
  const tableH = 22 + half * ROW;
  const H = 96 + tableH + 92;
  const legend = missions.map((m) => `${m.code} ${m.name.toUpperCase()}`).join("  ·  ");
  const body =
    frame(t, W, H, { label: "PAYLOAD MANIFEST", meta: "WHAT FLEW ON WHICH MISSION", seed: 21 }) +
    table(t, manifest.slice(0, half), 30, 92) +
    table(t, manifest.slice(half), 524, 92) +
    `<text class="m" x="30" y="${96 + tableH + 30}" font-size="11" letter-spacing="1.2" fill="${t.faint}">${esc(legend)}</text>` +
    `<text class="m" x="30" y="${96 + tableH + 58}" font-size="12" letter-spacing="1.4" fill="${t.mute}"><tspan fill="${t.accent}">ALSO ON BOARD</tspan>  ${esc(alsoKnown.join(" · ").toUpperCase())}</text>`;
  return svgDoc({
    width: W,
    height: H,
    title: "Payload manifest: tools by project",
    desc:
      manifest.map((r) => `${r.tool}: ${r.on.map((c) => missions.find((m) => m.code === c).name).join(", ")}.`).join(" ") +
      ` Also on board: ${alsoKnown.join(", ")}.`,
    css: fontCSS(["mono"]),
    defs: frameDefs(t),
    body,
  });
}
