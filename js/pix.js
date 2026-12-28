// Tiny pixel-art toolkit: every sprite in the game is drawn by code with these helpers.
export const INK = '#2a2233';

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hash = (x, y) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const speck = hash;

export const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

export class Pix {
  constructor(w, h) {
    this.c = document.createElement('canvas');
    this.c.width = w; this.c.height = h;
    this.g = this.c.getContext('2d', { willReadFrequently: true });
    this.w = w; this.h = h;
  }
  r(x, y, w, h, c) { this.g.fillStyle = c; this.g.fillRect(x | 0, y | 0, w | 0, h | 0); return this; }
  p(x, y, c) { return this.r(x, y, 1, 1, c); }
  clear(x, y, w, h) { this.g.clearRect(x, y, w, h); return this; }
  // Filled ellipse with hard pixel edges
  e(cx, cy, rx, ry, c) {
    this.g.fillStyle = c;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      const t = 1 - ((y - cy) / (ry + 0.35)) ** 2;
      if (t <= 0) continue;
      const hw = rx * Math.sqrt(t);
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      this.g.fillRect(x0, y, x1 - x0 + 1, 1);
    }
    return this;
  }
  l(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    this.g.fillStyle = c;
    for (let i = 0; i <= n; i++) this.g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t);
    return this;
  }
  poly(pts, c) {
    this.g.fillStyle = c;
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
        const yy = y + 0.5;
        if ((ay <= yy && by > yy) || (by <= yy && ay > yy)) xs.push(ax + ((yy - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) this.g.fillRect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1);
    }
    return this;
  }
  // Rows of characters mapped to colours
  map(x, y, rows, pal) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) this.p(x + i, y + j, pal[ch]); }));
    return this;
  }
  // Onion dome: cols = [light, mid, dark]
  dome(cx, base, r, h, cols, tip = '#ffcf3f') {
    for (let i = 0; i < h; i++) {
      const t = (i + 1) / h;
      const w = t < 0.28 ? r * 0.75 * (t / 0.28) ** 1.7 : r * (0.75 + 0.3 * Math.sin(((t - 0.28) / 0.72) * Math.PI * 0.82));
      const y = base - h + i;
      for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
        const n = (x - cx) / (w + 0.01);
        this.p(x, y, n < -0.25 ? cols[0] : n > 0.45 ? cols[2] : cols[1]);
      }
    }
    this.r(cx, base - h - 4, 1, 5, tip).p(cx - 1, base - h - 2, tip).p(cx + 1, base - h - 2, tip);
    return this;
  }
  // Pointed arch opening; c = null cuts a hole
  arch(cx, base, hw, h, c) {
    for (let i = 0; i < h; i++) {
      const top = Math.min(h * 0.55, hw * 1.35);
      const w = i < top ? hw * Math.sqrt(1 - (1 - i / top) ** 1.7) : hw;
      const x0 = Math.round(cx - w), x1 = Math.round(cx + w);
      if (c) this.r(x0, base - h + i, x1 - x0 + 1, 1, c); else this.clear(x0, base - h + i, x1 - x0 + 1, 1);
    }
    return this;
  }
  // Puffy foliage shaded from overlapping spheres. tones = dark → light
  puff(circles, tones, seed = 1) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      let best = -1, nx = 0, ny = 0;
      for (const [cx, cy, r] of circles) {
        const dx = x - cx, dy = y - cy, z = r * r - dx * dx - dy * dy;
        if (z > best && z > 0) { best = z; nx = dx / r; ny = dy / r; }
      }
      if (best < 0) continue;
      const k = -(nx * 0.45 + ny * 0.8) + (noise(x / 2.2 + seed * 9, y / 2.2) - 0.5) * 1.1;
      this.p(x, y, tones[k < -0.45 ? 0 : k < 0.12 ? 1 : k < 0.62 ? 2 : 3]);
    }
    return this;
  }
  // One-pixel outline around everything drawn so far, in a deep shade of whatever it touches
  outline() {
    const { w, h } = this, d = this.g.getImageData(0, 0, w, h).data, ink = hex(INK);
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (on(x, y)) continue; const by = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([a, b]) => on(x + a, y + b)); if (!by.length) continue;
      const c = [0, 1, 2].map((i) => Math.round((by.reduce((n, [a, b]) => n + d[((y + b) * w + x + a) * 4 + i], 0) / by.length) * 0.36 + ink[i] * 0.42));
      this.g.fillStyle = `rgb(${c})`; this.g.fillRect(x, y, 1, 1);
    }
    return this;
  }
}
export const mk = (w, h, draw, outline = INK) => { const p = new Pix(w, h); draw(p); if (outline) p.outline(outline); return p.c; };

// Brings a drawing into the shared evening palette: quieter colour, warm lights, cool shadows. k = how much colour stays.
export function settle(c, k) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) {
    const y = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, t = y / 255 - 0.5, f = (v) => (y + (v - y) * k) * 0.95;
    d[i] = f(d[i]) + t * 16; d[i + 1] = f(d[i + 1]) + t * 4; d[i + 2] = f(d[i + 2]) - t * 18;
  }
  g.putImageData(im, 0, 0); return c;
}
// The long evening shadow of a sprite, cast down and to the right.
export function cast(c) {
  const w = c.width, h = c.height, H = Math.ceil(h * 0.42), n = document.createElement('canvas'); n.width = w + H; n.height = H;
  const g = n.getContext('2d'); for (let y = 0; y < H; y++) g.drawImage(c, 0, Math.max(0, h - 1 - Math.floor(y / 0.42)), w, 1, y, y, w, 1);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2b2a4a'; g.fillRect(0, 0, n.width, H); return n;
}
