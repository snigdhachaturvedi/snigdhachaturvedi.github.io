// Buildings, plants and street furniture. Each prop: sprite canvas, base = how many px of
// its height sit on the ground (used for depth), solid = collision boxes relative to the
// bottom-centre [x, y, w, h], glow = soft lights [x, y, radius, colour] from bottom-centre.
import { mk, rng, settle, cast, INK } from './pix.js';
const W = '#ffffff', GD = '#ffc42e', PK = '#ff5d8f', CR = '#fff1cf';
export const props = {};
const add = (id, w, h, draw, o = {}) => { const c = settle(mk(w, h, draw, o.outline === undefined ? INK : o.outline), 0.5); props[id] = { c, shade: o.flat || o.noShadow ? null : cast(c), solid: [], glow: [], base: 0, ...o }; };

// ---------- Trees ----------
const tree = (id, w, h, circles, tones, o = {}) => add(id, w, h, (p) => {
  const cx = w >> 1;
  p.poly([[cx - 3, h - 26], [cx + 3, h - 26], [cx + 5, h - 1], [cx - 5, h - 1]], o.bark || '#8a4a3c').r(cx - 3, h - 26, 2, 24, o.barkL || '#b56a4a');
  p.l(cx, h - 18, cx - 8, h - 30, o.bark || '#8a4a3c', 2).l(cx, h - 20, cx + 9, h - 32, o.bark || '#8a4a3c', 2);
  p.puff(circles, tones, id.length);
  const r = rng(id.length * 77);
  if (o.dots) for (let i = 0; i < o.n; i++) { const c = circles[(r() * circles.length) | 0], a = r() * 6.3, d = r() * c[2] * 0.8; p.r(c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d, 2, 1, o.dots[(r() * o.dots.length) | 0]); }
}, { solid: [[-6, -7, 12, 7]], canopy: true });
tree('neem', 52, 60, [[26, 18, 15], [14, 26, 12], [38, 25, 12], [26, 30, 12]], ['#0b6b5f', '#12915f', '#35c15e', '#9be85a']);
tree('mango', 56, 58, [[28, 18, 16], [15, 25, 13], [41, 25, 13], [28, 30, 13]], ['#0a5f52', '#0f8450', '#2bb04c', '#7ddb4c'], { dots: ['#ffb52e', '#ff8a2e'], n: 14 });
tree('jacaranda', 64, 66, [[32, 18, 16], [16, 25, 13], [48, 25, 13], [25, 32, 12], [40, 32, 12]], ['#4a1fa8', '#7038e0', '#a266ff', '#d7a8ff'], { dots: ['#f1dcff'], n: 16, bark: '#5b3560', barkL: '#8a5a86' });
tree('tabebuia', 58, 62, [[29, 18, 15], [15, 25, 12], [43, 25, 12], [29, 31, 12]], ['#c01f77', '#f0418f', '#ff7db4', '#ffc4dc'], { dots: ['#fff0f6'], n: 18, bark: '#6b3a55', barkL: '#9a5f7c' });
tree('raintree', 84, 70, [[42, 20, 18], [22, 26, 16], [62, 26, 16], [10, 32, 9], [74, 32, 9], [42, 32, 14]], ['#07604f', '#0c8a55', '#2fbb57', '#8fe35f']);
tree('gulmohar', 68, 60, [[34, 17, 14], [18, 23, 13], [50, 23, 13], [34, 28, 12]], ['#a81230', '#e8312f', '#ff6a3a', '#ffb25a'], { dots: ['#ffe07a'], n: 12 });
add('cypress', 20, 52, (p) => { p.r(8, 44, 4, 7, '#8a4a3c').puff([[10, 12, 6], [10, 20, 8], [10, 30, 9], [10, 38, 9]], ['#07604f', '#0c8a55', '#26b562', '#74e06e'], 4); }, { solid: [[-5, -6, 10, 6]] });
for (const [id, lean] of [['palm', 7], ['palm2', -7]]) add(id, 56, 66, (p) => {
  const tx = 28 + lean, ty = 17;
  for (let i = 0; i <= 46; i++) { const t = i / 46, x = 28 + lean * (1 - (1 - t) ** 2); p.r(x - 2, 64 - i, 4, 1, i % 5 ? '#c07a45' : '#8a4a2c').p(x - 2, 64 - i, '#e8a566'); }
  for (const [dx, dy, c] of [[-22, 14, '#0a8a5a'], [22, 14, '#0a8a5a'], [-10, 21, '#0a8a5a'], [12, 21, '#0a8a5a'], [-24, 3, '#17b565'], [24, 3, '#17b565'], [-17, -8, '#4fdd6b'], [17, -8, '#4fdd6b'], [0, -13, '#4fdd6b']])
    for (let i = 0; i <= 24; i++) { const t = i / 24, x = tx + dx * t, y = ty + dy * t - Math.sin(t * 3.1) * 5; const len = 1 + Math.sin(t * 3) * 5; p.r(x, y, 2, len, c); if (i % 3 === 0) p.r(x, y + len - 1, 1, 2, c); p.p(x, y, '#a8f56e'); }
  p.e(tx - 3, ty + 4, 2, 2, '#a85a2a').e(tx + 3, ty + 5, 2, 2, '#8a3f1c').e(tx, ty + 6, 2, 2, '#c97a3a');
}, { solid: [[-4, -5, 8, 5]] });
for (const [id, t, d] of [['bush', ['#0b6b5f', '#12915f', '#35c15e', '#9be85a'], null], ['bougain', ['#a3126b', '#e0218a', '#ff5fae', '#ffb0d6'], ['#fff0a8']], ['hydrangea', ['#3a3fd0', '#5a7bff', '#8fb0ff', '#dbe6ff'], ['#ffffff']], ['marigold', ['#d0560f', '#ff8a1e', '#ffb52e', '#ffe36e'], null]])
  add(id, 28, 20, (p) => { p.puff([[14, 10, 8], [7, 13, 6], [21, 13, 6]], t, 3); if (d) for (const [x, y] of [[8, 11], [14, 7], [19, 12], [13, 14]]) p.p(x, y, d[0]); p.r(4, 18, 20, 1, '#0b6b5f'); }, { solid: [[-10, -7, 20, 7]] });

// ---------- Lucknow ----------
const S = { l: '#ffe2a6', m: '#ffc777', d: '#ef9a55', dd: '#c9643f' }; // sandstone
add('rumi', 152, 142, (p) => {
  const cx = 76;
  p.r(12, 60, 128, 81, S.m).r(12, 60, 14, 81, S.l).r(118, 60, 22, 81, S.d);
  p.e(cx, 70, 52, 52, S.m).e(cx - 3, 68, 48, 49, S.l);
  for (let i = 0; i <= 26; i++) { const a = Math.PI * (1 + i / 26), x = cx + Math.cos(a) * 54, y = 70 + Math.sin(a) * 54; p.e(x, y, 2, 3, i % 2 ? '#ff8f5a' : CR).p(x, y - 2, W); }
  p.r(24, 70, 104, 71, S.m);
  p.arch(cx, 141, 46, 116, '#ff8f5a').arch(cx, 141, 42, 110, CR).arch(cx, 141, 39, 105, '#e0563f');
  for (let i = 0; i <= 16; i++) { const a = Math.PI * (1 + i / 16); p.e(cx + Math.cos(a) * 36, 78 + Math.sin(a) * 38, 2, 2, '#ffb27a'); }
  p.arch(cx, 141, 33, 92, '#b83a4a').arch(cx, 141, 30, 87, '#ff9f6a');
  p.r(47, 100, 59, 41, S.d).r(47, 97, 59, 3, CR).r(47, 95, 59, 2, '#e0563f');
  for (const x of [57, 95]) p.arch(x, 141, 6, 26, '#b83a4a').arch(x, 141, 4, 23, '#6b2450');
  for (const x of [57, 76, 95]) p.arch(x, 92, 5, 13, '#7a2a55');
  p.arch(cx, 141, 14, 40, CR).arch(cx, 141, 12, 37, null);
  for (const x of [5, 133]) { p.r(x, 62, 14, 79, S.m).r(x, 62, 4, 79, S.l).r(x + 10, 62, 4, 79, S.d); for (const y of [70, 88, 106, 124]) p.arch(x + 7, y + 11, 3, 10, '#a83c4c').r(x - 1, y + 13, 16, 2, CR); p.r(x - 1, 60, 16, 3, CR).dome(x + 7, 60, 8, 14, [CR, S.m, S.d]); }
  p.r(66, 13, 21, 8, S.l).r(80, 13, 7, 8, S.d).r(64, 20, 25, 3, CR); for (const x of [70, 76, 82]) p.arch(x, 20, 2, 6, '#a83c4c'); p.dome(cx, 13, 9, 10, [CR, S.l, S.d], '#ff5d3a');
  p.clear(64, 138, 25, 4);
}, { base: 8, solid: [[-72, -14, 58, 14], [14, -14, 58, 14]], glow: [[0, -60, 60, '#ffb45e']] });
add('imambara', 218, 116, (p) => {
  p.g.translate(2, 0);
  p.r(6, 58, 202, 57, S.m).r(6, 58, 202, 4, CR).r(6, 100, 202, 15, S.l).r(6, 98, 202, 2, S.dd);
  for (let i = 0; i < 9; i++) { const x = 25 + i * 20.5 | 0, big = i === 4; p.arch(x, 98, big ? 9 : 7, big ? 34 : 28, S.dd).arch(x, 98, big ? 7 : 5, big ? 31 : 25, '#6b2450').p(x, 80, GD); }
  for (let x = 8; x < 206; x += 5) p.r(x, 53, 3, 5, S.l).p(x + 1, 52, CR);
  p.r(50, 38, 114, 16, S.m).r(50, 38, 114, 2, CR); for (let x = 56; x < 160; x += 9) p.arch(x, 52, 3, 10, '#a83c4c'); for (let x = 51; x < 163; x += 5) p.r(x, 34, 3, 4, S.l);
  for (const x of [6, 50, 164, 208]) { const b = x === 6 || x === 208 ? 58 : 38; p.r(x - 4, b - 10, 9, b === 58 ? 67 : 26, S.l).r(x + 2, b - 10, 3, b === 58 ? 67 : 26, S.d).r(x - 5, b - 11, 11, 2, CR).dome(x, b - 11, 5, 9, [CR, '#ffd68a', S.d]); }
  p.r(90, 24, 34, 12, S.l).r(114, 24, 10, 12, S.d); for (const x of [97, 107, 117]) p.arch(x, 35, 3, 8, '#a83c4c'); p.dome(107, 24, 15, 19, [CR, '#ffd68a', S.d]);
  p.r(88, 106, 38, 3, CR).r(84, 109, 46, 3, W).r(80, 112, 54, 3, CR);
}, { base: 6, solid: [[-102, -40, 204, 38]], glow: [[0, -30, 70, '#ffb45e']] });
add('wall', 16, 26, (p) => { p.r(0, 0, 16, 14, S.l).r(0, 13, 16, 1, W).r(0, 14, 16, 12, S.d).r(0, 14, 16, 1, S.dd).r(3, 18, 3, 5, S.dd).r(10, 18, 3, 5, S.dd).r(0, 24, 16, 2, S.dd); }, { outline: null, solid: [[-8, -16, 16, 16]], noShadow: true });
const awning = (p, x, y, w, a, b) => { for (let i = 0; i < w; i += 6) { const c = (i / 6) % 2 ? a : b; p.r(x + i, y, Math.min(6, w - i), 9, c).e(x + i + 2.5, y + 9, 2, 2, c); } p.r(x, y, w, 1, W); };
const stall = (id, a, b, goods, sign) => add(id, 62, 58, (p) => {
  p.r(6, 18, 3, 38, '#8a4a3c').r(53, 18, 3, 38, '#8a4a3c').r(9, 20, 44, 22, '#5b2350');
  goods(p);
  p.r(4, 40, 54, 16, '#c46a3c').r(4, 40, 54, 3, '#ffb56e'); for (let x = 8; x < 58; x += 9) p.r(x, 44, 1, 12, '#9a4530');
  awning(p, 2, 10, 58, a, b); p.r(18, 2, 26, 8, sign).r(18, 2, 26, 1, W); p.r(22, 5, 18, 2, W);
  p.e(10, 25, 2, 3, GD).e(52, 25, 2, 3, GD);
}, { base: 4, solid: [[-28, -18, 56, 18]], glow: [[0, -30, 40, '#ffb45e']] });
stall('stallKebab', '#ff4f4f', '#fff1cf', (p) => { for (let i = 0; i < 6; i++) p.r(14 + i * 6, 26, 1, 14, '#dfe6ff').r(13 + i * 6, 29, 3, 7, i % 2 ? '#d9582a' : '#b83c1f'); p.r(12, 38, 38, 2, '#ff9f1e').r(16, 37, 4, 1, '#ffe36e').r(30, 37, 6, 1, '#ffe36e'); }, '#c4124a');
stall('stallChikan', '#ff7db4', '#ffffff', (p) => { ['#bff5e6', '#fff', '#ffd1e4', '#e2d2ff', '#fff3bf'].forEach((c, i) => { p.r(12 + i * 8, 23, 7, 15, c); p.p(14 + i * 8, 27, PK).p(16 + i * 8, 30, '#8a46e0').p(14 + i * 8, 33, '#1fc79a'); }); }, '#8a2be2');
stall('stallIttar', '#1fc79a', '#fff1cf', (p) => { p.r(11, 29, 40, 1, S.m); ['#ff5d8f', '#ffc42e', '#8a46e0', '#18b7e8', '#ff8a1e'].forEach((c, i) => { p.r(13 + i * 8, 24, 4, 5, c).p(14 + i * 8, 22, GD).p(13 + i * 8, 25, W).r(12 + i * 8, 34, 5, 5, c).r(14 + i * 8, 32, 1, 2, GD); }); }, '#0a6b6a');
stall('stallChaat', '#ffc42e', '#ff5d3a', (p) => { for (let i = 0; i < 4; i++) p.e(16 + i * 10, 36, 4, 3, '#e8a13a').e(16 + i * 10, 34, 3, 1, W).p(15 + i * 10, 34, '#1fc79a').p(17 + i * 10, 33, '#ff2f55'); }, '#12915f');
const haveli = (id, wall, light, dark, trim, shut) => add(id, 70, 82, (p) => {
  p.r(6, 20, 58, 61, wall).r(6, 20, 8, 61, light).r(54, 20, 10, 61, dark).r(4, 16, 62, 5, trim).r(4, 16, 62, 1, W);
  for (let x = 5; x < 64; x += 6) p.r(x, 12, 4, 4, trim);
  for (const x of [19, 35, 51]) { p.arch(x, 47, 6, 21, trim).arch(x, 47, 4, 18, shut).r(x, 32, 1, 15, trim); }
  p.r(6, 48, 58, 6, trim).r(6, 48, 58, 1, W); for (let x = 8; x < 63; x += 4) p.r(x, 50, 1, 4, dark);
  p.arch(35, 81, 8, 23, trim).arch(35, 81, 6, 20, '#5b2350').r(35, 62, 1, 19, '#8a4a3c'); for (const x of [16, 54]) p.r(x - 4, 61, 9, 11, trim).r(x - 3, 62, 7, 9, '#ffe07a').r(x, 62, 1, 9, trim);
}, { base: 4, solid: [[-30, -30, 60, 29]], glow: [[-19, -14, 18, '#ffd76a'], [19, -14, 18, '#ffd76a']] });
haveli('haveli1', '#ff8f7a', '#ffb8a2', '#e0635f', CR, '#0f9a8c'); haveli('haveli2', '#5fd6c0', '#9ff0dc', '#2fa99c', W, '#c42a78'); haveli('haveli3', '#ffc95e', '#ffe39a', '#ee9a3a', W, '#2b56e8');
haveli('house4', '#c79bff', '#e6ccff', '#9466e0', W, '#0f9a8c'); haveli('house5', '#7fc4ff', '#bfe2ff', '#4a93e0', W, '#ff5d3a');
add('wallTop', 16, 26, (p) => { p.r(0, 0, 16, 26, S.l); }, { outline: null, solid: [[-8, -16, 16, 16]], noShadow: true });
add('fountain', 62, 46, (p) => { p.e(31, 32, 29, 12, S.d).e(31, 30, 29, 12, CR).e(31, 30, 25, 9, '#12a8d8').e(28, 28, 18, 5, '#5fe0f5').r(28, 14, 6, 16, CR).r(32, 14, 2, 16, S.d).e(31, 14, 10, 4, CR).e(31, 13, 8, 2, '#5fe0f5').l(31, 4, 31, 12, W).l(26, 7, 23, 14, '#c8f6ff').l(36, 7, 39, 14, '#c8f6ff').l(28, 5, 26, 7, W).l(34, 5, 36, 7, W); }, { base: 10, solid: [[-28, -24, 56, 22]] });
add('pavilion', 78, 72, (p) => { p.e(39, 64, 36, 7, S.d).e(39, 62, 36, 7, CR).r(12, 58, 54, 5, '#c4124a').r(14, 59, 50, 1, GD); for (const x of [10, 28, 47, 65]) p.r(x, 30, 4, 32, CR).r(x + 3, 30, 1, 32, S.d); p.r(5, 26, 68, 6, S.m).r(5, 26, 68, 2, W); for (const x of [21, 39, 57]) p.arch(x, 38, 8, 8, null); p.dome(39, 27, 21, 21, ['#9ff0dc', '#35c9b0', '#159a90']).dome(11, 27, 6, 9, ['#9ff0dc', '#35c9b0', '#159a90']).dome(67, 27, 6, 9, ['#9ff0dc', '#35c9b0', '#159a90']); }, { base: 14, solid: [[-34, -20, 68, 12]], glow: [[0, -24, 40, '#ffe07a']] });
add('boat', 54, 32, (p) => { p.poly([[2, 16], [52, 16], [44, 28], [10, 28]], '#e0563f').r(3, 16, 48, 3, '#ffb56e').r(12, 25, 32, 2, '#a83040').r(14, 4, 26, 3, GD).r(16, 7, 2, 10, '#8a4a3c').r(36, 7, 2, 10, '#8a4a3c').r(14, 3, 26, 1, W); }, { solid: [[-22, -12, 44, 11]] });

// ---------- Goa ----------
add('academy', 224, 112, (p) => {
  p.r(6, 50, 212, 61, '#fff6e4').r(6, 50, 212, 4, '#ff8a4a').r(6, 78, 212, 2, '#e8d5c8').r(6, 105, 212, 6, '#e8c8b4').r(190, 54, 28, 51, '#f0ddd8');
  for (let i = 0; i < 12; i++) if (i < 4 || i > 7) { const x = 18 + i * 17; for (const y of [59, 84]) p.r(x - 4, y, 10, 14, '#2f9fe0').r(x - 4, y, 10, 3, '#9fe6ff').r(x, y, 1, 14, W).r(x - 5, y + 14, 12, 2, '#ff8a4a'); }
  p.r(80, 34, 64, 77, '#fffaf0').r(130, 34, 14, 77, '#f0ddd8').r(78, 30, 68, 5, '#ff8a4a').r(78, 30, 68, 1, '#ffc59a');
  for (const x of [88, 102, 121, 135]) p.r(x - 2, 60, 5, 46, W).r(x + 1, 60, 2, 46, '#e0c8d0').r(x - 3, 58, 7, 3, '#ff8a4a').r(x - 3, 104, 7, 3, '#ff8a4a');
  p.poly([[78, 58], [112, 40], [146, 58]], '#ff8a4a').poly([[86, 57], [112, 44], [138, 57]], '#fffaf0').e(112, 52, 4, 4, GD).p(112, 52, INK).r(112, 50, 1, 2, INK).arch(112, 111, 8, 32, '#2f7dff').arch(112, 111, 6, 29, '#153a8a').r(112, 86, 1, 25, GD);
  p.r(96, 20, 32, 11, '#fffaf0').r(120, 20, 8, 11, '#f0ddd8').dome(112, 21, 17, 17, ['#a5e8ff', '#38b2f0', '#1a78cc']);
  p.r(82, 107, 60, 2, W).r(76, 109, 72, 2, CR);
}, { base: 5, solid: [[-106, -36, 212, 35]], glow: [[0, -20, 30, '#ffe9a0']] });
add('lighthouse', 44, 104, (p) => { p.poly([[13, 26], [31, 26], [37, 102], [7, 102]], W); for (const y of [36, 60, 84]) { const a = (y - 26) / 76 * 6; p.poly([[13 - a, y], [31 + a, y], [31 + a + 1, y + 12], [12 - a, y + 12]], '#ff4f5e'); } p.poly([[26, 26], [31, 26], [37, 102], [30, 102]], 'rgba(90,30,120,.22)').r(9, 23, 26, 4, INK).r(14, 12, 16, 11, '#ffe97a').r(17, 12, 3, 11, W).r(14, 12, 2, 11, '#ff4f5e').r(28, 12, 2, 11, '#ff4f5e').poly([[11, 12], [33, 12], [22, 3]], '#ff4f5e').r(22, 1, 1, 3, GD).arch(22, 102, 5, 15, '#153a8a'); }, { base: 4, solid: [[-15, -12, 30, 11]], glow: [[0, -86, 46, '#fff0a0']] });
const shack = (id, a, b, sign) => add(id, 84, 70, (p) => {
  for (const x of [10, 38, 70]) p.r(x, 30, 3, 39, '#b56a3a').r(x, 30, 1, 39, '#e8a566'); p.r(13, 34, 57, 20, '#7a2f4c').r(16, 38, 51, 1, '#ffb56e'); ['#ff5d8f', '#1fc79a', GD, '#18b7e8', '#ff8a1e', '#8a46e0', W].forEach((c, i) => p.r(18 + i * 7, 32, 3, 6, c));
  p.r(7, 50, 70, 19, a).r(7, 50, 70, 3, W); for (let x = 7; x < 77; x += 10) p.r(x, 53, 5, 16, b);
  p.poly([[42, 3], [82, 28], [80, 34], [4, 34], [2, 28]], '#e8a83a').poly([[42, 3], [30, 20], [4, 34], [2, 28]], '#ffd36e'); for (let i = 0; i < 26; i++) p.l(8 + i * 2.8, 26 + (i % 3) * 3, 6 + i * 2.8, 31 + (i % 3) * 2, i % 2 ? '#c4802a' : '#fff0a8'); p.r(26, 12, 32, 10, sign).r(26, 12, 32, 1, W).r(30, 16, 24, 2, W);
}, { base: 4, solid: [[-36, -22, 72, 21]], glow: [[-20, -30, 26, '#ffb45e'], [20, -30, 26, '#ffb45e']] });
shack('shack1', '#18b7e8', '#0c86c4', '#ff3d7f'); shack('shack2', '#ff7a3a', '#e0503a', '#0f9a8c');
for (const [id, a, b] of [['brolly', '#ff3d7f', '#ffffff'], ['brolly2', '#ffc42e', '#18b7e8']]) add(id, 42, 40, (p) => { p.r(20, 16, 2, 22, W); p.e(21, 14, 19, 12, a).clear(0, 17, 42, 1); for (const x of [8, 20, 32]) p.poly([[21, 3], [x - 3, 17], [x + 4, 17]], b); p.clear(0, 18, 19, 10).clear(23, 18, 19, 10).r(20, 17, 2, 21, W).e(29, 36, 9, 2, a).r(20, 1, 2, 2, GD); }, { solid: [[-2, -4, 4, 4]] });
add('surf', 34, 44, (p) => { for (const [x, a, b] of [[7, '#ff5d3a', GD], [17, '#18b7e8', W], [27, '#8a46e0', '#ff9fc6']]) p.e(x, 22, 4, 20, a).r(x, 6, 1, 34, b).r(x - 3, 20, 7, 3, b); }, { solid: [[-14, -6, 28, 6]] });
add('buoy', 16, 20, (p) => { p.poly([[8, 2], [13, 13], [3, 13]], '#ff4f5e').r(5, 8, 6, 3, W).e(8, 15, 6, 3, '#ff4f5e').r(8, 0, 1, 2, GD); }, {});
add('rocks', 34, 22, (p) => { p.puff([[11, 12, 9], [23, 14, 7]], ['#4d3b86', '#7462b8', '#a294dd', '#d8ccff'], 7); }, { solid: [[-14, -10, 28, 10]] });
add('festoon', 116, 40, (p) => { p.r(2, 4, 2, 35, '#8a4a3c').r(112, 4, 2, 35, '#8a4a3c'); for (let i = 0; i <= 108; i++) p.p(4 + i, 5 + Math.sin(i / 108 * Math.PI) * 9, INK); ['#ff5d8f', GD, '#1fc79a', '#18b7e8', '#ff8a1e', '#c79bff', PK, GD].forEach((c, i) => { const x = 11 + i * 13; p.e(x, 8 + Math.sin((x - 4) / 108 * Math.PI) * 9, 2, 3, c); }); }, { solid: [[-57, -3, 4, 3], [53, -3, 4, 3]], glow: [[-38, -28, 16, '#ff9fc6'], [-8, -24, 16, '#bfffe8'], [22, -25, 16, '#ffe07a'], [44, -30, 14, '#ffc4e8']] });

// ---------- Bangalore ----------
add('glasshouse', 200, 108, (p) => {
  const G = ['#d4fbff', '#8eeaf5', '#4cc6e6'];
  p.r(8, 58, 184, 49, G[1]).poly([[8, 58], [30, 44], [170, 44], [192, 58]], G[0]); p.r(62, 38, 76, 69, G[1]).e(100, 40, 38, 24, G[0]).e(108, 44, 28, 18, G[1]).r(62, 42, 76, 65, G[1]).r(64, 44, 24, 60, G[0]);
  p.puff([[24, 94, 9], [40, 90, 11], [160, 92, 11], [176, 95, 9], [78, 92, 9], [122, 92, 9]], ['#0c8a55', '#1ca763', '#4fd07c', '#a5f09a'], 6);
  for (let x = 8; x <= 192; x += 12) p.r(x, 58, 1, 49, W); for (let x = 62; x <= 138; x += 11) p.r(x, 28, 2, 79, W);
  for (const y of [57, 74]) p.r(6, y, 188, 2, W); for (const y of [40, 57]) p.r(61, y, 79, 3, W); for (let i = 0; i <= 30; i++) { const a = Math.PI * (1 + i / 30); p.r(100 + Math.cos(a) * 39, 40 + Math.sin(a) * 25, 2, 2, W).r(100 + Math.cos(a) * 24, 40 + Math.sin(a) * 25, 1, 1, W); }
  p.r(6, 104, 188, 3, '#c9d3ff').arch(100, 107, 12, 34, W).arch(100, 107, 9, 30, '#1a7a8a').r(100, 77, 1, 30, W).dome(100, 16, 8, 9, [W, '#c8f6ff', G[2]]); p.clear(0, 0, 62, 20).clear(140, 0, 60, 20);
}, { base: 5, solid: [[-94, -34, 188, 33]], glow: [[0, -40, 60, '#c8fff0']] });
add('library', 176, 96, (p) => {
  const R = '#e8484a', RL = '#ff7d6b', RD = '#b32a4a';
  p.r(6, 34, 164, 61, R).r(6, 34, 164, 3, W).r(140, 37, 30, 58, RD).r(6, 37, 8, 58, RL).r(6, 88, 164, 7, '#ffd9b0'); for (let i = 0; i < 10; i++) if (i < 4 || i > 5) p.arch(18 + i * 15.6, 80, 5, 26, W).arch(18 + i * 15.6, 80, 3, 23, '#3a2a7a');
  p.r(64, 22, 48, 73, RL).r(100, 22, 12, 73, R).poly([[60, 24], [88, 6], [116, 24]], W).poly([[68, 22], [88, 10], [108, 22]], R).e(88, 18, 3, 3, GD); for (const x of [68, 78, 98, 108]) p.r(x - 2, 28, 5, 62, W).r(x + 1, 28, 2, 62, '#e6d0ea'); p.arch(88, 95, 7, 34, W).arch(88, 95, 5, 30, '#3a2a7a').r(60, 89, 56, 2, W).r(56, 92, 64, 3, CR);
}, { base: 5, solid: [[-82, -34, 164, 33]], glow: [[0, -20, 26, '#ffe07a']] });
const shop = (id, w, wall, wl, wd, aw, sign, window, icon) => add(id, w, 78, (p) => {
  p.r(5, 14, w - 10, 63, wall).r(5, 14, 6, 63, wl).r(w - 15, 14, 10, 63, wd).r(2, 9, w - 4, 6, wd).r(2, 9, w - 4, 2, W);
  for (let x = 14; x < w - 18; x += 16) p.r(x, 19, 10, 12, W).r(x + 1, 20, 8, 10, '#ffe58a').r(x + 5, 20, 1, 10, W);
  p.r(9, 34, w - 18, 8, sign).r(9, 34, w - 18, 1, W); icon(p); awning(p, 7, 43, w - 14, ...aw);
  p.r(11, 54, w - 40, 17, W).r(12, 55, w - 42, 15, '#5b2350'); window(p); p.r(w - 26, 53, 13, 24, '#8a3f3c').r(w - 24, 55, 9, 9, '#ffe07a').p(w - 16, 67, GD).r(5, 74, w - 32, 3, wd);
}, { base: 4, solid: [[-(w / 2) + 5, -28, w - 10, 27]], glow: [[-10, -14, 34, '#ffc76a']] });
shop('darshini', 92, '#ffe27a', '#fff3b8', '#f0b03a', ['#12a870', '#ffffff'], '#d12f3f', (p) => { for (let i = 0; i < 4; i++) p.e(18 + i * 11, 66, 4, 2, W).e(18 + i * 11, 64, 3, 1, i % 2 ? '#ffb03a' : W); p.r(13, 57, 40, 1, '#ffcf57'); for (let i = 0; i < 6; i++) p.r(15 + i * 7, 58, 3, 4, '#ffcf57').r(14 + i * 7, 58, 5, 1, '#fff0a8'); }, (p) => p.r(24, 37, 44, 2, '#fff0a8'));
shop('bookshop', 98, '#3fa7f0', '#8fd0ff', '#2270c8', ['#ff5d8f', '#fff1cf'], '#2b1f7f', (p) => { const r = rng(5), c = ['#ff5d3a', GD, '#1fc79a', '#8a46e0', PK, '#18b7e8', W]; for (const y of [56, 63]) { for (let x = 13; x < 68; x += 3) { const h = 4 + (r() * 3 | 0); p.r(x, y + 7 - h, 2, h, c[r() * 7 | 0]); } p.r(12, y + 7, 56, 1, '#c98a4f'); } }, (p) => p.r(26, 37, 46, 2, GD));
shop('tavern', 100, '#a86ae8', '#d0a0ff', '#6f38b8', ['#ffc42e', '#6f38b8'], '#7a1f4a', (p) => { for (let i = 0; i < 5; i++) p.r(15 + i * 11, 61, 6, 8, '#ffb52e').r(15 + i * 11, 59, 6, 3, W).r(21 + i * 11, 63, 2, 4, '#ffb52e'); }, (p) => p.r(26, 37, 48, 2, '#ffe07a'));
for (const [id, body, d] of [['auto', '#ffd21e', '#f0a010'], ['auto2', '#2fcf7a', '#149a5a']]) add(id, 48, 40, (p) => { p.poly([[8, 4], [36, 4], [43, 18], [44, 32], [4, 32], [4, 10]], body).r(4, 24, 40, 8, d).r(8, 3, 28, 4, INK).r(10, 10, 12, 13, '#5b2350').r(25, 10, 11, 9, '#c8f6ff').l(27, 17, 32, 11, W).r(12, 17, 8, 6, '#c4124a').e(11, 33, 5, 5, INK).e(38, 33, 5, 5, INK).e(11, 33, 2, 2, '#dfe6ff').e(38, 33, 2, 2, '#dfe6ff').e(43, 23, 2, 2, W).r(24, 26, 10, 2, W); }, { solid: [[-20, -12, 40, 12]], glow: [[20, -16, 16, '#fff0a0']] });
add('lotus', 30, 14, (p) => { p.e(8, 9, 7, 3, '#12a870').e(22, 8, 6, 3, '#1cc47e').e(14, 7, 4, 3, '#ff7db4').e(14, 5, 2, 3, '#ffd0e4').p(14, 5, GD); }, { flat: true });
add('finalGate', 132, 128, (p) => {
  const A = ['#e2ccff', '#b48aff', '#7a48e0', '#4c1fb8'];
  p.r(10, 46, 112, 81, A[1]).r(10, 46, 14, 81, A[0]).r(108, 46, 14, 81, A[2]).e(66, 50, 46, 40, A[1]).e(62, 48, 40, 37, A[0]).r(20, 50, 92, 77, A[1]);
  for (let i = 0; i <= 18; i++) { const a = Math.PI * (1 + i / 18); p.e(66 + Math.cos(a) * 44, 50 + Math.sin(a) * 39, 3, 3, GD).p(66 + Math.cos(a) * 44 - 1, 49 + Math.sin(a) * 39, W); }
  p.arch(66, 127, 34, 86, A[3]).arch(66, 127, 30, 81, GD).arch(66, 127, 27, 77, '#1b1160'); for (const [x, y, c] of [[52, 90, W], [76, 76, '#9af0ff'], [66, 62, GD], [60, 108, PK], [82, 100, W], [48, 112, '#9af0ff'], [70, 92, '#d7a8ff'], [80, 118, GD]]) p.p(x, y, c).p(x + 1, y, c);
  for (const [x, c] of [[13, '#ffc777'], [119, '#4cc6e6']]) p.r(x - 9, 38, 19, 89, A[1]).r(x - 9, 38, 5, 89, A[0]).r(x + 5, 38, 5, 89, A[2]).r(x - 11, 36, 23, 4, GD).dome(x, 36, 11, 18, [W, c, A[2]]).e(x, 62, 4, 4, c).e(x, 84, 4, 4, PK).e(x, 106, 4, 4, '#1fc79a');
  p.e(66, 14, 8, 7, GD).e(66, 14, 5, 5, '#ff4f8b').e(65, 13, 2, 2, W);
}, { base: 6, solid: [[-61, -14, 122, 14]], glow: [[0, -46, 70, '#b98aff']] });

// ---------- Shared ----------
add('lamp', 14, 44, (p) => { p.r(6, 12, 2, 31, '#5b3a86').r(4, 40, 6, 3, '#5b3a86').r(3, 4, 8, 9, '#ffe97a').r(5, 5, 3, 7, W).r(2, 2, 10, 2, '#5b3a86').r(6, 0, 2, 2, GD).r(2, 12, 10, 1, '#5b3a86'); }, { solid: [[-3, -3, 6, 3]], glow: [[0, -35, 34, '#ffd76a']] });
add('bench', 34, 20, (p) => { p.r(2, 4, 30, 3, '#ff9f5a').r(2, 8, 30, 2, '#d9693f').r(1, 11, 32, 3, '#ffb56e').r(4, 14, 2, 5, '#5b3a86').r(28, 14, 2, 5, '#5b3a86'); }, { solid: [[-15, -8, 30, 8]] });
add('portal', 60, 68, (p) => { p.r(6, 24, 48, 43, '#9a7be8').e(30, 26, 24, 22, '#9a7be8').e(28, 25, 20, 19, '#c9b3ff').r(6, 26, 48, 41, '#9a7be8').r(6, 26, 7, 41, '#c9b3ff').r(47, 26, 7, 41, '#6a46c8').arch(30, 67, 17, 48, GD).arch(30, 67, 15, 45, '#20146e').arch(30, 67, 11, 37, '#2b56e8').arch(30, 67, 7, 28, '#22c8e8').arch(30, 67, 3, 17, '#d4fbff'); for (const [x, y] of [[9, 36], [9, 52], [50, 36], [50, 52]]) p.r(x, y, 3, 3, PK); p.e(30, 7, 4, 4, '#ff4f8b').p(29, 6, W); }, { base: 5, solid: [[-26, -12, 52, 11]], glow: [[0, -24, 46, '#6ae0ff']] });
add('kite', 20, 32, (p) => { p.poly([[10, 1], [19, 10], [10, 20], [1, 10]], '#ff3d7f').poly([[10, 1], [19, 10], [10, 10]], GD).poly([[1, 10], [10, 10], [10, 20]], '#18b7e8').l(10, 20, 13, 25, '#fff').l(13, 25, 9, 30, '#fff').r(11, 23, 3, 2, PK); });
