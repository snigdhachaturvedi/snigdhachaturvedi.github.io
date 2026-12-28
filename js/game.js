import { heroes as heroArt, people, relics as relicArt } from './cast.js';
import { props } from './props.js';
import { city, blocked, chart, wayTo, evening, cityOrder } from './world.js';
import { config, heroes, relics, cities, talk, quiz } from './content.js';
import { cast } from './pix.js';
import * as audio from './audio.js';

const $ = (s) => document.querySelector(s);
const el = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const k in attrs) k === 'class' ? (n.className = attrs[k]) : k.startsWith('on') ? n.addEventListener(k.slice(2), attrs[k]) : n.setAttribute(k, attrs[k]); n.append(...kids.filter((k) => k != null)); return n; };
const art = (src, scale, cls = '') => { const c = el('canvas', { class: 'px ' + cls, 'aria-hidden': 'true' }); c.width = src.width; c.height = src.height; c.style.width = src.width * scale + 'px'; c.getContext('2d').drawImage(src, 0, 0); return c; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const allRelics = Object.keys(relics), KEY = 'sojourn.v2';

// ---------- State ----------
const blank = () => ({ hero: null, city: 'lucknow', x: null, y: null, relics: [], met: [], quiz: {}, guide: false, done: false });
let S = blank();
try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved && heroes.some((h) => h.id === saved.hero) && cities[saved.city]) S = { ...S, ...saved, relics: (saved.relics || []).filter((r) => relics[r]) }; } catch { /* first visit, or storage is off */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* play on without saving */ } };
const has = (id) => S.relics.includes(id);
const inCity = (c) => allRelics.filter((r) => relics[r].city === c), left = (c) => inCity(c).filter((r) => !has(r));
const enough = () => S.relics.length >= config.relicsToOpenGate;
let world, mode = 'title', hero = { x: 0, y: 0, vx: 0, vy: 0, step: 0, face: 1, wet: false }, heroInfo, cam = { x: 0, y: 0 }, near = null, clock = 0, bits = [];

// ---------- Canvas: a low-res pixel layer, softened by smooth light on top ----------
const view = $('#view'), g = view.getContext('2d'), low = document.createElement('canvas'), lg = low.getContext('2d'), blur = document.createElement('canvas'), bg = blur.getContext('2d'), dim = document.createElement('canvas'), sg = dim.getContext('2d');
let scale = 3, vw = 0, vh = 0, dpr = 1;
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const w = Math.max(1, Math.round(innerWidth * dpr)), h = Math.max(1, Math.round(innerHeight * dpr));
  view.width = w; view.height = h;
  scale = Math.max(2, Math.round(Math.min(Math.max(w, h) / 520, Math.min(w, h) / 250)));
  vw = Math.ceil(w / scale) + 2; vh = Math.ceil(h / scale) + 2;
  low.width = dim.width = vw; low.height = dim.height = vh; blur.width = Math.ceil(vw / 5); blur.height = Math.ceil(vh / 5);
}
addEventListener('resize', resize);

const glowCache = {};
function glow(c) {
  if (glowCache[c]) return glowCache[c];
  const n = document.createElement('canvas'); n.width = n.height = 128; const x = n.getContext('2d'), r = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, c); r.addColorStop(0.35, c + '88'); r.addColorStop(1, c + '00'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); return (glowCache[c] = n);
}
const shades = new Map(), shadeOf = (c) => { if (!shades.has(c)) shades.set(c, cast(c)); return shades.get(c); };
const shadow = (x, y, rx) => { lg.fillStyle = 'rgba(43,42,74,.22)'; const ry = Math.max(2, Math.min(7, rx * 0.32)); for (let i = -Math.ceil(ry); i <= ry; i++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (i / ry) ** 2))); lg.fillRect(Math.round(x - w), Math.round(y + i), w * 2, 1); } };

function draw() {
  const ox = Math.floor(cam.x), oy = Math.floor(cam.y), fx = cam.x - ox, fy = cam.y - oy, t = clock;
  lg.fillStyle = '#50808e'; lg.fillRect(0, 0, vw, vh);
  lg.drawImage(world.ground, -ox, -oy);
  lg.globalAlpha = 0.4 + 0.18 * Math.sin(t * 0.8); lg.drawImage(world.foam, -ox, -oy); lg.globalAlpha = 1;
  lg.fillStyle = '#e9e6cf';
  for (const [x, y, p] of world.sparkle) { const X = x - ox, Y = y - oy; if (X < 0 || Y < 0 || X > vw || Y > vh) continue; const s = Math.sin(t * 0.7 + p); if (s > 0.5) lg.fillRect(X, Y, s > 0.8 ? 5 : 3, 1); }
  const lights = [], list = [], flat = []; sg.clearRect(0, 0, vw, vh);
  for (const o of world.things) {
    const w = o.d.c.width, h = o.d.c.height, X = o.x - (w >> 1) - ox, Y = o.y - h + 1 - oy;
    if (X > vw + 60 || X + w < -60 || Y > vh + 60 || Y + h < -60) continue;
    if (o.d.shade) sg.drawImage(o.d.shade, X, Y + h - 2);
    if (o.d.flat) { flat.push([o.d.c, X, Y]); continue; }
    let k = 1; if (mode === 'play' && w > 40 && o.z > hero.y && hero.x > o.x - w / 2 + 3 && hero.x < o.x + w / 2 - 3 && hero.y - 16 > o.y - h) k = 0.42;
    o.a = o.a === undefined ? 1 : o.a + (k - o.a) * 0.16;
    list.push([o.z, () => { lg.globalAlpha = o.a; lg.drawImage(o.d.c, X, Y); lg.globalAlpha = 1; }]);
    for (const [a, b, r, c] of o.d.glow) lights.push([o.x + a, o.y + b, r * (1 + 0.04 * Math.sin(t * 3 + o.x)), c, 0.62]);
  }
  for (const p of world.folk) {
    const b = calm.matches ? 0 : Math.round(Math.sin(t * 1.3 + p.x) * 0.7); const c = people[p.id]; sg.drawImage(shadeOf(c), Math.round(p.x - ox) - 16, Math.round(p.y - oy) - 1); const flip = mode === 'play' && Math.abs(hero.x - p.x) < 70 && hero.x < p.x - 4 && p.id !== 'owl';
    list.push([p.y - 2, () => { sprite(c, p.x - ox, p.y + 1 - oy + b, flip); if (mode === 'play' && fresh(p.id) && Math.hypot(hero.x - p.x, hero.y - p.y) < 120) { const y = p.y - 45 - oy, X = p.x - ox; for (let i = -3; i <= 3; i++) { const q = 3 - Math.abs(i); lg.fillStyle = '#3a2c2c'; lg.fillRect(X - q - 1, y + 5 + i, q * 2 + 3, 1); } for (let i = -2; i <= 2; i++) { const q = 2 - Math.abs(i); lg.fillStyle = '#f6dfa4'; lg.fillRect(X - q, y + 5 + i, q * 2 + 1, 1); } } }]);
  }
  for (const f of flat) lg.drawImage(...f);
  lg.globalAlpha = 0.26; lg.drawImage(dim, 0, 0); lg.globalAlpha = 1;
  if (mode !== 'title') for (const r of world.relics) if (!has(r.id)) {
    const b = Math.round(Math.sin(t * 1.5 + r.x) * 1.6); if (!world.isWater(r.x, r.y)) shadow(r.x - ox, r.y - oy, 6);
    list.push([r.y, () => lg.drawImage(relicArt[r.id], Math.round(r.x - 9 - ox), Math.round(r.y - 23 - oy + b))]); lights.push([r.x, r.y - 14, 32 + 3 * Math.sin(t * 1.3), '#fff2c0', 1.5]);
  }
  if (mode === 'play') { drawWay(ox, oy, t, lights); list.push([hero.y, () => drawHero(ox, oy, t)]); }
  list.sort((a, b) => a[0] - b[0]).forEach((i) => i[1]());
  // Kites, gulls and petals
  for (const p of bits) { const X = ((p.x - ox * p.k) % (vw + 60) + vw + 60) % (vw + 60) - 30, Y = ((p.y - oy * p.k) % (vh + 60) + vh + 60) % (vh + 60) - 30;
    if (world.sky === 'petals') { lg.fillStyle = p.c; lg.fillRect(X | 0, Y | 0, 2 + (p.s > 0.5), 2); }
    else if (world.sky === 'gulls') { const f = Math.sin(t * 2.4 + p.s * 9) > 0 ? 1 : -1; lg.fillStyle = '#fff'; lg.fillRect(X | 0, Y | 0, 3, 2); lg.fillRect((X - 4) | 0, (Y - f) | 0, 4, 1); lg.fillRect((X + 3) | 0, (Y - f) | 0, 4, 1); }
    else lg.drawImage(props.kite.c, X | 0, Y | 0); }

  // Compose: crisp pixels, dreamy bloom, coloured light
  g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const DX = -fx * scale, DY = -fy * scale; g.drawImage(low, DX, DY, vw * scale, vh * scale);
  bg.imageSmoothingEnabled = true; bg.drawImage(low, 0, 0, blur.width, blur.height);
  g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.2; g.drawImage(blur, DX, DY, vw * scale, vh * scale);
  evening(g, world, view.width, view.height);
  g.globalCompositeOperation = 'screen';
  for (const [x, y, r, c, a] of lights) { g.globalAlpha = a * world.glow; const R = r * scale; g.drawImage(glow(c), (x - cam.x) * scale - R, (y - cam.y) * scale - R, R * 2, R * 2); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function sprite(c, x, y, flip) { x = Math.round(x); y = Math.round(y); if (!flip) return lg.drawImage(c, x - (c.width >> 1), y - c.height + 1); lg.save(); lg.translate(x, 0); lg.scale(-1, 1); lg.drawImage(c, -(c.width >> 1), y - c.height + 1); lg.restore(); }
// ---------- The guide: a trail of soft lights towards one place ----------
let goal = null, way = null, trail = [], trailAt = 0;
const spot = (id) => { const c = city(relics[id].city), r = c.relics.find((q) => q.id === id) || c.folk.find((f) => talk[f.id]?.gift === id); return { id, label: relics[id].place, x: r.x, y: r.y, reach: c.relics.includes(r) ? 10 : 26 }; };
const doorTo = (c) => { const p = world.portals.find((q) => q.to === c); return { id: 'to-' + c, label: 'The doorway to ' + cities[c].name, x: p.x, y: p.y + 6, reach: 24 }; };
const gateSpot = () => ({ id: 'gate', label: 'The Gate of Meetings', x: world.gate.x, y: world.gate.y + 8, reach: 26 });
function nextGoal() {
  const here = left(world.id).map(spot).sort((a, b) => Math.hypot(a.x - hero.x, a.y - hero.y) - Math.hypot(b.x - hero.x, b.y - hero.y));
  if (here.length) return here[0];
  const i = cityOrder.indexOf(world.id), other = [...cityOrder.slice(i + 1), ...cityOrder.slice(0, i)].find((c) => left(c).length);
  return other ? doorTo(other) : world.gate ? gateSpot() : doorTo('bangalore');
}
function lead(to) { S.guide = true; goal = to || nextGoal(); way = wayTo(world, goal.x, goal.y, goal.reach); trailAt = 0; save(); hud(); }
function wander() { S.guide = false; goal = way = null; trail = []; save(); hud(); }
function drawWay(ox, oy, t, lights) {
  if (!way) return;
  if (t - trailAt > 0.15 || t < trailAt) { trailAt = t; trail = way(hero.x, hero.y, 26); }
  trail.forEach(([x, y], i) => {
    if (i < 2 || i % 2) return; const a = trail[Math.max(0, i - 2)], b = trail[Math.min(trail.length - 1, i + 2)], X = Math.round((a[0] + x + b[0]) / 3 - ox), Y = Math.round((a[1] + y + b[1]) / 3 - oy);
    const k = (0.62 + 0.38 * Math.sin(i * 0.55 - t * 3)) * Math.min(1, (trail.length + 4 - i) / 8); lg.globalAlpha = Math.max(0.45, k); lg.fillStyle = '#5c4130'; lg.fillRect(X - 2, Y - 1, 5, 3); lg.fillRect(X - 1, Y - 2, 3, 5); lg.fillStyle = '#fff3c4'; lg.fillRect(X - 1, Y - 1, 3, 3); lights.push([x, y, 11, '#ffdf96', 1.1 * k]);
  }); lg.globalAlpha = 1;
  const q = 14 + Math.sin(t * 1.6) * 2; lg.fillStyle = '#fffbe6'; for (let i = 0; i < 28; i++) { const z = (i / 28) * 6.283; lg.fillRect(Math.round(goal.x - ox + Math.cos(z) * q), Math.round(goal.y - 2 - oy + Math.sin(z) * q * 0.42), 2, 1); }
}
function drawHero(ox, oy, t) {
  const A = heroArt[S.hero], moving = Math.hypot(hero.vx, hero.vy) > 8, X = Math.round(hero.x - ox), Y = Math.round(hero.y - oy);
  let img = moving || heroInfo.flies ? A.frames[heroInfo.flies ? [0, 1, 0, 2][Math.floor(t * 9) % 4] : 1 + (Math.floor(hero.step / 9) % 2)] : t % 3.4 < 0.13 ? A.blink : A.frames[0];
  if (heroInfo.senses && hero.warm && Math.sin(t * 14) > 0) img = A.lit;
  let lift = heroInfo.flies ? 6 + Math.sin(t * 4) * 2 : heroInfo.bouncy && moving && !hero.wet ? Math.abs(Math.sin(hero.step / 7)) * 7 : moving && !hero.wet ? Math.abs(Math.sin(hero.step / 9)) * 2 : 0;
  if (hero.wet) {
    lg.fillStyle = 'rgba(255,255,255,.75)'; const k = 11 + Math.sin(t * 5) * 1.5; for (let a = 0; a < 26; a++) { const q = (a / 26) * 6.283; lg.fillRect(Math.round(X + Math.cos(q) * k), Math.round(Y - 2 + Math.sin(q) * 4), 2, 1); }
    const dy = Math.round(Math.sin(t * 3)), cut = 21; lg.save(); if (hero.face < 0) { lg.translate(X * 2, 0); lg.scale(-1, 1); } lg.drawImage(img, 0, 0, 28, cut, X - 14, Y - cut + dy, 28, cut); lg.restore(); return;
  }
  lg.globalAlpha = 0.26; lg.drawImage(shadeOf(A.frames[0]), X - 14 + Math.round(lift), Y - 1 + Math.round(lift * 0.4)); lg.globalAlpha = 1; sprite(img, X, Y + 1 - lift, hero.face < 0);
}

// ---------- Input ----------
const keys = new Set(), stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
const dirs = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
const open = () => !!document.querySelector('dialog[open]');
addEventListener('keydown', (e) => {
  if (mode !== 'play' || open() || e.ctrlKey || e.metaKey || e.altKey) return;
  if (dirs[e.code]) { keys.add(e.code); e.preventDefault(); }
  if (e.target.closest?.('button,a,input,textarea')) return;
  if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); if (!e.repeat) act(); }
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); stick.id = null; });
const nub = $('#stick');
view.addEventListener('pointerdown', (e) => { if (mode !== 'play' || open()) return; document.activeElement?.blur?.(); try { view.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } Object.assign(stick, { id: e.pointerId, mouse: e.pointerType === 'mouse', x: e.clientX, y: e.clientY, dx: 0, dy: 0, px: e.clientX, py: e.clientY }); if (!stick.mouse) { nub.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`; nub.hidden = false; nub.firstElementChild.style.transform = ''; } });
view.addEventListener('pointermove', (e) => { if (e.pointerId !== stick.id) return; stick.px = e.clientX; stick.py = e.clientY; let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const d = Math.hypot(dx, dy), m = 38; if (d > m) { dx *= m / d; dy *= m / d; } stick.dx = dx / m; stick.dy = dy / m; if (!stick.mouse) nub.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; });
for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, (e) => { if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; nub.hidden = true; } });

// ---------- Update ----------
function update(dt) {
  clock += dt;
  for (const p of bits) { const s = world.sky; p.x += (s === 'gulls' ? 12 : s === 'petals' ? -5 + Math.sin(clock * 0.6 + p.s * 9) * 5 : Math.sin(clock * 0.6 + p.s * 9) * 5) * dt * (0.6 + p.s); p.y += (s === 'petals' ? 8 : s === 'gulls' ? Math.sin(clock + p.s * 7) * 4 : Math.cos(clock * 0.9 + p.s * 5) * 6) * dt; }
  if (mode !== 'play') { cam.x = (world.W - vw) * (0.45 + (calm.matches ? 0 : 0.3 * Math.sin(clock * 0.07))); cam.y = Math.min(world.H - vh, Math.max(0, world.H * 0.36 - vh * 0.45)); return; }
  let mx = 0, my = 0;
  if (!open()) {
    for (const k of keys) { mx += dirs[k][0]; my += dirs[k][1]; }
    if (stick.id !== null) { if (stick.mouse) { const tx = (stick.px * dpr) / scale + cam.x - hero.x, ty = (stick.py * dpr) / scale + cam.y - hero.y + 8, d = Math.hypot(tx, ty); if (d > 7) { mx = tx / d; my = ty / d; } } else if (Math.hypot(stick.dx, stick.dy) > 0.2) { mx = stick.dx; my = stick.dy; } }
  } else keys.clear();
  const len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
  const inWater = world.isWater(hero.x, hero.y - 2); hero.wet = inWater && !heroInfo.flies;
  const sp = hero.wet ? 58 * (heroInfo.swim || 1) : 88 * heroInfo.speed, ease = Math.min(1, dt * (hero.wet ? 6 : 14));
  hero.vx += (mx * sp - hero.vx) * ease; hero.vy += (my * sp - hero.vy) * ease; if (Math.abs(mx) > 0.15) hero.face = mx > 0 ? 1 : -1;
  const dx = hero.vx * dt, dy = hero.vy * dt; hero.step += Math.hypot(dx, dy);
  if (!blocked(world, hero.x + dx, hero.y)) hero.x += dx; else if (Math.abs(my) < 0.3) for (const n of [-1, 1]) if (!blocked(world, hero.x + dx, hero.y + n * 7)) { hero.y += n * 50 * dt; break; }
  if (!blocked(world, hero.x, hero.y + dy)) hero.y += dy; else if (Math.abs(mx) < 0.3) for (const n of [-1, 1]) if (!blocked(world, hero.x + n * 7, hero.y + dy)) { hero.x += n * 50 * dt; break; }
  follow(Math.min(1, dt * 5));
  // What is close by?
  hero.warm = false; let best = 34, hit = null;
  const test = (o, d, label, run) => { const q = Math.hypot(hero.x - o.x, (hero.y - o.y) * 1.1) - d; if (q < best) { best = q; hit = { o, label, run }; } };
  for (const p of world.folk) { const n = (talk[p.id] || quiz[world.id]).name; test(p, 0, 'Talk to ' + n, () => speak(p.id)); if (Math.hypot(hero.x - p.x, hero.y - p.y) < 130 && talk[p.id]?.gift && !has(talk[p.id].gift)) hero.warm = true; }
  for (const p of world.portals) test({ x: p.x, y: p.y + 4 }, 0, 'Go to ' + cities[p.to].name, () => travel(p.to));
  if (world.gate) test({ x: world.gate.x, y: world.gate.y + 4 }, 14, 'Knock on the Gate of Meetings', knock);
  if (goal?.id === 'gate' && S.done) wander();
  if (goal?.id === 'owl' && hit?.o.id === 'owl' && !open()) lead();
  if (hit?.label !== near?.label) { const b = $('#act'); b.hidden = !hit; if (hit) b.querySelector('span').textContent = hit.label; } near = hit;
  if (!open()) for (const r of world.relics) if (!has(r.id)) { const d = Math.hypot(hero.x - r.x, hero.y - r.y); if (d < 130) hero.warm = true; if (d < 15) { take(r.id); break; } }
}
function follow(k) { const tx = world.W <= vw ? (world.W - vw) / 2 : Math.max(0, Math.min(world.W - vw + 1, hero.x - vw / 2)), ty = world.H <= vh ? (world.H - vh) / 2 : Math.max(0, Math.min(world.H - vh + 1, hero.y - 14 - vh / 2)); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; }
let last = 0, saveAt = 0;
function loop(now) {
  requestAnimationFrame(loop); if (mode === 'profile') { last = now; return; }
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; update(dt); draw();
  if (mode === 'play' && now - saveAt > 3000) { saveAt = now; S.x = Math.round(hero.x); S.y = Math.round(hero.y); save(); }
}

// ---------- Dialogs ----------
const box = $('#box'), sheet = $('#sheet'); let openedAt = 0, onShut = null;
for (const d of [box, sheet]) d.addEventListener('close', () => { if (box.open || sheet.open) return; const f = onShut; onShut = null; f?.(); });
function show(d, ...kids) { $('#banner').classList.remove('on'); d.replaceChildren(...kids.filter(Boolean)); if (!d.open) { d.showModal(); openedAt = performance.now(); } keys.clear(); stick.id = null; nub.hidden = true; d.scrollTop = 0; (d.querySelector('[data-first]') || d.querySelector('button'))?.focus({ preventScroll: true }); }
const btn = (label, fn, attrs = {}) => el('button', { type: 'button', ...attrs, onclick: () => { if (performance.now() - openedAt < 220) return; fn(); } }, label);
const shut = () => { box.open && box.close(); sheet.open && sheet.close(); };
const act = () => { if (near) { audio.sfx('talk'); near.run(); } };
const fresh = (id) => (id === 'owl' ? (S.quiz[world.id]?.i || 0) < quiz[world.id].q.length : talk[id].gift ? !has(talk[id].gift) : !S.met.includes(id));

function say(id, { name, about }, lines, end) {
  let i = 0; const line = () => {
    const lastOne = i === lines.length - 1;
    show(box, el('div', { class: 'who' }, art(people[id], 2.5)), el('div', { class: 'words' }, el('h2', {}, name), i ? null : el('p', { class: 'about' }, about), el('p', { 'aria-live': 'polite' }, lines[i]), el('div', { class: 'row' }, btn(lastOne ? 'Done' : 'Next', () => { if (lastOne) return end ? end() : shut(); i++; audio.sfx('talk'); line(); }, { 'data-first': '' }))));
  }; line();
}
function speak(id) {
  if (id === 'owl') return riddle();
  const p = talk[id], first = p.gift ? !has(p.gift) : !S.met.includes(id);
  say(id, p, first ? p.lines : p.after, first ? () => { S.met.push(id); save(); if (p.gift) take(p.gift); else shut(); } : null);
}
function riddle() {
  const Q = quiz[world.id], cityId = world.id, st = (S.quiz[cityId] ||= { i: 0, right: 0 });
  if (st.i >= Q.q.length) return say('owl', Q, [`You answered ${st.right} of my ${Q.q.length} questions here. ${st.right === Q.q.length ? 'Insufferable. Well done.' : 'The rest you now know, which is better.'}`]);
  const head = () => el('div', { class: 'who' }, art(people.owl, 2.5));
  const ask = () => {
    const q = Q.q[st.i];
    show(box, head(), el('div', { class: 'words' }, el('h2', {}, `Question ${st.i + 1} of ${Q.q.length}`), el('p', {}, q.q), el('div', { class: 'opts' }, ...q.o.map((o, k) => btn(o, () => {
      const ok = k === q.a; audio.sfx(ok ? 'yes' : 'no'); if (ok) st.right++; st.i++; save();
      show(box, head(), el('div', { class: 'words' }, el('h2', {}, ok ? 'Quite right.' : `Not quite: ${q.o[q.a].replace(/^(A|An|He|The) /, (m) => m.toLowerCase())}.`), el('p', {}, q.f), el('div', { class: 'row' }, btn(st.i < Q.q.length ? 'Next question' : 'Done', () => (st.i < Q.q.length ? ask() : shut()), { 'data-first': '' }), st.i < Q.q.length ? btn('That is enough', shut, { class: 'quiet' }) : null)));
    }, k ? {} : { 'data-first': '' })))));
  };
  if (st.i) return ask();
  show(box, head(), el('div', { class: 'words' }, el('h2', {}, Q.name), el('p', { class: 'about' }, Q.about), el('p', {}, Q.intro), el('div', { class: 'row' }, btn('Go on, then', ask, { 'data-first': '' }), btn('Not now', shut, { class: 'quiet' }))));
}
function take(id) {
  const first = !has(id); if (first) S.relics.push(id); save(); hud(); audio.sfx('relic');
  const n = S.relics.length, lastOne = n === allRelics.length; box.open && box.close();
  const note = !first ? null : lastOne ? 'That was the last relic. The Gate of Meetings in Bangalore is waiting.' : n === config.relicsToOpenGate ? 'The Gate of Meetings in Bangalore is now open. Go when you like, or keep wandering.' : !left(world.id).length ? `That is everything in ${cities[world.id].name}.` : null;
  onShut = () => { if (S.guide) lead(); };
  card(id, note, btn('Keep it', shut, { 'data-first': '' }));
}
function card(id, note, ...buttons) { const r = relics[id]; show(sheet, el('div', { class: 'relic' }, el('figure', {}, art(relicArt[id], 5), el('figcaption', {}, r.name)), el('div', { class: 'words' }, el('h2', {}, r.say), el('p', {}, r.text), ...[].concat(r.more || []).map((m) => el('p', {}, m)), note && el('p', { class: 'note' }, note), el('div', { class: 'row' }, ...buttons)))); }
function satchel(pick) {
  show(sheet, el('header', {}, el('h2', {}, `${S.relics.length} of ${allRelics.length} relics`), btn('Close', shut, { class: 'quiet', 'data-first': '' })), el('ul', { class: 'bag' }, ...allRelics.map((r) => {
    const n = has(r) ? btn('', () => card(r, null, btn('Back to relics', () => satchel(r), { 'data-first': '' })), { class: 'slot', id: 'slot-' + r }) : el('div', { class: 'slot' });
    n.append(art(relicArt[r], 2), el('span', {}, el('strong', {}, has(r) ? relics[r].say : relics[r].place), has(r) ? relics[r].name : `${cities[relics[r].city].name}. ${relics[r].hint}`)); return el('li', {}, n);
  })), el('div', { class: 'row' }, btn('Start again', restart, { class: 'quiet' })));
  if (pick) $('#slot-' + pick)?.focus();
}
function restart() { show(sheet, el('div', { class: 'ask' }, el('h2', {}, 'Start again?'), el('p', {}, 'This clears your relics and answers, and you can choose a different companion.'), el('div', { class: 'row' }, btn('Keep playing', () => satchel(), { 'data-first': '' }), btn('Clear and restart', () => { S = blank(); goal = way = null; save(); shut(); choose(); }, { class: 'quiet' })))); }
const charts = {}, chartOf = (c) => (charts[c] ||= chart(c, people));
// The map. While playing, choosing a place lights the way there. Before playing it is just for looking.
function map(c = mode === 'play' ? world.id : 'lucknow') {
  const playing = mode === 'play', pic = chartOf(c), v = el('canvas', { 'aria-hidden': 'true', class: 'px' }), w = city(c); v.width = pic.width; v.height = pic.height; v.getContext('2d').drawImage(pic, 0, 0);
  const stops = inCity(c).map((id) => ({ ...spot(id), sub: has(id) ? 'Found. ' + relics[id].say : relics[id].hint, found: has(id) }));
  const owl = w.folk.find((f) => f.id === 'owl'); stops.push({ id: 'owl', label: 'Minerva, the quizmaster', sub: 'Three questions, only if you fancy', x: owl.x, y: owl.y, reach: 26 });
  if (w.gate) stops.push({ id: 'gate', label: 'The Gate of Meetings', sub: enough() ? 'Open, and the end of the walk' : `The end of the walk. Opens with ${config.relicsToOpenGate} relics`, x: w.gate.x, y: w.gate.y + 8, reach: 26 });
  const go = (p) => { shut(); if (c === world.id) lead(p); else travel(c, p); };
  const pin = (p, i) => { const n = el('i', { class: 'pin' + (p.found ? ' found' : '') }, String(i + 1)); n.style.left = (p.x / w.W) * 100 + '%'; n.style.top = (p.y / w.H) * 100 + '%'; if (playing) { n.classList.add('tap'); n.title = p.label; n.addEventListener('click', () => go(p)); } return n; };
  const me = playing && c === world.id ? art(heroArt[S.hero].frames[0], 1, 'me') : null; if (me) { me.style.left = (hero.x / w.W) * 100 + '%'; me.style.top = (hero.y / w.H) * 100 + '%'; me.style.width = ''; }
  show(sheet, el('header', {}, el('h2', {}, cities[c].name), btn(playing ? 'Close' : 'Back', shut, { class: 'quiet' })),
    el('div', { class: 'tabs' }, ...cityOrder.map((k) => btn(cities[k].name, () => { map(k); }, k === c ? { 'aria-current': 'true', 'data-first': '' } : { class: 'quiet' }))),
    el('div', { class: 'atlas' }, el('div', { class: 'chart' }, v, ...stops.map(pin), me), el('div', {}, el('p', {}, playing ? 'Choose a place and a trail of lights will lead you there.' : `${cities[c].title}. These are the places you can visit, in any order.`),
    el('ol', { class: 'stops' }, ...stops.map((p, i) => { const kids = [el('i', { class: 'pin' + (p.found ? ' found' : '') }, String(i + 1)), el('span', {}, el('strong', {}, p.label), p.sub)]; if (!playing) return el('li', {}, el('div', { class: 'stop' }, ...kids)); const n = btn('', () => go(p), { class: 'stop', id: 'stop-' + p.id }); n.append(...kids); return el('li', {}, n); })))),
    playing && c !== world.id ? el('div', { class: 'row' }, btn('Go to ' + cities[c].name, () => { shut(); travel(c); })) : null);
}
function knock() {
  const more = config.relicsToOpenGate - S.relics.length;
  if (more > 0) return show(sheet, el('div', { class: 'ask' }, el('h2', {}, 'Not quite yet'), el('p', {}, `The Gate of Meetings opens once you carry ${config.relicsToOpenGate} relics, so there ${more === 1 ? 'is one' : `are ${more}`} to go. No hurry.`), el('div', { class: 'row' }, btn('Guide me to the next one', () => { shut(); lead(); }, { 'data-first': '' }), btn('Keep wandering', shut, { class: 'quiet' }))));
  S.done = true; wander(); audio.sfx('open');
  const answers = Object.values(S.quiz), right = answers.reduce((n, q) => n + q.right, 0), asked = answers.reduce((n, q) => n + q.i, 0), form = contactForm('quest');
  show(sheet, el('div', { class: 'finale' }, el('div', { class: 'parade' }, ...S.relics.slice(0, 5).map((r) => art(relicArt[r], 1.5)), art(heroArt[S.hero].frames[0], 3, 'star'), ...S.relics.slice(5, 10).map((r) => art(relicArt[r], 1.5))),
    el('h2', {}, 'You made it. Lovely to meet you.'),
    el('p', {}, `Thank you for walking around some of the places I love most. You found ${S.relics.length} of ${allRelics.length} relics${asked ? ` and got ${right} of ${asked} questions right` : ''}.`),
    el('p', {}, "By day I build AI for Microsoft Teams. Otherwise I’m in the water, negotiating with a sarod, or an hour into something I only meant to look up."),
    el('p', {}, form ? 'If any of that sounds like a good conversation, leave your details below and I will write back. I am on LinkedIn, too.' : "If any of that sounds like a good conversation, I’d like to hear from you."), form,
    el('div', { class: 'row' }, el('a', { class: 'btn', href: config.linkedin, target: '_blank', rel: 'noopener', 'data-first': '' }, 'Find me on LinkedIn'), btn('Keep wandering', shut, { class: 'quiet' }))));
}

// ---------- Contact form (appears once config.contactEndpoint is set) ----------
function contactForm(where) {
  if (!config.contactEndpoint) return null;
  const id = (n) => `${where}-${n}`, status = el('p', { role: 'status', class: 'status' }), send = el('button', { type: 'submit' }, 'Send my details');
  const field = (n, label, tag, a) => el('label', { for: id(n) }, label, el(tag, { id: id(n), name: n, ...a }));
  const f = el('form', { class: 'contact' }, field('name', 'Your name', 'input', { required: '', autocomplete: 'name', maxlength: 120 }), field('email', 'Your email', 'input', { type: 'email', required: '', autocomplete: 'email', maxlength: 200 }), field('message', 'What would you like to talk about?', 'textarea', { rows: 3, maxlength: 2000 }), el('input', { name: '_gotcha', tabindex: -1, autocomplete: 'off', 'aria-hidden': 'true', class: 'trap' }), send, status);
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); send.disabled = true; status.textContent = 'Sending…';
    try { const r = await fetch(config.contactEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) }); if (!r.ok) throw 0; f.reset(); status.textContent = 'Sent. Thank you, I will write back.'; }
    catch { status.textContent = 'That did not go through. Your words are still here, so please try again or message me on LinkedIn.'; }
    send.disabled = false;
  }); return f;
}

// ---------- Screens ----------
function enter(id, x, y) {
  world = city(id); hero.x = x ?? world.spawn.x; hero.y = y ?? world.spawn.y; if (blocked(world, hero.x, hero.y)) { hero.x = world.spawn.x; hero.y = world.spawn.y; } hero.vx = hero.vy = 0; near = null; $('#act').hidden = true;
  const n = { kites: 2, gulls: 3, petals: 12 }[world.sky], c = ['#c9a0ac', '#a894bd', '#d8bcc2', '#9583ae']; bits = Array.from({ length: n }, (_, i) => ({ x: Math.random() * 900, y: Math.random() * 700, s: Math.random(), k: 0.85 + Math.random() * 0.3, c: c[i % 4] })); audio.mood(id);
}
function hud() {
  if (!world) return; $('#count').textContent = `${S.relics.length}/${allRelics.length}`; $('#city').textContent = cities[world.id].name;
  const n = left(world.id).length; $('#goal').textContent = goal ? 'Next: ' + goal.label.replace(/^The /, 'the ') : n ? `${n} ${n === 1 ? 'relic' : 'relics'} to find here` : 'All found here';
  $('#guide span').textContent = goal ? 'Stop guiding' : 'Guide me'; $('#guide').setAttribute('aria-pressed', !!goal);
}
function banner() { const c = cities[world.id], b = $('#banner'); b.replaceChildren(el('strong', {}, c.name), el('span', {}, c.title), el('p', {}, c.welcome)); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
function travel(id, to) { const f = $('#fade'); f.classList.add('on'); mode = 'wait'; const led = S.guide; setTimeout(() => { enter(id); goal = way = null; trail = []; S.city = id; S.x = hero.x; S.y = hero.y; mode = 'play'; follow(1); if (to || led) lead(to); hud(); banner(); save(); f.classList.remove('on'); view.focus(); }, calm.matches ? 0 : 420); }
function screen(name) { mode = name === 'play' ? 'play' : name === 'profile' ? 'profile' : 'title'; document.body.dataset.screen = name; if (name !== 'play') shut(); }
const peek = (c) => { const pic = chartOf(c), v = el('canvas', { 'aria-hidden': 'true' }); v.width = pic.width; v.height = Math.round(pic.width * 0.64); v.getContext('2d').drawImage(pic, 0, 0); return v; };
function about() {
  screen('about');
  $('#places').replaceChildren(...cityOrder.map((c) => { const b = btn('', () => map(c), { class: 'quiet place', id: 'place-' + c }); b.append(peek(c), el('b', {}, cities[c].name), el('span', {}, cities[c].title)); return b; }));
  $('#about').scrollTop = 0; $('#to-heroes').focus({ preventScroll: true });
}
function choose() {
  screen('choose'); if (world.id !== 'lucknow') enter('lucknow');
  $('#cast').replaceChildren(...heroes.map((h) => { const b = btn('', () => { S.hero = h.id; start(true); }, { class: 'hero quiet', id: 'hero-' + h.id }); b.append(art(heroArt[h.id].frames[0], 3), el('b', {}, h.name), el('span', {}, h.bio)); return b; }));
  openedAt = 0; $('#choose').scrollTop = 0; $('#cast button').focus({ preventScroll: true });
}
function start(isNew) {
  heroInfo = heroes.find((h) => h.id === S.hero); goal = way = null; trail = []; if (isNew) S.city = 'lucknow'; enter(S.city, isNew ? null : S.x, isNew ? null : S.y); screen('play'); follow(1); if (!isNew && S.guide) lead(); hud(); save(); view.focus();
  if (!isNew) return banner();
  const tip = () => { const t = $('#tip'); t.hidden = false; setTimeout(() => (t.hidden = true), 8000); };
  onShut = () => { tip(); };
  show(sheet, el('div', { class: 'ask' }, el('h2', {}, 'Shall I show you around?'), el('p', {}, 'I can leave you a trail of soft lights from one place to the next. Turn it on or off whenever you like, or pick a place from the map.'), el('div', { class: 'row' }, btn('Yes, guide me', () => { shut(); lead(); }, { 'data-first': '' }), btn("I’ll wander", shut, { class: 'quiet' }))));
}
function route() {
  if (location.hash === '#profile') { screen('profile'); scrollTo(0, 0); return; }
  if (document.body.dataset.screen === 'profile' || !document.body.dataset.screen) home();
}
function home() { screen('title'); const c = $('#continue'); c.hidden = !S.hero; $('#begin').textContent = S.hero ? 'Start again' : 'Show me what to expect'; $('#begin').className = S.hero ? 'quiet' : ''; }

$('#begin').onclick = () => about();
$('#to-heroes').onclick = () => { S = blank(); choose(); };
$('#about-back').onclick = home;
$('#continue').onclick = () => start(false);
$('#back').onclick = about;
$('#act').onclick = act;
$('#bag').onclick = () => satchel(); $('#go').onclick = () => map();
$('#guide').onclick = () => { goal ? wander() : lead(); view.focus(); };
$('#snd').onclick = () => { const v = audio.toggle(); $('#snd').setAttribute('aria-pressed', v); $('#snd span').textContent = v ? 'Sound on' : 'Sound off'; };
document.querySelectorAll('[data-linkedin]').forEach((a) => (a.href = config.linkedin));
const pf = contactForm('profile'); if (pf) $('#say-hello').append(pf);
document.querySelectorAll('[data-relic]').forEach((n) => n.prepend(art(relicArt[n.dataset.relic], 2)));
document.querySelectorAll('[data-plates]').forEach((n) => n.append(...cityOrder.map((c) => el('figure', {}, peek(c), el('figcaption', {}, el('b', {}, cities[c].name), ' ', cities[c].title)))));
$('#play-again').onclick = () => { if (location.hash) history.replaceState(null, '', location.pathname + location.search); home(); };
addEventListener('hashchange', route);
resize(); enter('lucknow'); route(); requestAnimationFrame(loop); window.started = true;
if (new URLSearchParams(location.search).has('debug')) window.__game = { get S() { return S; }, hero, get world() { return world; }, get cam() { return cam; }, take, knock, travel, lead, get goal() { return goal; }, get way() { return way; }, get near() { return near; } };
