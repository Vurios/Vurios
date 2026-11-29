// Telemetry: the portfolio's record and this year on GitHub, redrawn daily.
import { svgDoc, fontCSS, esc, n2, measure } from "../lib/svg.mjs";
import { anim, reducedMotion } from "../lib/anim.mjs";
import { THEME, frame, frameDefs, pulseCSS } from "../lib/theme.mjs";
import { MONTHS } from "../lib/github.mjs";

const W = 1000;
const H = 380;
const pad2 = (v) => String(v).padStart(2, "0");
const shortDate = (iso) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;

/** Break an uppercase label into lines that fit `width` at `size`. */
function labelLines(text, size, width) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next, size) + next.length * 1.2 > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return [...lines, line];
}

function row(t, cells, { x0, y, width }) {
  const cw = width / cells.length;
  return cells
    .map(([value, label], i) => {
      const x = x0 + i * cw;
      const lines = labelLines(label, 11, cw - 22).slice(0, 2);
      return (
        (i ? `<rect x="${n2(x)}" y="${y - 44}" width="1" height="86" fill="${t.line}"/>` : "") +
        `<text class="m" x="${n2(x + (i ? 18 : 0))}" y="${y}" font-size="40" fill="${t.ink}">${esc(value)}</text>` +
        lines
          .map((l, j) => `<text class="m" x="${n2(x + (i ? 18 : 0))}" y="${y + 24 + j * 14}" font-size="11" letter-spacing="1.2" fill="${t.mute}">${esc(l)}</text>`)
          .join("")
      );
    })
    .join("");
}

function languages(t, langs, { x, y, width }) {
  const block = 6;
  const gap = 2;
  const slots = Math.floor(width / (block + gap));
  // hand out the blocks by largest remainder so they add up exactly
  const raw = langs.map((l) => l.share * slots);
  const counts = raw.map(Math.floor);
  let left = slots - counts.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => {
    if (left-- > 0) counts[i]++;
  });
  let bar = "";
  let k = 0;
  langs.forEach((l, i) => {
    const color = l.color ?? t.faint;
    for (let j = 0; j < counts[i]; j++, k++) bar += `<rect x="${x + k * (block + gap)}" y="${y}" width="${block}" height="14" fill="${color}"/>`;
  });
  let lx = x;
  let legend = "";
  for (const l of langs) {
    const text = `${l.name} ${(l.share * 100).toFixed(1)}%`;
    legend += `<rect x="${n2(lx)}" y="${y + 30}" width="9" height="9" fill="${l.color ?? t.faint}"/><text class="m" x="${n2(lx + 15)}" y="${y + 39}" font-size="12" fill="${t.mute}">${esc(text)}</text>`;
    lx += 15 + measure(text, 12) + 26;
  }
  return bar + legend;
}

export function telemetry(mode, { record, gh, now }) {
  const t = THEME[mode];
  const synced = `${now.getUTCDate()} ${MONTHS[now.getUTCMonth()]} ${now.getUTCFullYear()}`;
  const portfolioCells = [
    [pad2(record.honours), `HONOURS AT ${record.honoursAt.replace(/ ?CHALLENGE/, "")}`],
    [pad2(record.podiums), "HACKATHON PODIUMS"],
    [pad2(record.projects), "PROJECTS SHIPPED"],
    [pad2(record.internships), "INTERNSHIPS & TRAININGS"],
    [pad2(record.certificates), "CERTIFICATES"],
    [String(record.deansSince), "PRESIDENT'S & DEAN'S LIST SINCE"],
  ];
  const githubCells = [
    [String(gh.total), "CONTRIBUTIONS"],
    [String(gh.commits), "COMMITS"],
    [gh.busiest.month, `BUSIEST MONTH · ${gh.busiest.count} CONTRIBUTIONS`],
    [pad2(gh.publicRepos), "PUBLIC REPOS"],
    [gh.lastPush ? shortDate(gh.lastPush.at) : "—", gh.lastPush ? `LAST PUSH · ${gh.lastPush.repo.toUpperCase()}` : "LAST PUSH"],
  ];
  const sub = (y, text) => `<text class="m" x="30" y="${y}" font-size="11" letter-spacing="2" fill="${t.faint}">${esc(text)}</text>`;
  const body =
    frame(t, W, H, { label: "TELEMETRY", meta: `SYNCED ${synced}`, live: true, seed: 4 }) +
    sub(80, "FROM THE PORTFOLIO") +
    row(t, portfolioCells, { x0: 30, y: 136, width: W - 60 }) +
    sub(206, "FROM GITHUB · LAST 365 DAYS") +
    row(t, githubCells, { x0: 30, y: 262, width: W - 60 }) +
    sub(334, "LANGUAGES") +
    languages(t, gh.languages, { x: 140, y: 323, width: W - 140 - 30 });

  return svgDoc({
    width: W,
    height: H,
    title: "Telemetry",
    desc:
      `From the portfolio: ${record.honours} honours at ${record.honoursAt}, ${record.podiums} hackathon podiums, ${record.projects} projects shipped, ` +
      `${record.internships} internships and trainings, ${record.certificates} certificates, on the President's and Dean's List since ${record.deansSince}. ` +
      `From GitHub over the last year: ${gh.total} contributions, ${gh.commits} commits, busiest month ${gh.busiest.month} ${gh.busiest.year} with ${gh.busiest.count}, ` +
      `${gh.publicRepos} public repositories. Languages: ${gh.languages.map((l) => `${l.name} ${(l.share * 100).toFixed(1)}%`).join(", ")}.`,
    css: fontCSS(["mono"]) + pulseCSS(anim) + reducedMotion,
    defs: frameDefs(t),
    body,
  });
}
