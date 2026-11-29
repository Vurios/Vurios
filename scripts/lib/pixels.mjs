// A tiny pixel canvas that prints itself as SVG: one <path> per colour, with
// same-colour pixels merged into rectangles, so pixel art stays crisp at any
// zoom and the file stays small.

export class Pixels {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.data = new Array(w * h).fill(null);
  }

  inside(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  set(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && this.inside(x, y)) this.data[y * this.w + x] = c;
  }

  get(x, y) {
    return this.inside(x, y) ? this.data[y * this.w + x] : null;
  }

  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }

  disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) this.set(x, y, c);
  }

  /** Paint rows of characters; "." and " " are transparent. */
  sprite(x, y, rows, palette, { flip = false } = {}) {
    rows.forEach((row, j) => {
      [...row].forEach((ch, i) => {
        if (ch === "." || ch === " ") return;
        const c = palette[ch];
        if (!c) throw new Error(`no colour for "${ch}"`);
        this.set(flip ? x + row.length - 1 - i : x + i, y + j, c);
      });
    });
  }

  /** Rectangles covering every painted pixel, merged across rows. */
  rects() {
    const done = [];
    let open = new Map();
    for (let y = 0; y < this.h; y++) {
      const next = new Map();
      let x = 0;
      while (x < this.w) {
        const c = this.data[y * this.w + x];
        if (!c) {
          x++;
          continue;
        }
        let e = x;
        while (e + 1 < this.w && this.data[y * this.w + e + 1] === c) e++;
        const key = `${x},${e},${c}`;
        const r = open.get(key);
        if (r) {
          r.h++;
          open.delete(key);
          next.set(key, r);
        } else next.set(key, { x, y, w: e - x + 1, h: 1, c });
        x = e + 1;
      }
      for (const r of open.values()) done.push(r);
      open = next;
    }
    for (const r of open.values()) done.push(r);
    return done;
  }

  /** SVG paths, one per colour, at `scale` units per pixel. */
  toSVG(scale = 1, { x: ox = 0, y: oy = 0, attrs = "" } = {}) {
    const byColour = new Map();
    for (const r of this.rects()) {
      const d = `M${ox + r.x * scale} ${oy + r.y * scale}h${r.w * scale}v${r.h * scale}h${-r.w * scale}z`;
      byColour.set(r.c, (byColour.get(r.c) ?? "") + d);
    }
    return [...byColour.entries()].map(([c, d]) => `<path fill="${c}"${attrs} d="${d}"/>`).join("");
  }
}

/** Parse a multi-line pixel drawing into rows, dropping the blank edges. */
export function art(text) {
  const rows = text.split("\n");
  while (rows.length && !rows[0].trim()) rows.shift();
  while (rows.length && !rows[rows.length - 1].trim()) rows.pop();
  const indent = Math.min(...rows.filter((r) => r.trim()).map((r) => r.match(/^ */)[0].length));
  return rows.map((r) => r.slice(indent));
}
