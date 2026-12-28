// City maps: ground painting, scenery placement and collision. Units are 16px tiles.
import { noise, speck, rng, hex } from './pix.js';
import { props } from './props.js';
export const T = 16;
const M = { grass: 0, lawn: 1, path: 2, plaza: 3, sand: 4, water: 5, cobble: 6, road: 7 };

const maps = {
  lucknow: {
    w: 54, h: 40, spawn: [27, 31.4], fill: 'grass',
    tone: { grass: ['#8b9a68', '#95a472', '#7f8f5e'], lawn: ['#97a771', '#a1b07b', '#8b9b66'], path: ['#dcbd96', '#e2c6a2', '#cfae86'], plaza: ['#e6cfab', '#ead6b5', '#d9bf98'], cobble: ['#d6b590', '#dcbe9b', '#c9a681'], water: ['#6a9ba3', '#8fb7b4', '#5b8d99', '#50808e'], sand: ['#e6d0a4', '#ebd8b1', '#d9c092'] },
    paint: [['lawn', 'e', 13, 27.5, 9, 6], ['plaza', 'r', 3, 8, 17, 6], ['plaza', 'r', 22, 2, 11, 13], ['path', 'r', 25, 13, 5, 20], ['path', 'r', 10, 13, 4, 7], ['cobble', 'r', 1, 18, 53, 4], ['path', 'r', 39, 21, 4, 9], ['plaza', 'e', 41, 29, 5, 3], ['path', 'r', 43, 12, 4, 7], ['cobble', 'r', 38, 1, 15, 12], ['path', 'r', 12, 21, 3, 11], ['water', 'r', 0, 36, 54, 4], ['water', 'e', 3, 35, 8, 4], ['water', 'e', 47, 37, 10, 3], ['plaza', 'r', 22, 32, 11, 4]],
    props: [['imambara', 11, 9], ['rumi', 27.5, 13], ['haveli2', 17.6, 17.8], ['stallKebab', 35, 17.9], ['stallChaat', 40, 17.9], ['stallChikan', 5.6, 17.9], ['pavilion', 41, 28.6], ['fountain', 13.5, 28.8],
      ['cypress', 8.4, 26], ['cypress', 18.8, 26], ['marigold', 9.6, 31.4], ['bougain', 17.6, 31.4], ['neem', 3, 25.4], ['mango', 23, 25.6], ['neem', 33.4, 25.6], ['mango', 50, 27.4], ['gulmohar', 34.4, 32.4], ['neem', 1.9, 6], ['mango', 35.4, 7], ['neem', 47.6, 33],
      ['lamp', 24.4, 28.4], ['lamp', 30.6, 22.8], ['bench', 20.8, 34], ['boat', 16.5, 38.6], ['lotus', 5, 36.8], ['lotus', 46.5, 37.4]],
    maze: [39, 1, 4, 3, 5], mazeGift: 'rabbit', block: [[0, 0, 54, 1], [4, 0, 14, 6.5]],
    folk: [['cat', 30, 30.6], ['bear', 37.5, 19], ['parrot', 17.2, 28.6], ['owl', 41, 29.2]],
    relics: [], portals: [['goa', 51.6, 20], ['bangalore', 2.4, 20.4]], names: [['Rumi Darwaza', 27.5, 13], ['Imambara', 11, 9]],
    grade: ['#fff2d6', '#eabfae'], glow: 0.62, sky: 'kites',
  },
  goa: {
    w: 56, h: 42, spawn: [47, 19.8], fill: 'water',
    tone: { grass: ['#84a06f', '#8eaa79', '#789464'], lawn: ['#93ae7c', '#9db786', '#87a271'], path: ['#dfc49b', '#e5cda8', '#d2b48a'], plaza: ['#ebdcc4', '#efe2cd', '#dfcdb2'], water: ['#5fa3a8', '#96c6bf', '#4f939d', '#438391'], sand: ['#ecd7ab', '#f0deb8', '#dfc799'] },
    paint: [['sand', 'r', 19, 0, 37, 34], ['sand', 'e', 25, 28, 8, 7], ['sand', 'e', 46, 33, 14, 4], ['sand', 'e', 13, 8.5, 9.5, 7.5], ['sand', 'e', 7, 31, 4.6, 3.4], ['grass', 'r', 22, 0, 34, 25], ['grass', 'e', 14, 8, 7.5, 5.5], ['grass', 'e', 24, 20, 5, 5], ['plaza', 'r', 29, 10, 17, 5], ['path', 'r', 35, 14, 5, 13], ['path', 'r', 16, 18, 40, 3], ['path', 'e', 17.5, 14, 2, 5.5], ['path', 'r', 14, 9, 4, 3]],
    props: [['academy', 37.5, 10.6], ['lighthouse', 12, 9], ['shack1', 30, 29], ['festoon', 43.6, 16], ['surf', 24.4, 29.4], ['boat', 50, 33],
      ['brolly', 38.6, 32.6], ['brolly2', 44.6, 33.6], ['palm', 21, 25.4], ['palm2', 42, 26], ['palm', 48.6, 27.4], ['palm2', 8, 7.4], ['palm', 9.4, 12.6], ['palm2', 5.8, 30.8], ['palm', 28, 24], ['mango', 25.4, 14.4], ['neem', 25.4, 6.4], ['mango', 50.4, 8], ['bougain', 30.4, 11.4], ['bougain', 45, 11.4], ['bench', 31.4, 14.4], ['lamp', 34.4, 17.6], ['lamp', 40.6, 22.8], ['rocks', 4.6, 10.6], ['rocks', 31.4, 38.8], ['buoy', 15.2, 37.2], ['buoy', 20.8, 37.2], ['buoy', 15.6, 40.4], ['buoy', 20.4, 40.4]],
    block: [[0, 0, 56, 0.6], [30.5, 0, 14, 8]],
    folk: [['otter', 34, 12.4], ['turtle', 24, 33.4], ['crab', 33.6, 30.2], ['owl', 43.6, 16.8]],
    relics: [['atlas', 15, 10.2], ['pearl', 18, 39]], portals: [['lucknow', 52.6, 18.2], ['bangalore', 53, 24]], names: [],
    grade: ['#fff6e0', '#f3cdb2'], glow: 0.5, sky: 'gulls',
  },
  bangalore: {
    w: 58, h: 42, spawn: [30.5, 30.6], fill: 'grass',
    tone: { grass: ['#748f6d', '#7e9977', '#698362'], lawn: ['#83a07a', '#8da984', '#77946f'], path: ['#cdb5a6', '#d4beb0', '#bfa595'], plaza: ['#d2ccca', '#d9d3d1', '#c4bdbc'], water: ['#6b98a8', '#92b7bd', '#5c899c', '#517c90'], cobble: ['#bfb7bf', '#c6bfc6', '#b0a7b1'], road: ['#7f7e8b', '#888793', '#757481'], sand: ['#e0cba4', '#e6d3b0', '#d3bc92'] },
    paint: [['lawn', 'e', 13, 25, 12, 10], ['water', 'e', 12.5, 27, 7.5, 4.2], ['plaza', 'r', 6, 11, 15, 4], ['path', 'e', 13, 19.4, 9, 1.8], ['path', 'r', 12, 14, 3, 5], ['path', 'r', 20, 18, 9, 3], ['plaza', 'r', 25, 9, 14, 4], ['cobble', 'r', 28, 11, 5, 22], ['cobble', 'r', 28, 24, 30, 4], ['path', 'r', 32, 15, 14, 3], ['plaza', 'r', 41, 11, 14, 6], ['road', 'r', 0, 33, 58, 5]],
    props: [['glasshouse', 13.5, 10.8], ['library', 32, 8.8], ['finalGate', 48, 11.4], ['darshini', 37.2, 23.8], ['bookshop', 44, 23.8], ['tavern', 51.2, 23.8],
      ['auto', 20, 35.4], ['auto2', 24.6, 35.4], ['auto', 41, 36.8],
      ['jacaranda', 22, 17.2], ['jacaranda', 26.2, 25.4], ['jacaranda', 35.6, 20.8], ['tabebuia', 41, 20.4], ['raintree', 4.4, 20], ['tabebuia', 3.6, 28.6], ['jacaranda', 19.6, 32.4], ['raintree', 40.6, 8.4], ['tabebuia', 55.8, 11], ['jacaranda', 54, 20], ['tabebuia', 39, 32.4], ['jacaranda', 49, 32.4], ['raintree', 11, 41.6], ['tabebuia', 30, 41.6], ['raintree', 50, 41.6],
      ['hydrangea', 8, 15.8], ['hydrangea', 19, 15.8], ['bench', 9.6, 21.4], ['bench', 44, 28.8], ['lamp', 27.6, 21.4], ['lamp', 33.4, 30.2], ['lamp', 43.4, 17.6], ['lamp', 52.6, 17.6], ['lotus', 9, 25.6], ['lotus', 15.4, 29.2]],
    block: [[0, 0, 58, 1], [7, 0, 13, 8.6], [27, 0, 11, 6.6], [44, 0, 8, 10]],
    folk: [['squirrel', 40.4, 26.2], ['loris', 47.3, 25.2], ['owl', 51.4, 25.6], ['dog', 28.4, 35.8]],
    relics: [['lamp', 38, 16.8]], portals: [['goa', 55.8, 26.6], ['lucknow', 2.6, 15]], gate: [48, 11.4], names: [],
    grade: ['#f2e8ec', '#b5b2d6'], glow: 0.75, sky: 'petals',
  },
};
export const cityOrder = Object.keys(maps);

function carveMaze([ox, oy, cols, rows, seed]) {
  const r = rng(seed), W = cols * 3 + 1, H = rows * 3 + 1, wall = Array.from({ length: H }, () => Array(W).fill(false));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) wall[y][x] = x % 3 === 0 || y % 3 === 0;
  const seen = new Set(), start = (cols >> 1) + ',' + (rows - 1), dist = { [start]: 0 }, st = [start]; seen.add(start);
  let far = start;
  while (st.length) {
    const [x, y] = st[st.length - 1].split(',').map(Number);
    const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => x + a >= 0 && y + b >= 0 && x + a < cols && y + b < rows && !seen.has(x + a + ',' + (y + b)));
    if (!n.length) { st.pop(); continue; }
    const [a, b] = n[(r() * n.length) | 0], k = x + a + ',' + (y + b);
    for (const i of [1, 2]) a ? (wall[y * 3 + i][(x + (a > 0 ? 1 : 0)) * 3] = false) : (wall[(y + (b > 0 ? 1 : 0)) * 3][x * 3 + i] = false);
    dist[k] = dist[x + ',' + y] + 1; if (dist[k] > dist[far]) far = k; seen.add(k); st.push(k);
  }
  for (const i of [1, 2]) wall[H - 1][(cols >> 1) * 3 + i] = false;
  const out = []; wall.forEach((row, y) => row.forEach((on, x) => on && out.push([ox + x, oy + y])));
  const [fx, fy] = far.split(',').map(Number);
  return { walls: out, end: [ox + fx * 3 + 2, oy + fy * 3 + 2.4] };
}

const cache = {};
export function city(id) {
  if (cache[id]) return cache[id];
  const m = maps[id], W = m.w * T, H = m.h * T, grid = new Uint8Array(m.w * m.h).fill(M[m.fill]);
  for (const [mat, kind, x, y, a, b] of m.paint) for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) {
    const cx = tx + 0.5, cy = ty + 0.5;
    if (kind === 'r' ? cx > x && cx < x + a && cy > y && cy < y + b : ((cx - x) / a) ** 2 + ((cy - y) / b) ** 2 < 1) grid[ty * m.w + tx] = M[mat];
  }
  // Distance from shore, for water depth
  const depth = new Float32Array(grid.length).map((_, i) => (grid[i] === M.water ? 9 : 0));
  for (let k = 0; k < 9; k++) for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const i = y * m.w + x; if (depth[i]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < m.w && Y < m.h) depth[i] = Math.min(depth[i], depth[Y * m.w + X] + 1); } }

  const names = Object.keys(M), tone = names.map((n) => { const t = (m.tone[n] || m.tone.grass).map(hex), mix = (a, b) => a.map((v, i) => (v * 0.55 + b[i] * 0.45) | 0); return t.length > 3 ? t : [...t, mix(t[0], t[1]), mix(t[0], t[2])]; });
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d'), img = g.createImageData(W, H), px = img.data, mat = new Uint8Array(W * H), sparkle = [];
  const at = (x, y) => (y < 0 ? 0 : y >= m.h ? m.h - 1 : y) * m.w + (x < 0 ? 0 : x >= m.w ? m.w - 1 : x);
  const acc = new Float32Array(8), foam = document.createElement('canvas'); foam.width = W; foam.height = H;
  const fg = foam.getContext('2d'); fg.fillStyle = '#fff';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const jx = (noise(x / 11, y / 11) - 0.5) * 13, jy = (noise(x / 11 + 40, y / 11) - 0.5) * 13;
    const gx = (x + jx) / T - 0.5, gy = (y + jy) / T - 0.5, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
    const a = at(ix, iy), b = at(ix + 1, iy), c = at(ix, iy + 1), d = at(ix + 1, iy + 1), wa = (1 - fx) * (1 - fy), wb = fx * (1 - fy), wc = (1 - fx) * fy, wd = fx * fy;
    acc.fill(0); acc[grid[a]] += wa; acc[grid[b]] += wb; acc[grid[c]] += wc; acc[grid[d]] += wd;
    let k = 0, two = 0; for (let i = 1; i < 8; i++) if (acc[i] > acc[k]) k = i; for (let i = 0; i < 8; i++) if (i !== k && acc[i] > two) two = acc[i];
    const edge = acc[k] - two, t = tone[k], n = noise(x / 23, y / 17), s = speck(x, y);
    let col = t[0];
    if (k <= 1) { if (n > 0.6) col = t[3]; else if (n < 0.33) col = t[4]; if (edge < 0.14 && two > 0) col = t[2]; }
    else if (k === M.path || k === M.sand) { if (n > 0.6) col = t[1]; if (edge < 0.12) col = t[2]; }
    else if (k === M.plaza) { col = ((x >> 5) + (y >> 5)) & 1 ? t[0] : t[1]; if (edge < 0.12) col = t[2]; }
    else if (k === M.cobble) { const row = y >> 3, v = speck(((x + (row & 1) * 8) / 16) | 0, row); col = v > 0.8 ? t[1] : v < 0.1 ? t[2] : t[0]; if (edge < 0.12) col = t[2]; }
    else if (k === M.road) { if (edge < 0.2) col = t[1]; }
    else { const D = depth[a] * wa + depth[b] * wb + depth[c] * wc + depth[d] * wd + (noise(x / 19, y / 13) - 0.5) * 0.9; col = D < 0.95 ? t[1] : D < 2.1 ? t[0] : D < 4 ? t[2] : t[3]; if (edge < 0.16) col = [226, 232, 220]; else if (edge > 0.34 && edge < 0.44 && two > 0) fg.fillRect(x, y, 1, 1); if (s > 0.9994) sparkle.push([x, y, s * 9999]); }
    const i = (y * W + x) * 4; px[i] = col[0]; px[i + 1] = col[1]; px[i + 2] = col[2]; px[i + 3] = 255; mat[y * W + x] = k;
  }
  g.putImageData(img, 0, 0);
  // Grass tufts, wildflowers, shells, lane markings
  const r = rng(m.w * m.h), flower = id === 'lucknow' ? ['#e8c878', '#d99a72', '#f3e8d2'] : id === 'goa' ? ['#d9a0a4', '#f3ead8', '#e8d38c'] : ['#b9a4cc', '#d8b0b8', '#ece6e4'];
  for (let i = 0; i < m.w * m.h * 0.22; i++) {
    const x = (r() * (W - 8)) | 0, y = (r() * (H - 8)) | 0, k = mat[y * W + x], u = r();
    if (k <= 1 && mat[(y + 5) * W + x] === k && mat[y * W + x + 5] === k) {
      if (u < 0.5) { g.fillStyle = m.tone.grass[2]; g.fillRect(x, y, 1, 3); g.fillRect(x + 2, y - 1, 1, 4); g.fillRect(x + 4, y, 1, 3); }
      else { g.fillStyle = m.tone.grass[2]; g.fillRect(x + 1, y + 2, 1, 2); g.fillStyle = flower[(r() * 3) | 0]; g.fillRect(x, y, 3, 2); g.fillStyle = '#f0dc9a'; g.fillRect(x + 1, y, 1, 1); }
    } else if (k === M.sand && u < 0.25) { g.fillStyle = u < 0.1 ? '#d8b0a0' : '#f5ead2'; g.fillRect(x, y, 2, 2); }
  }
  if (id === 'bangalore') { g.fillStyle = '#b9b7bf'; for (let x = 4; x < W; x += 28) g.fillRect(x, 35.4 * T, 14, 2); }

  const solids = [], things = [];
  const place = (pid, tx, ty) => { const d = props[pid], x = Math.round(tx * T), y = Math.round(ty * T); things.push({ id: pid, d, x, y, z: y - d.base }); for (const [a, b, w, h] of d.solid) solids.push([x + a, y + b, w, h]); };
  for (const [pid, x, y, on] of m.props) if (on !== 0) place(pid, x, y);
  let relics = m.relics.map(([rid, x, y]) => ({ id: rid, x: x * T, y: y * T }));
  if (m.maze) { const z = carveMaze(m.maze); g.fillStyle = '#8a6350'; for (const [x, y] of z.walls) g.fillRect(x * T - 1, y * T - 11, 18, 28); const on = new Set(z.walls.map(String)); for (const [x, y] of z.walls) place(on.has(x + ',' + (y + 1)) ? 'wallTop' : 'wall', x + 0.5, y + 1); relics.push({ id: m.mazeGift, x: z.end[0] * T, y: z.end[1] * T }); }
  for (const [to, x, y] of m.portals) place('portal', x, y);
  for (const [x, y, w, h] of m.block || []) solids.push([x * T, y * T, w * T, h * T]);
  const folk = m.folk.map(([fid, x, y]) => { solids.push([x * T - 9, y * T - 7, 18, 7]); return { id: fid, x: Math.round(x * T), y: Math.round(y * T) }; });
  things.sort((a, b) => a.z - b.z);
  return (cache[id] = { id, W, H, ground: canvas, foam, mat, sparkle, solids, things, folk, relics, portals: m.portals.map(([to, x, y]) => ({ to, x: x * T, y: y * T })), gate: m.gate && { x: m.gate[0] * T, y: m.gate[1] * T }, spawn: { x: m.spawn[0] * T, y: m.spawn[1] * T }, grade: m.grade, glow: m.glow, sky: m.sky, names: m.names.map(([n, x, y]) => ({ n, x: x * T, y: y * T })), isWater: (x, y) => mat[(Math.min(H - 1, Math.max(0, y | 0))) * W + Math.min(W - 1, Math.max(0, x | 0))] === M.water });
}
export function blocked(c, x, y) {
  if (x < 8 || y < 10 || x > c.W - 8 || y > c.H - 3) return true;
  for (const [a, b, w, h] of c.solids) if (x + 5 > a && x - 5 < a + w && y > b && y - 5 < b + h) return true;
  return false;
}
// A little painted map of the whole city
export function chart(id, people) {
  const c = city(id), v = document.createElement('canvas'); v.width = c.W; v.height = c.H; const g = v.getContext('2d'); g.drawImage(c.ground, 0, 0);
  g.globalAlpha = 0.26; for (const t of c.things) if (t.d.shade) g.drawImage(t.d.shade, t.x - (t.d.c.width >> 1), t.y - 1); g.globalAlpha = 1;
  for (const t of c.things) g.drawImage(t.d.c, t.x - (t.d.c.width >> 1), t.y - t.d.c.height + 1);
  if (people) for (const f of c.folk) g.drawImage(people[f.id], f.x - 16, f.y - 33);
  evening(g, c, c.W, c.H); return v;
}
// The colour of the light, brightest at the top left. Each city has its own hour.
export function evening(g, c, w, h) {
  const l = g.createLinearGradient(0, 0, w * 0.55, h); l.addColorStop(0, c.grade[0]); l.addColorStop(1, c.grade[1]);
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; g.fillStyle = l; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
}

// Walking directions: spreads outwards from a target so that every spot knows which way is nearer.
// Prefers dry land, and keeps a little distance from walls.
const G8 = 8, open = {};
export function wayTo(c, tx, ty, reach) {
  const w = Math.ceil(c.W / G8), h = Math.ceil(c.H / G8), free = (open[c.id] ||= Uint8Array.from({ length: w * h }, (_, i) => { const x = (i % w) * G8, y = ((i / w) | 0) * G8; return blocked(c, x, y) ? 0 : c.isWater(x, y) ? 3 : blocked(c, x - 5, y) || blocked(c, x + 5, y) || blocked(c, x, y - 5) || blocked(c, x, y + 5) ? 2 : 1; }));
  const far = new Float64Array(w * h).fill(Infinity), heap = [];
  const push = (d, i) => { let k = heap.push([d, i]) - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], end = heap.pop(); if (heap.length) { heap[0] = end; let k = 0; for (;;) { let m = k; for (const n of [2 * k + 1, 2 * k + 2]) if (n < heap.length && heap[n][0] < heap[m][0]) m = n; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  for (let i = 0; i < far.length; i++) { const d = Math.hypot((i % w) * G8 - tx, ((i / w) | 0) * G8 - ty); if (free[i] && d < reach) { far[i] = d / G8; push(far[i], i); } }
  const near = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [-1, 1, 1.42], [1, -1, 1.42], [-1, -1, 1.42]];
  while (heap.length) { const [d, i] = pop(); if (d > far[i]) continue; const x = i % w, y = (i / w) | 0; for (const [a, b, l] of near) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (!free[j] || (a && b && (!free[y * w + X] || !free[Y * w + x]))) continue; const n = d + l * free[j]; if (n < far[j]) { far[j] = n; push(n, j); } } }
  return (x, y, steps) => { // the next few points on the way
    let X = Math.round(x / G8), Y = Math.round(y / G8), i = Y * w + X; const out = [];
    if (!(far[i] < Infinity)) { let b = Infinity; for (let a = -2; a <= 2; a++) for (let e = -2; e <= 2; e++) { const j = (Y + e) * w + X + a; if (far[j] < b) { b = far[j]; i = j; } } if (b === Infinity) return out; }
    for (let s = 0; s < steps; s++) { X = i % w; Y = (i / w) | 0; out.push([X * G8, Y * G8]); let b = far[i], n = i; for (const [a, e] of near) { const U = X + a, V = Y + e; if (U < 0 || V < 0 || U >= w || V >= h) continue; const j = V * w + U; if (far[j] < b && (!(a && e) || (free[Y * w + U] && free[V * w + X]))) { b = far[j]; n = j; } } if (n === i) break; i = n; }
    return out;
  };
}
