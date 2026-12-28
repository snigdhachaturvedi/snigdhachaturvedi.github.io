// Gentle generated music and effects. Silent until the visitor turns sound on.
let ctx, out, timer, step = 0, scale = [0, 2, 4, 7, 9], root = 220;
export let on = false;
const moods = { lucknow: [[0, 2, 4, 6, 7, 9, 11], 196], goa: [[0, 2, 4, 7, 9], 233], bangalore: [[0, 2, 4, 7, 9, 12], 207] };
function note(f, t, len, vol, type = 'triangle') {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.05);
}
const hz = (i) => root * 2 ** ((scale[((i % scale.length) + scale.length) % scale.length] + 12 * Math.floor(i / scale.length)) / 12);
function tick() {
  const t = ctx.currentTime + 0.05, b = step % 16;
  if (b % 8 === 0) { note(hz(0) / 2, t, 1.8, 0.09, 'sine'); note(hz(b ? 3 : 2) / 2, t + 0.02, 1.6, 0.05, 'sine'); }
  if (Math.random() < (b % 2 ? 0.2 : 0.5)) { const i = Math.round(4 + 3 * Math.sin(step / 5) + Math.random() * 2); note(hz(i), t, 1.6, 0.04); if (Math.random() < 0.25) note(hz(i + 2), t + 0.12, 0.7, 0.03); }
  step++;
}
export function mood(city) { [scale, root] = moods[city]; }
export function toggle() {
  on = !on;
  if (on) {
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return (on = false); ctx = new A(); out = ctx.createGain(); const d = ctx.createDelay(), f = ctx.createGain(); d.delayTime.value = 0.32; f.gain.value = 0.28; out.connect(ctx.destination); out.connect(d); d.connect(f); f.connect(d); f.connect(ctx.destination); }
    ctx.resume(); timer = setInterval(tick, 400);
  } else { clearInterval(timer); ctx?.suspend(); }
  return on;
}
export function sfx(kind) {
  if (!on) return; const t = ctx.currentTime;
  ({ relic: [0, 2, 4, 7, 9], yes: [2, 4, 7], no: [2, 1], talk: [4], open: [0, 4, 7, 9, 12] })[kind].forEach((n, i) => note(hz(n + 5), t + i * 0.08, 0.4, 0.1, kind === 'no' ? 'sine' : 'triangle'));
}
document.addEventListener('visibilitychange', () => { if (on) document.hidden ? ctx.suspend() : ctx.resume(); });
