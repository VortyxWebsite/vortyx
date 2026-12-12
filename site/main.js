{
/* =========================================================
   VORTYX — motion modelled on the reference site:
   normal-flow page + fixed background layer driven by scroll
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - (1 - t) ** 3;
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MARK = '<use href="#mark"/>';
const BLADE = 'M50 6A44 44 0 0 1 93.3 57.6L79.5 55.2A30 30 0 0 0 65 24C50 26 47.6 36.2 44.9 43.9C40 32.7 41.8 17 50 6Z';
let seed = 11; const srnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rnd = (a, b) => a + srnd() * (b - a);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ================= SMOOTH SCROLL ================= */
let lenis = null;
try { if (window.Lenis && !reduce) lenis = new Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 }); } catch { lenis = null; }
function goTo(target, offset = 0) {
  if (lenis) { lenis.scrollTo(target, { offset, duration: 1.6, easing: easeIO }); return; }
  const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY + offset;
  scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
}
let locks = 0;
function lockScroll(on) {
  locks = Math.max(0, locks + (on ? 1 : -1));
  if (locks) { lenis?.stop(); document.documentElement.style.overflow = 'hidden'; }
  else { lenis?.start(); document.documentElement.style.overflow = ''; }
}

/* ================= SCRAMBLE ================= */
const GLYPHS = '!<>-_\\/[]{}=+*^?01';
const BLOCKS = '░▒▓█▚▞?';
function scramble(el, text = el.dataset.text || el.textContent, dur = 900, set = GLYPHS) {
  if (reduce) { el.textContent = text; return; }
  const start = performance.now();
  const step = now => {
    const p = clamp((now - start) / dur), reveal = Math.floor(easeIO(p) * text.length);
    let out = '';
    for (let i = 0; i < text.length; i++) out += i < reveal || text[i] === ' ' ? text[i] : set[(Math.random() * set.length) | 0];
    el.textContent = out;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function bindScramble(root = document) {
  $$('.btn-light,.btn-glass', root).forEach(b => {
    const s = $('.scr-h', b); if (!s || b.dataset.sb) return;
    b.dataset.sb = 1; s.dataset.text = s.textContent;
    b.addEventListener('mouseenter', () => scramble(s, s.dataset.text, 420));
  });
}
bindScramble();

/* ================= OUTLINE LINES ================= */
const fxLines = $('#fxLines');
function buildLines() {
  const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2, base = 84;
  const sc = Math.min(1, W / 1400) * .9 + .1;
  const uses = [[5.4, 40, -64, 1], [8.6, -54, 58, .9], [13.5, 0, 0, .3]].map(([k, ox, oy, op], i) => {
    const s = base * k * sc;
    return `<use class="ol" href="#mark" x="${cx - s / 2 + ox * sc}" y="${cy - s / 2 + oy * sc}" width="${s}" height="${s}" style="animation-delay:${i * .14}s;opacity:${op}"/>`;
  }).join('');
  const a = -21 * Math.PI / 180, L = Math.hypot(W, H);
  const beam = (dy, op, d) => `<path class="bm" d="M${cx - Math.cos(a) * L} ${cy + dy - Math.sin(a) * L}L${cx + Math.cos(a) * L} ${cy + dy + Math.sin(a) * L}" stroke-width="${op > .6 ? 1.6 : 1}" opacity="${op}" style="animation-delay:${d}s"/>`;
  const svg = `<svg viewBox="0 0 ${W} ${H}">${uses}${beam(0, .9, 0)}${beam(-9, .35, .2)}${beam(11, .25, .3)}</svg>`;
  $$('.lines-host').forEach(h => h.innerHTML = '');   // outline background removed
}
buildLines();
fxLines.classList.add('instant');

/* ================= PRELOADER ================= */
const loader = $('#loader'), ldMark = $('.ld-mark'), pctEl = $('#pct'), ldPct = $('#ldPct');
let loaded = false, statusTxt = '', swStart = 0;
const CODE1 = `using Vortyx.Engine;
using Vortyx.Worlds;
using System.Net;
[WorldModule(typeof(Shard)), CanForkRuntime(true)]
public class VortexCore : WorldBehaviour
{
    int maxShards = 512;
    float drift = 0.42f;
    void Awake()
    {
        var core = Shard.Spawn(drift);
        core.Bind(Players.All);
        return core.Run("vortex", spin: 3);
    }
}`;
const CODE2 = `[ "VORTYX_ExportPack" ] -> EditorApp.Init
shards: 512 · drift 0.42 · spin 3`;
function typeCode(el, txt, dur) {
  const t0 = performance.now();
  const step = now => {
    const p = clamp((now - t0) / dur), n = Math.floor(p * txt.length);
    let out = txt.slice(0, n);
    for (let i = n; i < Math.min(txt.length, n + 7); i++) out += txt[i] === '\n' ? '\n' : BLOCKS[(Math.random() * BLOCKS.length) | 0];
    el.textContent = out;
    if (p < 1) requestAnimationFrame(step); else el.textContent = txt;
  };
  requestAnimationFrame(step);
}
typeCode($('#code'), CODE1, reduce ? 10 : 3200);
setTimeout(() => typeCode($('#code2'), CODE2, reduce ? 10 : 1400), 1200);
document.body.classList.add('loading');
lockScroll(true);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);
$('.lines-host', loader).classList.add('drawn');
(function runLoader() {
  const dur = reduce ? 300 : 2800, t0 = performance.now();
  const tick = now => {
    if (loaded) return;
    const p = clamp((now - t0) / dur), v = Math.round(easeIO(p) * 100);
    ldMark.style.setProperty('--p', v + '%');
    ldMark.style.setProperty('--rp', (easeIO(p) * 100).toFixed(2));
    ldPct.textContent = String(v).padStart(3, '0');
    ldMark.style.setProperty('--g', p.toFixed(3));
    pctEl.textContent = Math.min(v, 99);
    if (p < 1) return requestAnimationFrame(tick);
    finish();
  };
  function finish() {
    if (loaded) return;
    loaded = true;
    statusTxt = 'ASSETS LOADED';
    ldMark.style.setProperty('--p', '100%'); ldMark.style.setProperty('--rp', 100); ldPct.textContent = '100';
    loader.classList.add('out');
    const wait = reduce ? 0 : 650;
    setTimeout(() => { loader.classList.add('done'); document.body.classList.remove('loading'); lockScroll(false); startSwitch(); }, wait);
    setTimeout(() => { if (!swStart) statusTxt = 'SCROLL ENABLED'; }, wait + 1300);
  }
  requestAnimationFrame(tick);
  setTimeout(finish, dur + 1200);
})();

/* ================= BACKGROUND PALETTE (per section) ================= */
const PAL = {
  intro:    ['#0e0e10', '#0e0e10', '#0e0e10', '#0e0e10'],
  hero:     ['#151019', '#6a2bd6', '#1d9fa3', '#1a1320'],
  emp:      ['#3b1a50', '#d12f7f', '#2a98a2', '#7b2bb6'],
  vision:   ['#4b6670', '#2c98a3', '#8b9096', '#4aa1ab'],
  token:    ['#1a1207', '#3b2a0b', '#2b1f08', '#c58f22'],
  news:     ['#161309', '#2e2a1b', '#4a4327', '#1a170c'],
  partners: ['#2c2a1d', '#18170f', '#d2c78c', '#8b845b'],
  advisors: ['#141410', '#2b2a20', '#3a3626', '#161612'],
  connect:  ['#2a0f12', '#b72d2d', '#c4467b', '#3a1216'],
};
const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = c => `rgb(${c.map(v => Math.round(v)).join(',')})`;
const bgSecs = $$('[data-bg]').map(el => ({ el, cols: PAL[el.dataset.bg].map(hex) }));
let curCols = PAL.intro.map(hex);
const bg = $('#bg');
function targetCols() {
  const mid = innerHeight * .55;
  for (let i = 0; i < bgSecs.length; i++) {
    const r = bgSecs[i].el.getBoundingClientRect();
    if (r.top <= mid && r.bottom > mid) {
      const t = (mid - r.top) / r.height, next = bgSecs[i + 1];
      const k = next ? easeIO(clamp((t - .55) / .45)) : 0;
      return bgSecs[i].cols.map((c, j) => next ? mix(c, next.cols[j], k) : c);
    }
  }
  return (bgSecs[bgSecs.length - 1].el.getBoundingClientRect().bottom < mid ? bgSecs[bgSecs.length - 1] : bgSecs[0]).cols;
}

/* ================= WORD SPLITTING ================= */
function splitWords(el, extra) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map(w => `<span class="w">${w}</span>`).join(' ');
  return $$('.w', el).map((s, i) => ({ s, ...extra(i, s) }));
}
function placeWords(list, k, fadeTo = .2) {
  const e = k * k;
  for (const w of list) {
    w.s.style.transform = e < .0005 ? 'none' : `translate3d(${w.dx * e}px,${w.dy * e}px,0)`;
    w.s.style.opacity = 1 - k * (1 - fadeTo);
  }
}
const heroPanel = $('#heroPanel');
const titleWords = splitWords($('#heroTitle'), i => ({ dx: rnd(-.35, .35) * innerWidth + (i - 2.5) * 40, dy: rnd(-220, -60) }));
const empEl = $('#empText');
const empWords = $$('p', empEl).flatMap(p => splitWords(p, () => ({ dx: rnd(-.4, .4) * innerWidth, dy: rnd(-40, 40) })));
const tokenEl = $('#tokenText');
const tokenWords = splitWords(tokenEl, () => ({ dx: rnd(-.4, .4) * innerWidth, dy: rnd(-40, 40) }));

/* ================= COIN ================= */
const coin = $('#coin');
coin.innerHTML = Array.from({ length: 18 }, (_, i) => `<div class="lyr" style="transform:translateZ(${i - 9}px)"></div>`).join('') +
  `<div class="face" style="transform:translateZ(10px)"><svg viewBox="0 0 100 100" fill="#f4e9ee">${MARK}</svg></div>` +
  `<div class="face" style="transform:rotateY(180deg) translateZ(10px)"><svg viewBox="0 0 100 100" fill="#f4e9ee">${MARK}</svg></div>`;

/* ================= MAIN LOOP ================= */
const intro = $('.intro'), mq = $('#mq'), mqSec = $('.marquee');
const cardsWrap = $('.cards-wrap'), tokenPanel = $('#tokenPanel'), foot = $('#foot'), footMark = $('#footMark'), progBar = $('#progBar');
let lastY = 0;
const S = { ry: 0, sc: 1, ty: 0, op: 1, mq: 0, coin: 0 };   // damped values
function frame(now) {
  lenis?.raf(now);
  const y = scrollY, vh = innerHeight, p = y / vh;
  const d = reduce ? 1 : .085;

  // background
  const tgt = targetCols();
  curCols = curCols.map((c, i) => mix(c, tgt[i], reduce ? 1 : .06));
  bg.style.setProperty('--c0', css(curCols[0]));
  bg.style.setProperty('--c1', css(curCols[1]));
  bg.style.setProperty('--c2', css(curCols[2]));
  bg.style.setProperty('--c3', css(curCols[3]));
  bg.style.setProperty('--o', 1);

  // outline lines: grow + fade as you leave the intro
  const lp = clamp(p / .55);
  fxLines.style.opacity = (1 - ease(lp)) * (1 - swK);
  fxLines.style.transform = `scale(${1 + lp * .5}) rotate(${lp * 6}deg)`;

  // intro stage: switcher + traveling logo (canvas)
  const pr = heroPanel.getBoundingClientRect();
  drawStage(now, p, vh, pr);

  // hero title assembles as the panel rises
  placeWords(titleWords, 1 - ease(clamp((vh - pr.top) / (vh * .8))), .3);

  // emp + token paragraphs assemble as they enter
  const er = empEl.getBoundingClientRect();
  placeWords(empWords, 1 - ease(clamp((vh * 1.02 - er.top) / (vh * .32))));
  const tr = tokenEl.getBoundingClientRect();
  placeWords(tokenWords, 1 - ease(clamp((vh * 1.02 - tr.top) / (vh * .32))));

  // marquee moves with scroll
  const mr = mqSec.getBoundingClientRect();
  S.mq = lerp(S.mq, -(vh - mr.top) * .55, d);
  const third = mq.scrollWidth / 3;
  mq.style.transform = `translate3d(${(S.mq % third) - (S.mq > 0 ? third : 0)}px,0,0)`;

  // vision cards rise in with stagger
  const cr = cardsWrap.getBoundingClientRect();
  const cp = clamp((vh - cr.top) / (vh * .85));
  cardEls.forEach((c, i) => c.style.setProperty('--ty', (cardOff[i] * (1 - easeIO(clamp(cp * 1.25 - i * .04)))) + 'px'));

  // coin spins with scroll
  S.coin = lerp(S.coin, y * .28, d);
  coin.style.transform = `rotateY(${S.coin + (reduce ? 0 : now * .01)}deg) rotateX(8deg)`;

  // HUD
  const max = document.documentElement.scrollHeight - vh, sp = clamp(y / max);
  if (loaded) pctEl.textContent = p < .3 && statusTxt ? statusTxt : Math.round(sp * 99);
  if (Math.abs(y - lastY) > 4) { document.body.classList.toggle('hide-head', y > lastY && y > 80); lastY = y; }
  if (y < 20) document.body.classList.remove('hide-head');
  const hudOut = 1 - clamp(p / .3);
  codeEl.style.opacity = code2El.style.opacity = slashEl.style.opacity = hudOut;
  progBar.style.transform = `translateY(${sp * (progBar.parentElement.clientHeight - 60)}px)`;

  // footer logo rises
  const fr = foot.getBoundingClientRect();
  const fp = ease(clamp((vh - fr.top) / (fr.height * .8)));
  footMark.style.setProperty('--fm', (100 - fp * 100) + '%');
  footMark.style.setProperty('--fr', (-60 + fp * 60) + 'deg');

  requestAnimationFrame(frame);
}
addEventListener('resize', () => { buildLines(); fxLines.classList.add('instant'); sizeStage(); });

/* ================= INTRO STAGE ================= */
const stage = $('#stage'), sx = stage.getContext('2d'), swText = $('#swText'), swR = $('#swR');
const codeEl = $('#code'), code2El = $('#code2'), slashEl = $('.hud-slashes');
let SW = 0, SH = 0, SDPR = 1, swK = 0;
function sizeStage() { SDPR = Math.min(devicePixelRatio || 1, 2); SW = innerWidth; SH = innerHeight; stage.width = SW * SDPR; stage.height = SH * SDPR; }
sizeStage();
const VORTEX = new Path2D();
[0, 120, 240].forEach(a => VORTEX.addPath(new Path2D(BLADE), new DOMMatrix().translate(50, 50).rotate(a).translate(-50, -50)));
const SLIDES = [
  { w: 'INFINITELY SCALE', c: [255, 46, 110] },
  { w: 'BREAK BOUNDARIES', c: [124, 64, 255] },
  { w: 'RUN ENDLESSLY', c: [255, 84, 36] },
  { w: 'REIMAGINE PLAY', c: [22, 206, 196] },
];
let slide = 0, prevSlide = 0, slideAt = 0, tint = SLIDES[0].c.slice();
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
function startSwitch() {
  if (swStart || !loaded) return;
  swStart = slideAt = performance.now();
  statusTxt = 'SCROLL ENABLED';
  scramble(swR, SLIDES[0].w, 700);
}
addEventListener('scroll', () => { if (scrollY > 2) startSwitch(); }, { passive: true });
addEventListener('wheel', startSwitch, { passive: true });
addEventListener('touchmove', startSwitch, { passive: true });
addEventListener('keydown', e => { if (['ArrowDown', 'PageDown', ' ', 'End'].includes(e.key)) startSwitch(); });

const H32 = i => { let x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function scene(i, t, cx, cy, s) {
  const c = sx, x0 = cx - s / 2, y0 = cy - s / 2;
  let g;
  if (i === 0) {           // neon city
    g = c.createLinearGradient(0, y0, 0, cy + s * .12); g.addColorStop(0, '#16031a'); g.addColorStop(1, '#ff2e6e');
    c.fillStyle = g; c.fillRect(x0, y0, s, s);
    const sr = s * .17, sy = cy - s * .02;
    g = c.createLinearGradient(0, sy - sr, 0, sy + sr); g.addColorStop(0, '#ffe08a'); g.addColorStop(1, '#ff2e6e');
    c.fillStyle = g; c.beginPath(); c.arc(cx, sy, sr, 0, 7); c.fill();
    c.fillStyle = '#ff2e6e'; for (let k = 0; k < 6; k++) c.fillRect(cx - sr, sy + k * sr * .16, sr * 2, sr * .05 + k * .6);
    const hz = cy + s * .12, off = (t * .012) % (s * .08);
    for (let k = 0; k < 22; k++) {
      const bw = s * .065, bh = s * (.08 + H32(k) * .26), bx = x0 + k * s * .05 - off;
      c.fillStyle = '#1a0420'; c.fillRect(bx, hz - bh, bw, bh);
      c.fillStyle = k % 3 ? 'rgba(255,90,170,.8)' : 'rgba(110,240,255,.8)';
      for (let w = 0; w < 6; w++) if (H32(k * 9 + w) > .45) c.fillRect(bx + bw * .2 + (w % 2) * bw * .35, hz - bh + 6 + Math.floor(w / 2) * s * .025, bw * .2, 2);
    }
    c.fillStyle = '#12031a'; c.fillRect(x0, hz, s, s);
    c.strokeStyle = 'rgba(255,80,190,.7)'; c.lineWidth = 1;
    for (let k = -16; k <= 16; k++) { c.beginPath(); c.moveTo(cx + k * 6, hz); c.lineTo(cx + k * s * .09, y0 + s); c.stroke(); }
    for (let j = 0; j < 12; j++) { const z = ((j / 12) + t * .0004) % 1, yy = hz + (y0 + s - hz) * z * z; c.globalAlpha = z; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x0 + s, yy); c.stroke(); }
    c.globalAlpha = 1;
  } else if (i === 1) {    // deep space
    c.fillStyle = '#07031a'; c.fillRect(x0, y0, s, s);
    [[-.22, -.12, '#7c40ff', .5], [.24, .18, '#2a6bff', .4], [.05, -.3, '#ff4fd8', .25]].forEach(([dx, dy, col, r]) => {
      g = c.createRadialGradient(cx + dx * s, cy + dy * s, 0, cx + dx * s, cy + dy * s, s * r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(7,3,26,0)');
      c.globalAlpha = .65; c.fillStyle = g; c.fillRect(x0, y0, s, s);
    });
    c.globalAlpha = 1;
    for (let k = 0; k < 140; k++) {
      const z = ((H32(k) + t * .00012) % 1), a = H32(k + 50) * Math.PI * 2, r = z * z * s * .75;
      c.fillStyle = `rgba(255,255,255,${z})`; c.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1 + z * 2.2, 1 + z * 2.2);
    }
    const pr2 = s * .19, px = cx + s * .1, py = cy + s * .06;
    g = c.createRadialGradient(px - pr2 * .4, py - pr2 * .4, pr2 * .1, px, py, pr2); g.addColorStop(0, '#e2d0ff'); g.addColorStop(.5, '#7c40ff'); g.addColorStop(1, '#1a0640');
    c.fillStyle = g; c.beginPath(); c.arc(px, py, pr2, 0, 7); c.fill();
    c.strokeStyle = 'rgba(220,200,255,.75)'; c.lineWidth = 3; c.beginPath(); c.ellipse(px, py, pr2 * 1.8, pr2 * .38, -.35, 0, 7); c.stroke();
  } else if (i === 2) {    // endless dunes
    g = c.createLinearGradient(0, y0, 0, cy + s * .1); g.addColorStop(0, '#2a0505'); g.addColorStop(1, '#ff6a2a');
    c.fillStyle = g; c.fillRect(x0, y0, s, s);
    g = c.createRadialGradient(cx, cy - s * .04, 0, cx, cy - s * .04, s * .24); g.addColorStop(0, '#fff1c4'); g.addColorStop(.5, '#ffb05c'); g.addColorStop(1, 'rgba(255,106,42,0)');
    c.fillStyle = g; c.fillRect(x0, y0, s, s);
    const cols = ['#c2401f', '#8f2a17', '#5a160d', '#2a0806'];
    cols.forEach((col, k) => {
      const base = cy + s * (.04 + k * .09), amp = s * (.025 + k * .012), ph = t * .0006 * (k + 1);
      c.fillStyle = col; c.beginPath(); c.moveTo(x0, y0 + s);
      for (let x = 0; x <= s; x += 8) c.lineTo(x0 + x, base + Math.sin(x / s * 6 + ph + k) * amp + Math.sin(x / s * 13 + ph * 1.7) * amp * .3);
      c.lineTo(x0 + s, y0 + s); c.fill();
    });
  } else {                 // floating islands
    g = c.createLinearGradient(0, y0, 0, cy + s * .15); g.addColorStop(0, '#020f14'); g.addColorStop(1, '#0f7f80');
    c.fillStyle = g; c.fillRect(x0, y0, s, s);
    c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      c.strokeStyle = k === 1 ? 'rgba(160,255,200,.28)' : 'rgba(40,230,220,.3)'; c.lineWidth = s * (.05 - k * .01);
      c.beginPath(); for (let x = 0; x <= s; x += 10) c.lineTo(x0 + x, y0 + s * (.18 + k * .07) + Math.sin(x / s * 5 + t * .001 + k) * s * .04); c.stroke();
    }
    const hz = cy + s * .15;
    c.fillStyle = '#04262a'; c.fillRect(x0, hz, s, s);
    c.strokeStyle = 'rgba(120,255,240,.45)'; c.lineWidth = 1;
    for (let j = 0; j < 10; j++) { const yy = hz + j * j * s * .004 + 4; c.beginPath(); c.moveTo(x0 + ((t * .02 + j * 40) % 60) - 60, yy); for (let x = 0; x < s + 60; x += 30) c.lineTo(x0 + x - ((t * .02 + j * 40) % 60), yy + (x / 30 % 2) * 2); c.stroke(); }
    [[-.18, -.02, .16], [.16, -.1, .12], [.02, .06, .09]].forEach(([dx, dy, w], k) => {
      const ix = cx + dx * s, iy = cy + dy * s + Math.sin(t * .0012 + k * 2) * s * .015, iw = w * s;
      c.fillStyle = '#0b3a36'; c.beginPath(); c.moveTo(ix - iw / 2, iy); c.lineTo(ix + iw / 2, iy); c.lineTo(ix + iw * .1, iy + iw * .55); c.closePath(); c.fill();
      c.fillStyle = '#29d8b4'; c.fillRect(ix - iw / 2, iy - 4, iw, 5);
      c.fillStyle = '#c8fff0'; c.fillRect(ix - iw * .08, iy - iw * .3, iw * .16, iw * .3 - 4);
    });
  }
}

function drawStage(now, p, vh, pr) {
  const sw = swStart ? easeIO(clamp((now - swStart) / 1200)) : 0;
  const out = easeIO(clamp((p - .02) / .3));
  const vis = sw * (1 - out);
  swK = sw;
  if (swStart && out < 1 && now - slideAt > 1800) { prevSlide = slide; slide = (slide + 1) % SLIDES.length; slideAt = now; scramble(swR, SLIDES[slide].w, 650); }
  tint = tint.map((v, i) => v + (SLIDES[slide].c[i] - v) * .07);
  const tr = clamp((now - slideAt) / 650);

  // logo motion after the intro (damped)
  const q = clamp((p - .3) / .9);
  const into = clamp((vh * .5 - (pr.top + pr.height * .5)) / (vh * .2) + 1);
  const d = reduce ? 1 : .085;
  const T = { ry: Math.max(0, p - .3) * 260, sc: 1 - .45 * q, ty: vh * .06 * q, op: 1 - ease(into) };
  for (const k in T) S[k] = lerp(S[k], T[k], d);

  swText.style.opacity = vis;
  const c = sx;
  c.setTransform(SDPR, 0, 0, SDPR, 0, 0);
  c.clearRect(0, 0, SW, SH);
  if (S.op < .01 && vis < .01) return;
  const cx = SW / 2, cy = SH / 2;

  if (vis > .003) {
    let g = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(SW, SH) * .75);
    g.addColorStop(0, rgba(tint, .55 * vis)); g.addColorStop(.45, rgba(tint, .16 * vis)); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, SW, SH);
  }

  const small = 84, big = Math.min(SH * .92, SW * (SW < 700 ? .9 : .62));
  const size = lerp(small, big, vis) * S.sc;
  const spin = (sw * 120 + (reduce ? 0 : vis * now * .004)) * Math.PI / 180;

  if (vis > .003) {   // echo outlines + beams in the slide tint
    [1.55, 2.3, 3.4, 5].forEach((k, i) => {
      const sz = size * k;
      c.save(); c.translate(cx, cy); c.rotate(spin * (1 - i * .12)); c.scale(sz / 100, sz / 100); c.translate(-50, -50);
      c.strokeStyle = rgba(tint, (.75 - i * .14) * vis); c.lineWidth = 1.3 * 100 / sz; c.stroke(VORTEX); c.restore();
    });
    const a = -21 * Math.PI / 180, L = Math.hypot(SW, SH);
    [[0, .7], [-10, .3], [12, .22]].forEach(([dy, o]) => {
      c.strokeStyle = rgba(tint, o * vis); c.lineWidth = dy ? 1 : 1.5;
      c.beginPath(); c.moveTo(cx - Math.cos(a) * L, cy + dy - Math.sin(a) * L); c.lineTo(cx + Math.cos(a) * L, cy + dy + Math.sin(a) * L); c.stroke();
    });
  }

  // the logo / window
  const fx = Math.cos(S.ry * Math.PI / 180);
  c.save();
  c.globalAlpha = S.op;
  c.translate(cx, cy + S.ty);
  c.scale(Math.abs(fx) < .02 ? .02 : fx, 1);
  c.rotate(spin);
  c.scale(size / 100, size / 100);
  c.translate(-50, -50);
  if (fx < 0) {
    c.fillStyle = '#16161c'; c.fill(VORTEX);
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 100 / size; c.stroke(VORTEX);
  } else {
    if (vis > .01) {
      c.save(); c.clip(VORTEX);
      c.setTransform(SDPR, 0, 0, SDPR, 0, 0);
      const s = size * 1.05;
      scene(prevSlide, now, cx, cy, s);
      if (tr < 1) {   // diagonal wipe into the next world
        const e = easeIO(tr), w = s * 2.2, edge = cx - s * 1.1 + w * e;
        c.save(); c.beginPath(); c.moveTo(cx - s, cy - s); c.lineTo(edge + s * .3, cy - s); c.lineTo(edge - s * .3, cy + s); c.lineTo(cx - s, cy + s); c.closePath(); c.clip();
        scene(slide, now, cx, cy, s); c.restore();
        c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(edge + s * .3, cy - s); c.lineTo(edge - s * .3, cy + s); c.stroke();
      } else { scene(slide, now, cx, cy, s); prevSlide = slide; }
      c.restore();
    }
    if (vis < .99) {
      const g = c.createLinearGradient(0, 100, 100, 0); g.addColorStop(0, '#8e0e35'); g.addColorStop(.55, '#d31c55'); g.addColorStop(1, '#ff6a98');
      c.globalAlpha = S.op * (1 - vis); c.fillStyle = g;
      c.shadowColor = 'rgba(255,46,110,.5)'; c.shadowBlur = 24; c.fill(VORTEX);
    }
  }
  c.restore();
}

/* ================= HERO PANEL SCENE (canvas) ================= */
const cv = $('#grid'), ctx = cv.getContext('2d');
let W = 0, H = 0, mx = 0, my = 0, smx = 0, smy = 0, heroOn = true;
const stars = Array.from({ length: 80 }, () => ({ x: srnd(), y: srnd() * .5, z: srnd() }));
function sizeGrid() { const dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
const roGrid = new ResizeObserver(sizeGrid); roGrid.observe(cv);
const ioHero = new IntersectionObserver(es => { heroOn = es[0].isIntersecting; }); ioHero.observe(heroPanel);
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
function drawGrid(t) {
  requestAnimationFrame(drawGrid);
  if (!W || !heroOn) return;
  smx = lerp(smx, mx, .05); smy = lerp(smy, my, .05);
  const hz = H * (.58 + smy * .03), vx = W * (.5 - smx * .08);
  ctx.clearRect(0, 0, W, H);
  let g = ctx.createRadialGradient(vx, hz, 0, vx, hz, W * .55);
  g.addColorStop(0, 'rgba(255,79,216,.28)'); g.addColorStop(.4, 'rgba(90,40,160,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const s of stars) { ctx.fillStyle = `rgba(255,230,245,${(.4 + .6 * Math.abs(Math.sin(t * .001 + s.z * 20))) * s.z * .8})`; ctx.fillRect(s.x * W - smx * 30 * s.z, s.y * H, 1.5 * s.z + .4, 1.5 * s.z + .4); }
  // side pillars (arcade hall)
  for (let i = 0; i < 8; i++) {
    const side = i < 4 ? -1 : 1, k = i % 4, px = vx + side * W * (.12 + k * .1), ph = H * (.18 + k * .07);
    ctx.fillStyle = 'rgba(30,22,40,.9)'; ctx.fillRect(px - 14 - k * 4, hz - ph, 28 + k * 8, ph);
    ctx.fillStyle = k % 2 ? 'rgba(80,230,230,.85)' : 'rgba(255,79,216,.85)'; ctx.fillRect(px - 10 - k * 3, hz - ph + 8, 20 + k * 6, 3);
  }
  ctx.save(); ctx.beginPath(); ctx.rect(0, hz, W, H - hz); ctx.clip();
  const fg = ctx.createLinearGradient(0, hz, 0, H); fg.addColorStop(0, 'rgba(255,79,216,.1)'); fg.addColorStop(1, 'rgba(10,8,12,0)');
  ctx.fillStyle = fg; ctx.fillRect(0, hz, W, H - hz);
  for (let i = -24; i <= 24; i++) { ctx.strokeStyle = `rgba(120,230,235,${.5 - Math.abs(i) / 24 * .4})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(vx + i * 6, hz); ctx.lineTo(vx + i * W * .16, H + 40); ctx.stroke(); }
  const sp = reduce ? 0 : t * .0002;
  for (let j = 0; j < 20; j++) { const z = ((j / 20) + sp) % 1, yy = hz + (H - hz) * z ** 2.6; ctx.strokeStyle = `rgba(255,120,200,${z * .6})`; ctx.lineWidth = .5 + z * 1.4; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,220,240,.85)'; ctx.lineWidth = 1.4; ctx.shadowColor = '#ff4fd8'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.moveTo(0, hz); ctx.lineTo(W, hz); ctx.stroke(); ctx.shadowBlur = 0;
  // stage logo
  drawLogo(ctx, vx, hz - H * .12, H * .16, t * .0006, 0, .95);
}

/* ================= REVEAL ON VIEW ================= */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('vis');
  if (e.target.id === 'visionTitle') scramble(e.target, e.target.dataset.text, 1500, BLOCKS);
  io.unobserve(e.target);
}), { threshold: .25 });
$$('.big, .huge, .logos, #visionTitle').forEach(el => io.observe(el));

/* ================= ART GENERATOR ================= */
let artN = 0;
function art(a, b, kind, vb = '0 0 240 360') {
  const id = 'ag' + (artN++);
  const iso = (x, y, s, c) => `<g transform="translate(${x} ${y})"><path d="M0 ${-s}L${s} ${-s / 2}L0 0L${-s} ${-s / 2}Z" fill="${c}" opacity=".95"/><path d="M${-s} ${-s / 2}L0 0V${s}L${-s} ${s / 2}Z" fill="${c}" opacity=".6"/><path d="M${s} ${-s / 2}L0 0V${s}L${s} ${s / 2}Z" fill="${c}" opacity=".35"/></g>`;
  const B = {
    iso: iso(120, 230, 70, b) + iso(60, 300, 34, '#fff') + iso(180, 310, 28, a),
    ring: `<circle cx="120" cy="230" r="80" fill="none" stroke="${b}" stroke-width="18"/><circle cx="120" cy="230" r="46" fill="${b}" opacity=".45"/><svg x="88" y="198" width="64" height="64" viewBox="0 0 100 100" fill="#fff">${MARK}</svg>`,
    grid: Array.from({ length: 8 }, (_, i) => `<path d="M0 ${200 + i * 22}H240" stroke="${b}" stroke-opacity="${.2 + i * .08}"/><path d="M${i * 34} 180L${120 + (i - 3.5) * 60} 360" stroke="${b}" stroke-opacity=".5"/>`).join('') + iso(120, 200, 50, '#fff'),
    hex: [0, 1, 2, 3, 4, 5].map(i => { const x = 50 + (i % 3) * 70, y = 200 + Math.floor(i / 3) * 70; return `<polygon points="${x},${y - 30} ${x + 26},${y - 15} ${x + 26},${y + 15} ${x},${y + 30} ${x - 26},${y + 15} ${x - 26},${y - 15}" fill="${i % 2 ? b : 'none'}" stroke="#fff" stroke-opacity=".6"/>`; }).join(''),
    bars: Array.from({ length: 9 }, (_, i) => { const h = 40 + ((artN * 37 + i * 53) % 130); return `<rect x="${14 + i * 24}" y="${360 - h}" width="16" height="${h}" fill="${i % 3 ? b : '#fff'}" opacity="${.5 + (i % 3) * .2}"/>`; }).join(''),
    orb: `<defs><radialGradient id="${id}o" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></radialGradient></defs><circle cx="120" cy="230" r="90" fill="url(#${id}o)"/><ellipse cx="120" cy="230" rx="130" ry="24" fill="none" stroke="#fff" stroke-opacity=".6"/>`,
    globe: `<defs><radialGradient id="${id}g" cx=".4" cy=".35"><stop offset="0" stop-color="#ffd0e4"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></radialGradient></defs><circle cx="120" cy="230" r="95" fill="url(#${id}g)" opacity=".9"/>${Array.from({ length: 7 }, (_, i) => `<ellipse cx="120" cy="230" rx="${95 - i * 14}" ry="95" fill="none" stroke="#fff" stroke-opacity=".35"/>`).join('')}${Array.from({ length: 5 }, (_, i) => `<path d="M25 ${170 + i * 30}H215" stroke="#fff" stroke-opacity=".3"/>`).join('')}${Array.from({ length: 22 }, (_, i) => `<rect x="${(i * 53) % 240}" y="${120 + (i * 37) % 220}" width="${8 + (i % 4) * 4}" height="${8 + (i % 4) * 4}" fill="#fff" opacity="${.3 + (i % 3) * .2}"/>`).join('')}`,
    vortex: `<svg x="40" y="150" width="160" height="160" viewBox="0 0 100 100" fill="${b}">${MARK}</svg><circle cx="120" cy="230" r="100" fill="none" stroke="#fff" stroke-opacity=".25" stroke-dasharray="4 6"/>`
  };
  return `<svg class="art" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="#0e0e10"/></linearGradient><pattern id="${id}p" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#fff" opacity=".18"/></pattern></defs><rect x="-200" y="-200" width="640" height="760" fill="url(#${id})"/><rect x="-200" y="-200" width="640" height="760" fill="url(#${id}p)"/>${B[kind]}</svg>`;
}

/* ================= DATA ================= */
const ECO = [
  { t: 'About', l: 'Autonomous worlds', a: ['#7a1640', '#ff4f9a', 'globe'] },
  { t: 'Labs', l: 'Forge Labs', a: ['#1d2a5c', '#7fe3ea', 'grid'], s: ['Vortyx Shardchains', 'Vortyx SDK', 'Vortyx Mod Kit'] },
  { t: 'Origin', l: 'Origin Ventures', a: ['#4b1a6b', '#ff4fd8', 'orb'], s: ['Origin Ventures', 'Studio Accelerator'] },
  { t: 'Nexion', l: 'Expand universes', a: ['#0b4a4c', '#ff6fb0', 'iso'], s: ['Quest Hub', 'Arena Tactics', 'Creator Hall'] },
];
const ECO_COPY = [
  [2, 'Origin', 'Capital, research and go-to-market support for studios building open economies, from first prototype to global launch.'],
  [1, 'Labs', 'The protocol layer: real-time Shardchains, a cross-engine SDK and modding tools that let studios ship onchain games without compromising on speed.'],
  [3, 'Nexion', 'Consumer apps that turn players into participants, with one identity, one inventory and rewards that travel across every game in the network.'],
];
const CARDS = [
  ['Participation layer', '#0f6d7a', '#d8ff3a', 'iso', 'A single account, inventory and reputation that follows each player across every Vortyx title. Sign in once, keep everything you earn, and carry your history into the next world.'],
  ['Chain & token', '#a3164a', '#ff8ab4', 'ring', '$VRTX launches on Robinhood Chain. It secures the network, pays for Shardchain blockspace and captures protocol fees, with a fixed share of revenue flowing to stakers and the community treasury.'],
  ['Quests', '#3d6b12', '#d8ff3a', 'hex', 'Nexion Quests reward meaningful play: discovering new titles, completing seasons and contributing to communities, each verified onchain and redeemable network-wide.'],
  ['SDK network', '#1d2a5c', '#7fe3ea', 'grid', 'Native plugins for Unity, Unreal and the web. Wallets, items, marketplaces and analytics ship in days, not quarters, with no blockchain expertise required.'],
  ['Shardchains', '#4b1a6b', '#7fe3ea', 'orb', 'Ephemeral execution layers spun up per match, raid or session. Sub-second, gas-free gameplay that settles to Robinhood Chain in a single proof.'],
  ['Mod kit', '#7a1530', '#ff8a5b', 'bars', 'Players remix maps, items and rules inside sanctioned sandboxes. Creator royalties are enforced at the protocol level, so original developers always share in the upside.'],
  ['Creator hall', '#0b4a3c', '#ff4fd8', 'vortex', 'A launch platform for independent teams: grants, distribution, publishing support and transparent revenue splits from day one.'],
  ['Autonomous worlds', '#7a1640', '#ff4f9a', 'globe', 'Persistent, fully onchain worlds whose rules live in open smart contracts and evolve through the governance of the players who inhabit them.'],
];
const POSTS = [
  { t: 'Vortyx closes strategic round to scale Forge Labs', c: 'News', d: '04 Dec 2026', m: 4, a: ['#3a0d1d', '#ff2e6e', 'vortex'], b: ['Vortyx has closed a strategic funding round to accelerate Forge Labs and bring the Vortyx SDK to general availability.', 'Capital will be deployed across three priorities: expanding the Shardchain engineering team, doubling the Creator Hall grants programme, and building regional player communities across Southeast Asia and Latin America.', 'A detailed allocation report will be published alongside the next quarterly treasury update.'] },
  { t: '$VRTX will launch on Robinhood Chain', c: 'News', d: '18 Nov 2026', m: 5, a: ['#efe9ec', '#ff2e6e', 'ring'], b: ['Vortyx has selected Robinhood Chain, an Ethereum Layer 2 built for tokenised assets, as the home of the $VRTX token.', 'Robinhood Chain gives the network low fees, fast finality and native access to Ethereum liquidity, the foundations real-time game economies need.', 'The token generation event is scheduled for Q1 2027. The official contract address will be published only on verified Vortyx channels; any address shared before then should be treated as a scam.'] },
  { t: 'Introducing $VRTX: tokenomics and launch plan', c: 'Token', d: '06 Nov 2026', m: 6, a: ['#1a1d2a', '#ff4fd8', 'bars'], b: ['$VRTX has a fixed total supply of 1,000,000,000 tokens. No additional tokens can ever be minted.', 'Over a third of the supply is reserved for the community through quests, play rewards and ecosystem incentives. Core contributor and investor allocations are subject to a 12-month cliff and multi-year vesting.', 'At launch, $VRTX will power Shardchain blockspace, staking and governance across every game in the network.'] },
  { t: 'Q3 2026 treasury report: runway, reserves and grants', c: 'Reports', d: '15 Oct 2026', m: 5, a: ['#0b4a3c', '#d8ff3a', 'hex'], b: ['The treasury closed the quarter with a strengthened stable reserve and a runway well beyond plan.', 'Expenditure was concentrated on core protocol engineering, two independent security audits and the first cohort of Creator Hall grants.', 'Full figures, wallet disclosures and audit summaries are published every quarter.'] },
  { t: 'Inside Shardchains: one execution layer per game session', c: 'Engineering', d: '28 Sep 2026', m: 7, a: ['#4b1a6b', '#7fe3ea', 'orb'], b: ['Shardchains are lightweight execution environments that exist only for as long as a match, raid or session requires.', 'Within a shard, player actions are confirmed instantly and at zero cost. When the session ends, the final state is compressed into a single proof and settled on Robinhood Chain.', 'The result: real-time games can rely on onchain logic without asking players to wait for, or pay for, every action.'] },
];
const PARTNERS = ['Northgate Capital', 'Lumen Digital', 'Kairo Ventures', 'Atlas Guild', 'Bitforge', 'Halcyon', 'Sable Fund', 'Orbit DAO', 'Meridian', 'Quanta Labs', 'Driftwood', 'Polaris', 'Ember & Co', 'Nimbus', 'Vantage', 'Tessera', 'Oakline', 'Redshift'];
const GAMES = [
  ['Starfall Run', '#0f6d7a', '#d8ff3a', 'grid', 'Live', 'Endless runner', 'Sprint across collapsing star lanes, collect shards and keep every piece of gear you earn from season to season.'],
  ['Ashen Crown', '#a3164a', '#ff8ab4', 'orb', 'Beta', 'Strategy RPG', 'Restore a fallen house to power in a player-governed kingdom where every castle has a real owner.'],
  ['Tidebreak', '#1d2a5c', '#7fe3ea', 'hex', 'Live', 'Naval tactics', 'Assemble fleets from modular parts and battle across tide-shifting maps, with every match settled on Shardchains.'],
  ['Mech Garden', '#3d6b12', '#d8ff3a', 'iso', 'Alpha', 'Cozy builder', 'Cultivate robots like plants, trade seeds with friends and design your own floating island.'],
  ['Null Arena', '#4b1a6b', '#ff8a5b', 'bars', 'Coming soon', 'Arena shooter', 'Fast-paced 3v3 combat on community-built maps, with creator revenue sharing built into every match.'],
  ['Glass Kingdom', '#0b4a3c', '#7fe3ea', 'ring', 'Beta', 'Autonomous world', 'A persistent onchain world where the rules themselves can be amended by the players who live there.'],
  ['Pixel Siege', '#7a1530', '#ffb36b', 'bars', 'Live', 'Tower defense', 'Defend shared fortresses with your guild on player-designed, player-owned maps.'],
  ['Orbit Riders', '#1d2a5c', '#ff4fd8', 'orb', 'Beta', 'Racing', 'Zero-gravity racing with tradeable, fully upgradeable ships.'],
  ['Deep Hollow', '#0f3d2a', '#d8ff3a', 'hex', 'Alpha', 'Survival', 'Dig, build and trade in a shared underground world that never resets.'],
  ['Neon Courier', '#4b1a6b', '#7fe3ea', 'grid', 'Coming soon', 'Action', 'Run deliveries across a cyberpunk metropolis governed by rival player guilds.'],
];
const ADV = [
  ['Mara Ellison', 'Founding Partner, Northgate Capital', 'Leads gaming investments at a research-driven fund and has backed more than forty studios building open, player-owned economies.', '#ff4fd8'],
  ['Daniel Okafor', 'Co-founder, Atlas Guild', 'Built one of the earliest large-scale player guilds, creating sustainable income for thousands of members across Southeast Asia and Africa.', '#7fe3ea'],
  ['Rina Takeda', 'CEO, Lumen Digital', 'Former platform lead at a global streaming company, now running a studio focused on onchain multiplayer worlds and creator tooling.', '#ff8a5b'],
  ['Jonas Varga', 'Head of Growth, Orbit DAO', 'Oversees partnerships, community and token economy design for a player-governed network with millions of monthly players.', '#d8ff3a'],
  ['Lea Moreau & Sam Hart', 'Managing Directors, Ember & Co', 'Run an advisory firm specialising in Web3 communications and produced an award-winning documentary on play-to-earn communities.', '#ff4fd8'],
];
const ROLES = [
  ['Senior Protocol Engineer', 'Remote · Full-time', 'Forge Labs', 'Design and ship the Shardchain runtime. You have production experience in Rust or Go, have shipped blockchain infrastructure and obsess over latency.'],
  ['Game Economy Designer', 'Singapore or Remote', 'Nexion', 'Model, simulate and balance player economies across partner titles. You think in spreadsheets, systems and incentives, and you love strategy games.'],
  ['Developer Relations Lead', 'Remote · Full-time', 'Ecosystem', 'Help studios integrate the SDK, author documentation and samples, and run hackathons and developer events worldwide.'],
  ['Community Lead, LATAM', 'São Paulo or Remote', 'Origin', 'Grow and support our Spanish- and Portuguese-speaking communities. Native-level Spanish or Portuguese required.'],
];

/* ================= ECOSYSTEM ================= */
const ecoTabs = $('#ecoTabs'), ecoMedia = $('#ecoMedia'), ecoCopy = $('#ecoCopy');
let ecoI = 0, ecoAuto = true;
ecoTabs.innerHTML = ECO.map((e, i) => `<button class="eco-tab" role="tab" data-i="${i}"><small>0${i + 1}</small><i></i>${e.t}</button>`).join('');
ecoCopy.innerHTML = ECO_COPY.map(([i, t, d]) => `<p data-i="${i}"><b>${t}:</b> ${d}</p>`).join('') + `<button class="btn-light" data-video><span class="scr-h">Watch Full Video</span><b>→</b></button>`;
bindScramble(ecoCopy);
function showEco(i) {
  ecoI = i;
  $$('.eco-tab', ecoTabs).forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
  $$('p', ecoCopy).forEach(p => p.classList.toggle('on', +p.dataset.i === i));
  const e = ECO[i];
  ecoMedia.innerHTML = `<div class="anim">${art(e.a[0], e.a[1], e.a[2], '0 130 240 140')}<span class="lbl">${e.l}</span></div>`;
}
ecoTabs.addEventListener('click', e => { const b = e.target.closest('.eco-tab'); if (b) { ecoAuto = false; showEco(+b.dataset.i); } });
ecoMedia.addEventListener('click', () => openSheet('lightpaper', { sec: 'lp-stack' }));
ecoMedia.style.cursor = 'pointer';
showEco(0);
setInterval(() => { if (ecoAuto && !document.hidden) showEco((ecoI + 1) % ECO.length); }, 5000);

/* ================= DRAG-TO-SCROLL ================= */
function dragScroll(el, onEnd) {
  let down = false, sx = 0, sl = 0, moved = 0, vx = 0, lx = 0;
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = lx = e.clientX; sl = el.scrollLeft; moved = 0; vx = 0; el.classList.add('drag'); });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; vx = e.clientX - lx; lx = e.clientX; moved = Math.max(moved, Math.abs(dx)); el.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => {
    if (!down) return; down = false; el.classList.remove('drag');
    let v = -vx * 2; const glide = () => { if (Math.abs(v) < .5) { onEnd?.(); return; } el.scrollLeft += v; v *= .92; requestAnimationFrame(glide); };
    reduce ? onEnd?.() : glide();
  });
  el.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  el.addEventListener('dragstart', e => e.preventDefault());
}

/* ================= VISION CARDS ================= */
const cardsEl = $('#cards');
cardsEl.innerHTML = CARDS.map(([t, a, b, k], i) => `<article class="card" data-card="${i}" role="button" tabindex="-1" aria-label="${t}"><div class="tilt">${art(a, b, k)}<h4>${t}</h4><svg class="tag" viewBox="0 0 100 100" fill="${b}">${MARK}</svg><span class="no">0${i + 1}</span></div></article>`).join('');
const cardEls = $$('.card', cardsEl);
const cardOff = cardEls.map((_, i) => [260, 160, 340, 210, 300, 180, 280, 230][i]);
dragScroll(cardsEl);
function stepCards(dir) { const w = cardEls[0].offsetWidth + parseFloat(getComputedStyle(cardsEl).gap); cardsEl.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' }); }
cardsEl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); stepCards(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); stepCards(-1); } });
cardEls.forEach(c => {
  const tilt = $('.tilt', c);
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); tilt.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - .5) * 14}deg) rotateX(${-((e.clientY - r.top) / r.height - .5) * 14}deg)`; });
  c.addEventListener('pointerleave', () => tilt.style.transform = '');
  c.addEventListener('click', () => openSheet('card', { i: +c.dataset.card }));
});

/* ================= PUBLICATIONS ================= */
const newsRow = $('#newsRow');
newsRow.innerHTML = POSTS.map((p, i) => `<article class="post"><button class="thumb" data-open="article" data-i="${i}" aria-label="Read: ${esc(p.t)}">${art(p.a[0], p.a[1], p.a[2], '0 60 240 240')}</button><h3>${esc(p.t)}</h3><button class="bracket mono" data-open="article" data-i="${i}">Read article</button></article>`).join('');
const postEls = $$('.post', newsRow);
function markPost() {
  const mid = newsRow.getBoundingClientRect().left + newsRow.clientWidth / 2;
  let best = 0, bd = 1e9;
  postEls.forEach((p, i) => { const r = p.getBoundingClientRect(); const dd = Math.abs(r.left + r.width / 2 - mid); if (dd < bd) { bd = dd; best = i; } });
  postEls.forEach((p, i) => p.classList.toggle('on', i === best));
  return best;
}
function centerPost(i) { i = clamp(i, 0, postEls.length - 1); newsRow.scrollTo({ left: postEls[i].offsetLeft - (newsRow.clientWidth - postEls[i].offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }); }
newsRow.addEventListener('scroll', () => requestAnimationFrame(markPost), { passive: true });
newsRow.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); centerPost(markPost() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); centerPost(markPost() - 1); } });
dragScroll(newsRow, () => centerPost(markPost()));
requestAnimationFrame(() => { centerPost(1); setTimeout(markPost, 600); });

/* ================= PARTNERS ================= */
const glyph = i => `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor">${['<circle cx="12" cy="12" r="9"/>', '<rect x="4" y="4" width="16" height="16" transform="rotate(45 12 12)"/>', '<path d="M12 3L21 20H3Z"/>', '<path d="M3 12h18M12 3v18" stroke-width="4"/>', '<circle cx="8" cy="12" r="5"/><circle cx="16" cy="12" r="5"/>', '<path d="M4 4h16v6H4zM4 14h16v6H4z"/>'][i % 6]}</svg>`;
$('#logos').innerHTML = PARTNERS.map((p, i) => `<div class="logo" style="--d:${(i % 6) * .06 + Math.floor(i / 6) * .1}s"><span>${glyph(i)}${p}</span></div>`).join('');
$('#games').innerHTML = GAMES.map((g, i) => `<button class="logo game" data-open="game" data-i="${i}" style="--d:${(i % 5) * .06 + Math.floor(i / 5) * .1}s">${g[0]}</button>`).join('');

/* ================= ADVISORS ================= */
const advList = $('#advList'), advCard = $('#advCard');
let advI = 0, advAuto = true;
advList.innerHTML = ADV.map(([n, r], i) => `<li><button data-i="${i}">${n}<small>${r}</small></button></li>`).join('');
const avatar = (name, col) => {
  const ini = name.split(/\s|&/).filter(Boolean).map(w => w[0]).slice(0, 2).join('');
  return `<svg viewBox="0 0 200 220"><defs><linearGradient id="av" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${col}"/><stop offset="1" stop-color="#3a1a52"/></linearGradient></defs><circle cx="110" cy="80" r="44" fill="url(#av)"/><path d="M30 220C30 150 70 128 110 128S190 150 190 220Z" fill="url(#av)" opacity=".85"/><text x="110" y="92" text-anchor="middle" font-family="Big Shoulders Display" font-weight="900" font-size="36" fill="#111">${ini}</text></svg>`;
};
function showAdv(i) {
  advI = i;
  $$('button', advList).forEach((b, j) => b.classList.toggle('on', j === i));
  const [n, r, dsc, c] = ADV[i];
  advCard.innerHTML = `<div class="anim"><h3>${n}</h3><p class="role mono">${r}</p><p>${dsc}</p></div><div class="ava anim">${avatar(n, c)}</div>`;
}
advList.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { advAuto = false; showAdv(+b.dataset.i); } });
showAdv(0);
setInterval(() => { if (advAuto && !document.hidden) showAdv((advI + 1) % ADV.length); }, 6000);

/* ================= CONTACT FORM ================= */
/* Email delivery: paste your Formspree form URL here (e.g. https://formspree.io/f/abcd1234).
   Works when the site is hosted on your own domain. Left empty, submissions stay in the visitor's browser. */
const FORM_ENDPOINT = 'https://formspree.io/f/mqpbpndv';
async function sendForm(kind, data) {
  if (!FORM_ENDPOINT) return false;
  try {
    const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ _subject: 'Vortyx · ' + kind, kind, ...data }) });
    return r.ok;
  } catch { return false; }
}
const form = $('#form');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#fName'), mail = $('#fMail'), msg = $('#formMsg');
  let ok = true;
  [[name, name.value.trim().length > 1], [mail, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())]].forEach(([el, v]) => { el.parentElement.classList.toggle('err', !v); ok = ok && v; });
  if (!ok) { msg.style.color = '#ff9d9d'; msg.textContent = 'Please add your name and a valid email address.'; return; }
  const list = store.get('vortyx-messages', []);
  list.push({ name: name.value.trim(), email: mail.value.trim(), aff: $('#fAff').value, msg: $('#fMsg').value.trim(), at: new Date().toString() });
  store.set('vortyx-messages', list);
  msg.style.color = 'var(--dim)'; msg.textContent = 'Sending…';
  const sent = await sendForm('Contact', list[list.length - 1]);
  msg.style.color = '#fff';
  msg.innerHTML = `<span class="ok-inline"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg>${sent ? `Thanks, ${esc(name.value.trim())}. Your message has reached our team and we'll reply within two working days.` : `Thanks, ${esc(name.value.trim())}. Your message has been saved. Our inbox isn't connected yet, so for anything urgent please reach us on X at @vortyxhq.`}</span>`;
  form.reset();
});

/* ================= TOAST ================= */
const toastEl = $('#toast'); let toastT;
function toast(t) { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 3200); }

/* ================= GLOBAL CLICK ROUTER ================= */
const sheet = $('#sheet'), sheetBody = $('#sheetBody'), sheetTitle = $('#sheetTitle'), sheetKicker = $('#sheetKicker');
document.addEventListener('click', e => {
  const a = e.target.closest('[data-go]');
  if (a) {
    const id = a.dataset.go, el = document.getElementById(id);
    if (!sheet.hidden) closeSheet();
    if (a.dataset.eco) { ecoAuto = false; showEco(+a.dataset.eco); }
    id === 'top' ? goTo(0) : (el && goTo(el, -20));
    return;
  }
  const o = e.target.closest('[data-open]');
  if (o) { openSheet(o.dataset.open, { i: +o.dataset.i || 0, sec: o.dataset.sec, tab: o.dataset.tab }); return; }
  if (e.target.closest('[data-video]')) { if (!sheet.hidden) closeSheet(); openVideo(); return; }
  if (e.target.closest('[data-close]')) closeSheet();
});

/* ================= SHEETS ================= */
let lastFocus = null, closeT;
const LP = [
  ['lp-abs', 'Abstract', `<p class="lead">Vortyx is an open network for games in which players own what they earn, creators keep what they build and studios share a single, growing audience.</p><p>This lightpaper sets out the problem we address, the products in the Vortyx stack, the design of the $VRTX token and the governance of the network. It is a living document and will evolve as the community ratifies new proposals.</p>`],
  ['lp-prob', 'The problem', `<p>Today, digital items are locked inside individual titles and individual companies. When a game shuts down, players lose the time and money they invested. Creators who extend games rarely share in the value they create, and new studios spend heavily to acquire every player.</p><p>The first generation of Web3 games solved ownership, but often at the cost of speed, affordability and fun.</p>`],
  ['lp-stack', 'The Vortyx stack', `<p>Vortyx is organised into three layers that operate independently or together:</p><ol class="steps"><li><b>Forge Labs: infrastructure</b>Shardchains for real-time play, the Vortyx SDK for Unity, Unreal and the web, the Mod Kit and a cross-chain bridge.</li><li><b>Nexion: player applications</b>Quest Hub, Arena Tactics and Creator Hall, consumer apps that onboard players without crypto jargon.</li><li><b>Origin: growth</b>Origin Ventures, the Studio Accelerator and ecosystem research that help teams and communities grow inside open economies.</li></ol>`],
  ['lp-token', '$VRTX token', `<p>$VRTX has a fixed total supply of <b>1,000,000,000</b> tokens and will launch on <b>Robinhood Chain</b>, an Ethereum Layer 2 designed for tokenised assets, giving the token low fees, fast finality and access to Ethereum liquidity. It captures value from every core activity on the network.</p><ul><li><b>Security:</b> staking secures Shardchains and earns a share of network fees.</li><li><b>Utility:</b> Shardchain blockspace and bridge transfers are paid in $VRTX, with final settlement on Robinhood Chain.</li><li><b>Value accrual:</b> treasury income from games and marketplaces funds buybacks and grants.</li><li><b>Governance:</b> holders vote on upgrades, grants and economic parameters.</li></ul><p class="mono" style="color:var(--dim)">Token allocation</p><div class="bars">${[['Community & quests', 34], ['Ecosystem grants', 20], ['Core contributors (4-yr vest)', 18], ['Strategic investors', 16], ['Treasury', 8], ['Liquidity', 4]].map(([n, v]) => `<div class="bar"><span>${n}</span><i><b data-w="${v * 2.5}"></b></i><span>${v}%</span></div>`).join('')}</div>`],
  ['lp-gov', 'Governance', `<p>Any holder above a modest threshold may submit a Vortyx Improvement Proposal (VIP). Each proposal is discussed for seven days, then put to a five-day vote. Approved proposals are executed through a time-locked multisig while fully onchain execution is completed.</p>`],
  ['lp-road', 'Roadmap', `<ol class="steps"><li><b>Q4 2026: Foundations</b>Quest Hub enters public beta; Shardchain testnet on Robinhood Chain testnet.</li><li><b>Q1 2027: Token launch</b>$VRTX token generation event on Robinhood Chain, with initial liquidity and community rewards going live.</li><li><b>Q2 2027: SDK 1.0 &amp; staking</b>General availability of the SDK, staking goes live and grants cohort one is announced.</li><li><b>Q3 2027: Open worlds</b>Mod Kit, Creator Hall and the first fully onchain partner world.</li></ol>`],
];
const MIG_FAQ = [
  ['Which network is $VRTX launching on?', 'Robinhood Chain, an Ethereum Layer 2 designed for tokenised assets, offering low fees, fast finality and access to Ethereum liquidity.'],
  ['When does $VRTX launch?', 'The token generation event is scheduled for Q1 2027. The exact date will be announced on our verified X account.'],
  ['What is the total supply?', '1,000,000,000 $VRTX, fixed forever. There is no mint function after launch.'],
  ['How can I get $VRTX?', 'By playing and completing Nexion Quests before and after launch, through community rewards, and on supported decentralised exchanges on Robinhood Chain once trading opens.'],
  ['Where is the contract address?', 'It will be published only on vortyx channels you can verify: this website and our official X account. Never trust an address sent by DM, and never share your seed phrase.'],
  ['Are team tokens locked?', 'Yes. Core contributor and investor allocations have a 12-month cliff followed by linear vesting over three years.'],
];
const LEGAL = {
  privacy: ['Privacy policy', 'Last updated December 2026', ['We collect only the information required to operate this website: messages you submit through our forms and aggregated, anonymous analytics.', 'In this preview, form submissions are stored locally in your browser and are never transmitted to a server.', 'We never sell personal data. You may request deletion of any information we hold about you at any time.', 'Privacy enquiries can be submitted through the Connect form.']],
  terms: ['Terms of use', 'Last updated December 2026', ['This website is provided for information purposes only and does not constitute financial advice or an offer to buy or sell any digital asset.', 'Digital assets are highly volatile and may lose all of their value. Always conduct your own research.', 'Vortyx is a concept brand. Names, partners, figures and products shown on this website are illustrative.', 'By using this website you agree not to misuse it or interfere with its operation.']],
};
/* ---------- API KEYS (generated in this browser) ---------- */
const SCOPES = [['worlds:read', 'Read worlds'], ['items:write', 'Mint & move items'], ['quests:write', 'Complete quests'], ['players:read', 'Read players']];
const getKeys = () => store.get('vortyx-keys', []);
const setKeys = k => store.set('vortyx-keys', k);
const activeKey = () => getKeys().find(k => !k.revoked);
function newKey(name, scopes, env) {
  const b = new Uint8Array(24); crypto.getRandomValues(b);
  const body = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  const k = { id: body.slice(0, 8), name: name || 'Untitled key', key: `vtx_${env}_${body}`, env, scopes, created: new Date().toISOString(), calls: 0 };
  setKeys([k, ...getKeys()]);
  return k;
}
const maskKey = k => k.slice(0, 9) + '••••••••••••' + k.slice(-4);
function apiKeysHTML(fresh) {
  const keys = getKeys();
  return `<p class="lead">Create keys to connect your game to the Vortyx SDK and REST API.</p>
  <p class="mono" style="color:var(--dim);text-transform:none">Demo console: keys are generated and stored only in this browser. There is no live Vortyx server yet, so test calls return sample data.</p>
  ${fresh ? `<div class="calc" style="border-color:var(--hot)"><b>Your new key</b><p style="margin:0">Copy it now. For safety it will be shown masked after you leave this screen.</p><pre><button class="copy" data-copy>Copy</button><code>${esc(fresh.key)}</code></pre></div>` : ''}
  <h4>Create a key</h4>
  <form class="calc" id="keyForm" novalidate>
    <label for="kName">Key name<input id="kName" maxlength="40" placeholder="My game server" style="font:16px var(--sans)"></label>
    <div class="row">${SCOPES.map(([v, l], i) => `<label class="chip" style="display:inline-flex;align-items:center;gap:8px;min-height:36px"><input type="checkbox" name="scope" value="${v}" ${i < 2 ? 'checked' : ''}> ${l}</label>`).join('')}</div>
    <div class="row"><label class="chip" style="display:inline-flex;align-items:center;gap:8px"><input type="radio" name="env" value="test" checked> Test</label><label class="chip" style="display:inline-flex;align-items:center;gap:8px"><input type="radio" name="env" value="live"> Live</label></div>
    <button class="btn-light" type="submit" style="justify-self:start"><span class="scr-h">Generate key</span><b>+</b></button>
  </form>
  <h4>Your keys (${keys.filter(k => !k.revoked).length} active)</h4>
  ${keys.length ? `<div class="acc">${keys.map(k => `<details ${fresh && fresh.id === k.id ? 'open' : ''}><summary>${esc(k.name)} <small class="mono" style="color:${k.revoked ? '#ff9d9d' : 'var(--lime)'};margin-left:8px">${k.revoked ? 'revoked' : k.env}</small></summary>
    <p class="mono" style="text-transform:none;word-break:break-all">${maskKey(k.key)}</p>
    <div class="role-meta mono"><span>Created ${new Date(k.created).toLocaleDateString()}</span><span>${k.scopes.join(' · ') || 'no scopes'}</span><span>${k.calls} test calls</span></div>
    ${k.revoked ? '' : `<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px"><button class="chip" data-kcopy="${k.id}">Copy key</button><button class="chip" data-ktest="${k.id}">Send test request</button><button class="chip" data-krevoke="${k.id}">Revoke</button></div>`}</details>`).join('')}</div>` : '<p>No keys yet. Generate your first key above.</p>'}
  <pre id="kOut" hidden><code></code></pre>
  <h4>Use it</h4>
  <pre><button class="copy" data-copy>Copy</button><code>curl https://api.vortyx.example/v1/worlds \
  -H "Authorization: Bearer ${esc(activeKey()?.key || 'YOUR_API_KEY')}"</code></pre>
  <div class="btn-row"><button class="btn-glass" data-open="docs"><span class="scr-h">Back to docs</span><b>←</b></button></div>`;
}
function testKey(id) {
  const keys = getKeys(), k = keys.find(x => x.id === id);
  if (!k || k.revoked) return { status: 401, error: 'invalid_api_key' };
  k.calls++; setKeys(keys);
  if (!k.scopes.includes('worlds:read')) return { status: 403, error: 'missing_scope', needed: 'worlds:read' };
  return { status: 200, env: k.env, data: [{ id: 'wld_glass', name: 'Glass Kingdom', players: 1284, shards: 12 }, { id: 'wld_tide', name: 'Tidebreak', players: 803, shards: 7 }], request_id: 'req_' + Math.random().toString(36).slice(2, 10), note: 'Sample response from the demo console' };
}

const tbl = (head, rows) => `<div class="dtable-wrap"><table class="dtable"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${head[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const ul = a => `<ul class="dlist">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const code = c => `<pre><button class="copy" data-copy>Copy</button><code>${c}</code></pre>`;
const note = (t, c = '') => `<div class="dnote ${c}">${t}</div>`;
function PAGES() {
  const key = esc(activeKey()?.key || 'YOUR_API_KEY');
  return {
  privacy: { k: 'Effective 1 December 2026 · Version 2.1', t: 'Privacy policy', lead: 'This policy explains what information Vortyx collects when you use our website, games, applications and developer tools, why we collect it, how long we keep it and the choices you have. We have written it to be read, not skimmed.', s: [
    ['pv-scope', 'Who we are and scope', `<p>"Vortyx", "we" and "us" refer to the team that operates the Vortyx network, this website, Nexion applications, the Vortyx SDK and related services (together, the "Services"). This policy applies to everyone who visits the website, plays a Vortyx-powered game, uses a Nexion app or integrates our developer tools.</p><p>Partner studios that build on Vortyx operate their own games and are responsible for their own privacy practices. Where a partner game links to its own policy, that policy applies to data the partner collects.</p>`],
    ['pv-collect', 'Information we collect', `<p>We collect the minimum information required to operate the Services:</p>${tbl(['Category', 'Examples', 'Source'], [['Contact details', 'Name, email address, company', 'You, via forms'], ['Wallet data', 'Public wallet address, onchain transactions', 'Public blockchain'], ['Gameplay data', 'Quest progress, achievements, session length', 'Games using the SDK'], ['Developer data', 'API key names, scopes, request counts', 'Developer console'], ['Technical data', 'Browser type, device, approximate region', 'Automatically, aggregated']])}<p>We never ask for, store or have access to your private keys or seed phrase. Anyone who asks you for them on our behalf is attempting fraud.</p>`],
    ['pv-use', 'How we use information', ul(['To operate, maintain and secure the Services, including fraud and abuse prevention.', 'To verify quest completion and distribute rewards to the correct wallet.', 'To respond to enquiries, partnership requests and job applications.', 'To send product updates and newsletters, only where you have opted in.', 'To understand aggregate usage so we can improve performance and design.', 'To comply with legal obligations and enforce our Terms of use.'])],
    ['pv-chain', 'Blockchain data', `<p>Transactions on Robinhood Chain and other public networks are permanently recorded and visible to anyone. Vortyx cannot modify or delete onchain data, including transactions linked to your wallet address. Please consider this before connecting a wallet that is publicly associated with your identity.</p>`],
    ['pv-share', 'Sharing and disclosure', `<p>We do not sell personal data, and we do not share it for third-party advertising. We share limited information only with:</p>${ul(['<b>Service providers</b> who host infrastructure, send email or provide analytics under strict data-processing agreements.', '<b>Partner studios</b>, only the gameplay data needed to credit quests in their games.', '<b>Authorities</b>, where required by law, and only to the extent legally required.', '<b>A successor entity</b> in the event of a merger or restructuring, subject to this policy.'])}`],
    ['pv-cookies', 'Cookies and local storage', `<p>This website uses only essential browser storage: for example, to remember API keys you generate in the developer console and your newsletter preference. We do not use advertising cookies or cross-site tracking. You can clear this data at any time through your browser settings.</p>`],
    ['pv-retain', 'Retention', tbl(['Data', 'Retention period'], [['Contact form messages', '24 months, then deleted'], ['Newsletter subscription', 'Until you unsubscribe'], ['Job applications', '12 months, unless you consent to longer'], ['Aggregated analytics', '26 months'], ['Onchain data', 'Permanent (outside our control)']])],
    ['pv-rights', 'Your rights', `<p>Depending on where you live, you may have the right to access, correct, export or delete your personal data, to object to or restrict certain processing, and to withdraw consent at any time. We honour these requests globally, regardless of jurisdiction. To make a request, use the Connect form and select "Privacy request". We respond within 30 days.</p>`],
    ['pv-sec', 'Security', `<p>We protect data with encryption in transit and at rest, role-based access controls, regular third-party security reviews and a responsible disclosure programme. No system is perfectly secure; if we ever experience a breach affecting your data, we will notify you without undue delay.</p>`],
    ['pv-kids', 'Children', `<p>The Services are not directed to children under 16, and we do not knowingly collect their personal data. If you believe a child has provided us with information, contact us and we will delete it.</p>`],
    ['pv-change', 'Changes to this policy', `<p>We will post any changes on this page and update the effective date. Material changes will be announced on our official X account and in the newsletter at least 14 days before they take effect.</p>`],
  ] },
  terms: { k: 'Effective 1 December 2026 · Version 2.0', t: 'Terms of use', lead: 'These terms govern your access to and use of the Vortyx website, applications, games, SDK and token-related features. By using the Services you agree to these terms. Please read them carefully, particularly the sections on risk and liability.', s: [
    ['tm-elig', 'Eligibility', `<p>You must be at least 18 years old, or the age of majority where you live, to use token-related features. You may not use the Services if you are located in, or a resident of, a jurisdiction where such use is prohibited, or if you are subject to sanctions administered by any applicable authority.</p>`],
    ['tm-acc', 'Accounts and wallets', `<p>You are solely responsible for your wallet, private keys and seed phrase. Vortyx is non-custodial: we never hold your assets and cannot recover lost keys, reverse transactions or restore access to a wallet. Keep your credentials private and use hardware wallets for significant holdings.</p>`],
    ['tm-token', '$VRTX token', `<p>$VRTX is a utility token used for Shardchain blockspace, staking and governance within the Vortyx network. $VRTX is not a share, security, debt instrument or claim on Vortyx revenues, and holding it does not confer ownership of any company.</p>${note('<b>Important:</b> nothing on this website is financial, investment, legal or tax advice. Digital assets are highly volatile and you may lose the entire value of any tokens you acquire. Never acquire tokens with money you cannot afford to lose.', 'warn')}`],
    ['tm-use', 'Acceptable use', `<p>When using the Services you agree not to:</p>${ul(['Exploit bugs, use bots or automate gameplay to farm quests or rewards.', 'Manipulate markets, wash trade or coordinate pump-and-dump activity.', 'Impersonate Vortyx, its team or partners, or distribute fake contract addresses.', 'Interfere with, attack or overload the Services or the underlying networks.', 'Use the Services for money laundering, fraud or any unlawful purpose.', 'Infringe the intellectual property or privacy rights of others.'])}<p>We may suspend reward eligibility or access to off-chain features for violations.</p>`],
    ['tm-ip', 'Intellectual property', `<p>The Vortyx name, logo, website design and original content are the property of Vortyx. You may share links and screenshots for non-commercial commentary. The SDK is licensed under its own developer licence. Items you own onchain remain yours, subject to the rules of the game in which they are used.</p>`],
    ['tm-third', 'Third-party games and services', `<p>Partner games, wallets, exchanges and bridges are operated by third parties. Vortyx does not control them and is not responsible for their availability, security or conduct. Review their terms before use.</p>`],
    ['tm-risk', 'Risks', ul(['<b>Market risk:</b> token prices may fluctuate significantly or fall to zero.', '<b>Technology risk:</b> smart contracts, bridges and blockchains may contain vulnerabilities despite audits.', '<b>Regulatory risk:</b> changes in law may restrict the use or transfer of tokens in your jurisdiction.', '<b>Network risk:</b> Robinhood Chain or connected networks may experience congestion, forks or outages.'])],
    ['tm-liab', 'Disclaimers and limitation of liability', `<p>The Services are provided "as is" and "as available" without warranties of any kind. To the maximum extent permitted by law, Vortyx is not liable for indirect, incidental or consequential losses, including lost profits, lost data or loss of digital assets, arising from your use of the Services.</p>`],
    ['tm-change', 'Changes and termination', `<p>We may update these terms from time to time. Material changes will be announced at least 14 days in advance. You may stop using the Services at any time. We may suspend access to off-chain features where required by law or to protect the network.</p>`],
    ['tm-contact', 'Contact', `<p>Questions about these terms can be sent through the Connect form on this website, selecting "Legal".</p>`],
  ] },
  docs: { k: 'SDK v0.9 preview · Updated December 2026', t: 'Developer documentation', lead: 'Everything you need to add player-owned items, wallets, quests and onchain economies to your game. The Vortyx SDK supports Unity, Unreal Engine and the web, with settlement on Robinhood Chain.', s: [
    ['dc-over', 'Overview', `<p>The Vortyx platform is made up of four building blocks you can adopt independently:</p>${tbl(['Module', 'What it does'], [['Identity', 'Passwordless login with an embedded wallet, or bring-your-own wallet.'], ['Inventory', 'Mint, transfer and read player items as onchain assets.'], ['Quests', 'Define objectives and reward players with $VRTX or items.'], ['Shardchains', 'Run real-time game logic off the main chain, settle in one proof.']])}`],
    ['dc-start', 'Quickstart', `<h5>1. Install</h5>${code('npm install @vortyx/sdk')}<h5>2. Initialise</h5>${code(`import { Vortyx } from "@vortyx/sdk";

const vx = new Vortyx({
  gameId: "YOUR_GAME_ID",
  apiKey: "${key}",
  network: "robinhood-testnet"
});`)}<h5>3. Log a player in</h5>${code(`const player = await vx.login();
console.log(player.id, player.wallet);`)}<h5>4. Reward a quest</h5>${code(`await vx.quests.complete("first-win", { player: player.id });`)}`],
    ['dc-auth', 'Authentication', `<p>All server-side requests are authenticated with an API key sent as a bearer token. Create and manage keys in the developer console. Test keys (<code>vtx_test_…</code>) only work against testnet; live keys (<code>vtx_live_…</code>) work against mainnet.</p>${code(`curl https://api.vortyx.io/v1/worlds \\
  -H "Authorization: Bearer ${key}"`)}${note('Never embed a live key in a game client. Call the API from your backend and keep keys in environment variables.', 'warn')}`],
    ['dc-api', 'REST API reference', tbl(['Method', 'Endpoint', 'Scope', 'Description'], [['GET', '/v1/worlds', 'worlds:read', 'List worlds registered to your game'], ['GET', '/v1/players/{id}', 'players:read', 'Fetch a player profile and wallet'], ['GET', '/v1/players/{id}/items', 'items:read', 'List items owned by a player'], ['POST', '/v1/items/mint', 'items:write', 'Mint an item to a player wallet'], ['POST', '/v1/quests/{id}/complete', 'quests:write', 'Mark a quest complete and pay rewards'], ['POST', '/v1/shards', 'shards:write', 'Open a Shardchain session for a match']])],
    ['dc-hooks', 'Webhooks', `<p>Subscribe to events instead of polling. Every webhook is signed with HMAC-SHA256 so you can verify it came from Vortyx.</p>${tbl(['Event', 'Fired when'], [['player.created', 'A player logs in for the first time'], ['item.transferred', 'An item changes owner'], ['quest.completed', 'A quest is completed and rewards are sent'], ['shard.settled', 'A Shardchain session is settled on Robinhood Chain']])}`],
    ['dc-limits', 'Rate limits and errors', `${tbl(['Plan', 'Requests / minute', 'Shard sessions / day'], [['Testnet', '600', '1,000'], ['Studio', '3,000', '50,000'], ['Enterprise', 'Custom', 'Custom']])}${tbl(['Status', 'Meaning'], [['401', 'Missing, invalid or revoked API key'], ['403', 'The key lacks the required scope'], ['429', 'Rate limit exceeded; retry after the given delay'], ['5xx', 'Temporary server error; retry with backoff']])}`],
    ['dc-engines', 'Engine support', tbl(['Platform', 'Package', 'Status'], [['Web / Node.js', '@vortyx/sdk', 'Preview'], ['Unity (2021.3+)', 'com.vortyx.sdk', 'Preview'], ['Unreal Engine 5', 'VortyxSDK plugin', 'Private beta'], ['Godot 4', 'Community plugin', 'Planned']])],
    ['dc-support', 'Support', `<p>Studios in the early access programme receive a dedicated integration engineer and a private support channel. Public developers can open issues on our GitHub. General availability of the SDK is planned for Q2 2027.</p><div class="btn-row"><button class="btn-light" data-open="apikeys"><span class="scr-h">${activeKey() ? 'Manage API keys' : 'Create an API key'}</span><b>→</b></button><button class="btn-glass" data-apply="SDK early access"><span class="scr-h">Request early access</span><b>→</b></button></div>`],
  ] },
  sdk: { k: 'Coming soon · General availability Q2 2027', t: 'Vortyx SDK', lead: 'One SDK to make any game an open economy. Drop it into Unity, Unreal or the web and ship player-owned items, wallets, quests and marketplaces in days instead of quarters, without your team writing a line of Solidity.', s: [
    ['sk-why', 'Why studios choose it', ul(['<b>No blockchain expertise required:</b> high-level APIs such as <code>player.inventory()</code> hide chain complexity.', '<b>Invisible wallets:</b> players sign in with email or social login and receive an embedded wallet automatically.', '<b>Gas-free gameplay:</b> Shardchains let in-match actions run instantly and at zero cost to players.', '<b>Built-in royalties:</b> earn a share of every secondary sale of your items, enforced at protocol level.', '<b>Shared audience:</b> every game on Vortyx is discoverable through Nexion apps and Quests.'])],
    ['sk-feat', 'Features', tbl(['Feature', 'Description'], [['Embedded wallets', 'Non-custodial wallets created at login, exportable at any time'], ['Item minting', 'ERC-1155 items with metadata, rarity and upgrade paths'], ['Marketplace kit', 'Drop-in UI for listing, buying and trading items'], ['Quest engine', 'Server-verified objectives with $VRTX and item rewards'], ['Analytics', 'Retention, economy health and item velocity dashboards'], ['Anti-cheat hooks', 'Signals to flag bot farming and reward abuse']])],
    ['sk-time', 'Release timeline', `<ol class="steps"><li><b>Q4 2026: Private preview</b>Web SDK and Unity package for early access studios.</li><li><b>Q1 2027: Public testnet</b>Open sign-up on Robinhood Chain testnet with test API keys.</li><li><b>Q2 2027: General availability</b>Mainnet support, Unreal plugin and the marketplace kit.</li><li><b>Q3 2027: Mod Kit</b>Player-created content with automatic creator royalties.</li></ol>`],
    ['sk-price', 'Pricing', `${tbl(['Plan', 'Price', 'Includes'], [['Indie', 'Free', 'Up to 10,000 monthly players, testnet and mainnet'], ['Studio', '2% of primary sales', 'Unlimited players, priority support, analytics'], ['Enterprise', 'Custom', 'Dedicated Shardchains, SLA and integration team']])}<p>There are no upfront fees. Studios in the Creator Hall grants programme receive the Studio plan free for 12 months.</p><div class="btn-row"><button class="btn-light" data-open="docs"><span class="scr-h">Read the docs</span><b>→</b></button><button class="btn-glass" data-apply="SDK early access"><span class="scr-h">Request early access</span><b>→</b></button></div>`],
  ] },
  bridge: { k: 'Coming soon · Planned for Q2 2027', t: 'Vortyx Bridge', lead: 'Vortyx Bridge will move $VRTX and in-game items between Robinhood Chain and Ethereum mainnet securely and at low cost, so players can bring their assets wherever the best games and markets are.', s: [
    ['br-how', 'How it works', `<ol class="steps"><li><b>Lock</b>You deposit $VRTX or an item into the bridge contract on the source chain.</li><li><b>Prove</b>The deposit is verified by a validity proof, not by a trusted committee.</li><li><b>Release</b>The same asset is released to your wallet on the destination chain.</li><li><b>Return any time</b>Bridge back whenever you like; supply across chains is always one-to-one.</li></ol>`],
    ['br-net', 'Supported networks', tbl(['Network', 'Assets', 'Typical time', 'Status'], [['Robinhood Chain', '$VRTX, items', 'Native', 'At launch'], ['Ethereum mainnet', '$VRTX, items', '~15 minutes', 'At launch'], ['Arbitrum One', '$VRTX', '~10 minutes', 'Planned'], ['Base', '$VRTX', '~10 minutes', 'Planned']])],
    ['br-sec', 'Security', `${ul(['Independent smart contract audits by at least two firms before launch, with reports published in full.', 'Rate limits and a guardian pause on unusual outflows during the first months of operation.', 'A public bug bounty with rewards proportional to severity.', 'Open-source contracts verified on block explorers.'])}${note('Until launch, any website claiming to be the Vortyx Bridge is fraudulent. The official link will be published only on this website and our verified X account.', 'warn')}`],
    ['br-fee', 'Fees', `<p>The bridge charges a flat 0.05% protocol fee plus the network gas of the source and destination chains. Protocol fees go to the community treasury.</p><div class="btn-row"><button class="btn-light" data-open="newsletter"><span class="scr-h">Notify me at launch</span><b>→</b></button></div>`],
  ] },
  apps: { k: 'Coming soon · Rolling releases from Q1 2027', t: 'Ecosystem apps', lead: 'Nexion is the family of consumer apps that turns Vortyx from infrastructure into a destination: one place to discover games, track progress, earn rewards and connect with other players.', s: [
    ['ap-list', 'The apps', tbl(['App', 'What it is', 'Status'], [['Quest Hub', 'Discover games and earn rewards for meaningful play', 'Public beta'], ['Arena Tactics', 'A competitive strategy game showcasing Shardchain speed', 'Closed beta'], ['Creator Hall', 'Launch, fund and publish games built by independent teams', 'Q2 2027'], ['Vortyx Wallet', 'A gaming-first wallet for items, $VRTX and achievements', 'Q1 2027'], ['Vortyx Market', 'Trade items from every game in one marketplace', 'Q2 2027']])],
    ['ap-id', 'One identity everywhere', `<p>Every app shares the same Vortyx ID. Your profile, achievements, reputation and inventory follow you across apps and games, so progress you make in one place is recognised everywhere in the network.</p>`],
    ['ap-mobile', 'Platforms', `<p>Nexion apps are built for the web first, with native iOS and Android versions following general availability. Desktop users can access every app directly in the browser, with no download required.</p><div class="btn-row"><button class="btn-light" data-go="ecosystem" data-eco="3"><span class="scr-h">Explore Nexion</span><b>→</b></button><button class="btn-glass" data-open="newsletter"><span class="scr-h">Get release updates</span><b>→</b></button></div>`],
  ] },
  grants: { k: 'Coming soon · Cohort 1 opens Q1 2027', t: 'Grants & programs', lead: 'Twenty percent of the $VRTX supply is reserved for ecosystem growth. Our programmes fund the studios, creators and researchers building the future of open game economies, with capital, tools and distribution.', s: [
    ['gr-prog', 'Programmes', tbl(['Programme', 'For', 'Support'], [['Builder Grants', 'Indie studios and solo developers', 'Up to $50,000 in $VRTX, milestone-based'], ['Studio Accelerator', 'Teams with a playable prototype', '12 weeks of mentoring, investment and launch support'], ['Creator Fund', 'Modders, artists and content creators', 'Monthly rewards based on community impact'], ['Research Grants', 'Universities and independent researchers', 'Funding for game-economy and cryptography research']])],
    ['gr-crit', 'What we look for', ul(['A game or tool that is fun or useful first, with ownership as an enhancement, not a gimmick.', 'A clear plan to integrate the Vortyx SDK or Shardchains.', 'A team that ships: a playable build, prototype or public track record.', 'Sustainable economic design that does not rely on token emissions alone.'])],
    ['gr-proc', 'Application process', `<ol class="steps"><li><b>Apply</b>Submit a short proposal describing your project, team and milestones.</li><li><b>Review</b>Our grants committee replies within three weeks.</li><li><b>Interview</b>A 45-minute call to discuss scope, technical plan and budget.</li><li><b>Build</b>Funding is released in tranches as milestones are delivered and verified.</li></ol>`],
    ['gr-gov', 'Transparency', `<p>Every grant above $10,000 is published with its milestones and payment status. Grant budgets for each cohort are approved by $VRTX governance, and the committee reports quarterly to the community.</p><div class="btn-row"><button class="btn-light" data-apply="Grant application"><span class="scr-h">Apply for a grant</span><b>→</b></button><button class="btn-glass" data-open="newsletter"><span class="scr-h">Notify me when cohort 1 opens</span><b>→</b></button></div>`],
  ] },
  quests: { k: 'Nexion · Public beta', t: 'Quests', lead: 'Quests reward players for the things that make a game community thrive: discovering new titles, mastering them and helping others. Progress is verified by the game server, recorded onchain and redeemable across the entire Vortyx network.', s: [
    ['qs-how', 'How Quests work', `<ol class="steps"><li><b>Sign in with Vortyx ID</b>One login for every partner game, with a wallet created for you.</li><li><b>Pick a quest</b>Choose from discovery, skill, seasonal and community quests.</li><li><b>Play</b>The game verifies your progress automatically; there are no screenshots or forms.</li><li><b>Claim</b>Collect XP, items and $VRTX rewards once tokens launch.</li></ol>`],
    ['qs-types', 'Quest types', tbl(['Type', 'Example', 'Reward'], [['Discovery', 'Play three new partner games this week', 'XP + badge'], ['Skill', 'Reach Gold rank in Arena Tactics', 'Rare item'], ['Seasonal', 'Complete the Winter Season pass', '$VRTX allocation'], ['Community', 'Create a guide rated helpful by 50 players', 'Creator points']])],
    ['qs-xp', 'Levels and reputation', `<p>Every completed quest earns XP towards your Vortyx level. Higher levels unlock better quests, early access to new games and a larger share of seasonal reward pools. Reputation is non-transferable, so it cannot be bought, only earned.</p>`],
    ['qs-fair', 'Fair play', `<p>Quests are designed to reward people, not bots. We combine server-side verification, behavioural signals and optional proof-of-personhood to keep rewards fair. Accounts found farming with automation lose their reward eligibility.</p><div class="btn-row"><button class="btn-light" data-go="ecosystem" data-eco="3"><span class="scr-h">See Nexion apps</span><b>→</b></button><button class="btn-glass" data-open="newsletter"><span class="scr-h">Join the beta waitlist</span><b>→</b></button></div>`],
  ] },
  careers: { k: `${ROLES.length} open roles · Remote-first`, t: 'Careers', lead: 'We are building the network where play has no edges, and we are looking for people who care about games as much as they care about craft. We are a small, senior, remote-first team spread across eight time zones.', s: [
    ['cr-roles', 'Open roles', `<div class="acc">${ROLES.map(([t, l, team, dsc], i) => `<details ${i === 0 ? 'open' : ''}><summary>${t}</summary><div class="role-meta mono"><span>${l}</span><span>${team}</span></div><p>${dsc}</p><p><button class="btn-light" data-apply="${esc(t)}"><span class="scr-h">Apply for this role</span><b>→</b></button></p></details>`).join('')}</div>`],
    ['cr-values', 'How we work', ul(['<b>Players first.</b> Every decision starts with what makes games more fun and more fair.', '<b>Ship, then polish.</b> We release early, listen hard and iterate weekly.', '<b>Write it down.</b> Async by default, with clear docs instead of endless meetings.', '<b>Own the outcome.</b> Small teams with real responsibility and the trust to use it.'])],
    ['cr-benefits', 'Benefits', tbl(['Benefit', 'Details'], [['Compensation', 'Competitive salary benchmarked globally, plus $VRTX token grants'], ['Time off', '30 days paid leave plus local public holidays'], ['Equipment', 'A $3,000 budget for your home setup'], ['Learning', '$1,500 a year for courses, books and conferences'], ['Health', 'Health coverage or a monthly stipend, depending on location'], ['Offsite', 'An annual in-person team week, somewhere worth travelling to']])],
    ['cr-proc', 'Hiring process', `<ol class="steps"><li><b>Intro call</b>30 minutes to get to know each other.</li><li><b>Skills conversation</b>A deep-dive with the team you would join.</li><li><b>Paid work trial</b>A short, paid project that mirrors the real job.</li><li><b>Offer</b>We aim to complete the process within three weeks.</li></ol><p>Don't see your role? We always want to hear from exceptional people.</p><div class="btn-row"><button class="btn-light" data-apply="Open application"><span class="scr-h">Send an open application</span><b>→</b></button></div>`],
  ] },
  };
}
function pageHTML(p) {
  return `<p class="lead">${p.lead}</p><ul class="toc">${p.s.map(([id, t]) => `<li><button data-lp="${id}">${t}</button></li>`).join('')}</ul>${p.s.map(([id, t, h]) => `<section class="dsec" id="${id}"><h4>${t}</h4>${h}</section>`).join('')}`;
}
function sheetHTML(type, o) {
  switch (type) {
    case 'lightpaper': return { k: 'Lightpaper v0.9 · December 2026', t: 'Vortyx lightpaper', h: `<ul class="toc">${LP.map(([id, t]) => `<li><button data-lp="${id}">${t}</button></li>`).join('')}</ul>${LP.map(([id, t, b]) => `<section id="${id}"><h4>${t}</h4>${b}</section>`).join('')}<p style="margin-top:30px"><button class="btn-light" data-open="migrate"><span class="scr-h">Migrate tokens</span><b>→</b></button></p>` };
    case 'migrate': {
      const faq = o.tab === 'faq';
      return { k: 'Launching on Robinhood Chain', t: '$VRTX token', h: `<ul class="toc"><li><button class="${faq ? '' : 'on'} chip" data-mtab="calc">Overview</button></li><li><button class="${faq ? 'on' : ''} chip" data-mtab="faq">FAQ</button></li></ul>
      <div data-mpane="calc" ${faq ? 'hidden' : ''}>
        <div class="calc"><div class="row" style="justify-content:space-between;gap:18px">${[['Network', 'Robinhood Chain'], ['Ticker', '$VRTX'], ['Total supply', '1,000,000,000'], ['Launch', 'Q1 2027']].map(([k, v]) => `<div><span class="mono" style="color:var(--dim)">${k}</span><div class="out" style="font-size:clamp(20px,3vw,30px)">${v}</div></div>`).join('')}</div>
        <p class="mono" style="color:var(--dim);margin:0;text-transform:none">Contract address: announced at launch on verified channels only</p></div>
        <h4>Token allocation</h4>
        <div class="bars">${[['Community & quests', 34], ['Ecosystem grants', 20], ['Core contributors (4-yr vest)', 18], ['Strategic investors', 16], ['Treasury', 8], ['Liquidity', 4]].map(([n, v]) => `<div class="bar"><span>${n}</span><i><b data-w="${v * 2.5}"></b></i><span>${v}%</span></div>`).join('')}</div>
        <h4>How to be ready for launch</h4>
        <ol class="steps"><li><b>Set up a wallet</b>Any Ethereum-compatible wallet works on Robinhood Chain.</li><li><b>Earn early</b>Complete Nexion Quests now; eligible activity is rewarded at launch.</li><li><b>Follow verified channels</b>The contract address is announced only on this site and our official X account.</li><li><b>Launch day</b>Claim rewards and trade $VRTX on supported exchanges on Robinhood Chain.</li></ol>
        <button class="btn-light" data-start-mig><span class="scr-h">Get launch updates</span><b>→</b></button>
      </div>
      <div data-mpane="faq" ${faq ? '' : 'hidden'}><div class="acc">${MIG_FAQ.map(([q, a], i) => `<details ${i === 0 ? 'open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div>` };
    }
    case 'articles': return { k: `${POSTS.length} articles`, t: 'Publications', h: `<ul class="toc">${['All', ...new Set(POSTS.map(p => p.c))].map((c, i) => `<li><button class="chip ${i ? '' : 'on'}" data-cat="${c}">${c}</button></li>`).join('')}</ul><div id="artList">${POSTS.map((p, i) => `<button class="list-item" data-open="article" data-i="${i}" data-c="${p.c}"><span class="th">${art(p.a[0], p.a[1], p.a[2], '0 60 240 240')}</span><span><small class="mono">${p.c} · ${p.d}</small><b>${esc(p.t)}</b><small>${p.m} min read</small></span></button>`).join('')}</div>` };
    case 'article': {
      const i = clamp(o.i || 0, 0, POSTS.length - 1), p = POSTS[i], n = (i + 1) % POSTS.length;
      return { k: `${p.c} · ${p.d} · ${p.m} min read`, t: p.t, h: `<div class="art-hero">${art(p.a[0], p.a[1], p.a[2], '0 150 240 120')}</div>${p.b.map((x, j) => `<p class="${j ? '' : 'lead'}">${x}</p>`).join('')}<div class="btn-row"><button class="btn-light" data-open="article" data-i="${n}"><span class="scr-h">Next article</span><b>→</b></button><button class="btn-glass" data-open="articles"><span class="scr-h">All articles</span><b>☰</b></button></div>` };
    }
    case 'privacy': case 'terms': case 'docs': case 'sdk': case 'bridge': case 'apps': case 'grants': case 'quests': case 'careers': { const pg = PAGES()[type]; return { k: pg.k, t: pg.t, h: pageHTML(pg) }; }
    case 'apikeys': return { k: 'Developer console · demo', t: 'API keys', h: apiKeysHTML() };
    case 'newsletter': return { k: 'Monthly · no spam', t: 'Newsletter', center: true, h: `<p>Product launches, new partner titles and governance updates, delivered once a month. No noise.</p><form class="inline-form" id="nlForm" novalidate><input id="nlMail" type="email" placeholder="you@example.com" autocomplete="email" aria-label="Email address" required><button class="btn-light" type="submit"><span class="scr-h">Subscribe</span><b>→</b></button></form><p class="mono" id="nlMsg" style="text-transform:none;min-height:1.4em"></p>` };
    case 'game': { const [t, a, b, k, s, g, dsc] = GAMES[o.i || 0]; return { k: `${g} · ${s}`, t, h: `<div class="art-hero">${art(a, b, k, '0 140 240 120')}</div><p class="lead">${dsc}</p><div class="btn-row"><button class="btn-light" data-video><span class="scr-h">Watch trailer</span><b>▶</b></button><button class="btn-glass" data-open="newsletter"><span class="scr-h">Notify me</span><b>→</b></button></div>` }; }
    case 'card': { const i = o.i || 0, [t, a, b, k, dsc] = CARDS[i]; return { k: `Vision 0${i + 1}`, t, h: `<div class="art-hero">${art(a, b, k, '0 140 240 120')}</div><p class="lead">${dsc}</p><div class="btn-row"><button class="btn-light" data-open="lightpaper" data-sec="lp-stack"><span class="scr-h">Read in lightpaper</span><b>→</b></button>${i < CARDS.length - 1 ? `<button class="btn-glass" data-open="card" data-i="${i + 1}"><span class="scr-h">Next</span><b>→</b></button>` : ''}</div>` }; }
  }
  return { k: '', t: '', h: '' };
}
function openSheet(type, o = {}) {
  const s = sheetHTML(type, o);
  clearTimeout(closeT);
  const wasOpen = !sheet.hidden && sheet.classList.contains('open');
  sheetKicker.textContent = s.k; sheetTitle.textContent = s.t;
  sheetBody.innerHTML = `<div class="anim">${s.h}</div>`;
  sheetBody.scrollTop = 0;
  bindScramble(sheetBody);
  sheet.classList.toggle('center', !!s.center);
  document.body.classList.add('sheet-on');
  if (!wasOpen) {
    lastFocus = document.activeElement;
    sheet.hidden = false;
    lockScroll(true);
    requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('open')));
    setTimeout(() => $('.sheet-x', sheet).focus({ preventScroll: true }), 50);
  }
  setTimeout(() => $$('.bar b', sheetBody).forEach(b => b.style.width = b.dataset.w + '%'), 300);
  if (type === 'migrate') calcMig();
  if (o.sec) setTimeout(() => { const t = $('#' + o.sec, sheetBody); t && sheetBody.scrollTo({ top: t.offsetTop - 10, behavior: 'smooth' }); }, wasOpen ? 50 : 600);
}
function closeSheet() {
  if (sheet.hidden || !sheet.classList.contains('open')) return;
  sheet.classList.remove('open');
  lockScroll(false);
  document.body.classList.remove('sheet-on');
  closeT = setTimeout(() => { sheet.hidden = true; }, 750);
  lastFocus?.focus?.({ preventScroll: true });
}
function calcMig() {
  const i = $('#mIn', sheetBody), out = $('#mOut', sheetBody);
  if (!i) return;
  out.textContent = (Math.max(0, parseFloat(i.value) || 0) / 4).toLocaleString(undefined, { maximumFractionDigits: 4 });
}
sheetBody.addEventListener('input', e => { if (e.target.id === 'mIn') calcMig(); });
sheetBody.addEventListener('click', e => {
  const t = e.target;
  const lp = t.closest('[data-lp]');
  if (lp) { const s = $('#' + lp.dataset.lp, sheetBody); s && sheetBody.scrollTo({ top: s.offsetTop - 10, behavior: 'smooth' }); return; }
  const mt = t.closest('[data-mtab]');
  if (mt) { $$('[data-mtab]', sheetBody).forEach(b => b.classList.toggle('on', b === mt)); $$('[data-mpane]', sheetBody).forEach(p => p.hidden = p.dataset.mpane !== mt.dataset.mtab); return; }
  const amt = t.closest('[data-amt]');
  if (amt) { $('#mIn', sheetBody).value = amt.dataset.amt; calcMig(); return; }
  if (t.closest('[data-start-mig]')) { openSheet('newsletter'); return; }
  const cat = t.closest('[data-cat]');
  if (cat) { $$('[data-cat]', sheetBody).forEach(b => b.classList.toggle('on', b === cat)); $$('#artList .list-item', sheetBody).forEach(it => it.hidden = cat.dataset.cat !== 'All' && it.dataset.c !== cat.dataset.cat); return; }
  const ap = t.closest('[data-apply]');
  if (ap) {
    closeSheet();
    const sdk = ap.dataset.apply === 'SDK early access';
    $('#fAff').value = sdk ? 'Developer' : 'Job applicant';
    $('#fMsg').value = sdk ? 'Requesting SDK early access for my studio: ' : `Applying for: ${ap.dataset.apply}. `;
    setTimeout(() => { goTo($('#connect')); setTimeout(() => $('#fName').focus({ preventScroll: true }), 1700); }, 300);
    return;
  }
  const kc = t.closest('[data-kcopy]');
  if (kc) { const k = getKeys().find(x => x.id === kc.dataset.kcopy); navigator.clipboard?.writeText(k.key).then(() => toast('API key copied.')).catch(() => toast('Copy was blocked by the browser.')); return; }
  const kt = t.closest('[data-ktest]');
  if (kt) { const out = $('#kOut', sheetBody); out.hidden = false; out.querySelector('code').textContent = 'GET /v1/worlds\n\n' + JSON.stringify(testKey(kt.dataset.ktest), null, 2); out.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
  const kr = t.closest('[data-krevoke]');
  if (kr) { if (!confirm('Revoke this key? Apps using it will stop working.')) return; const keys = getKeys(); keys.find(x => x.id === kr.dataset.krevoke).revoked = true; setKeys(keys); sheetBody.innerHTML = `<div class="anim">${apiKeysHTML()}</div>`; bindScramble(sheetBody); toast('Key revoked.'); return; }
  const cp = t.closest('[data-copy]');
  if (cp) navigator.clipboard?.writeText(cp.nextElementSibling.textContent).then(() => { cp.textContent = 'Copied'; setTimeout(() => cp.textContent = 'Copy', 1500); }).catch(() => toast('Copy was blocked. Select the code and copy it manually.'));
});
sheetBody.addEventListener('submit', async e => {
  if (e.target.id === 'keyForm') {
    e.preventDefault();
    const f = e.target, scopes = [...f.querySelectorAll('[name=scope]:checked')].map(x => x.value);
    if (!scopes.length) { toast('Pick at least one scope.'); return; }
    const k = newKey($('#kName', f).value.trim(), scopes, f.querySelector('[name=env]:checked').value);
    sheetBody.innerHTML = `<div class="anim">${apiKeysHTML(k)}</div>`; bindScramble(sheetBody); sheetBody.scrollTop = 0;
    toast('API key created.');
    return;
  }
  if (e.target.id !== 'nlForm') return;
  e.preventDefault();
  const m = $('#nlMail', sheetBody), msg = $('#nlMsg', sheetBody);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value.trim())) { msg.style.color = '#ff9d9d'; msg.textContent = 'Please enter a valid email address.'; return; }
  const sent = await sendForm('Newsletter', { email: m.value.trim() });
  const subs = store.get('vortyx-subs', []); if (!subs.includes(m.value.trim())) subs.push(m.value.trim()); store.set('vortyx-subs', subs);
  const xUrl = 'https://x.com/vortyxhq';
  e.target.outerHTML = `<div class="ok-card"><span class="ok-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg></span><b>You're on the list</b><p>${sent ? `Thanks! ${esc(m.value.trim())} is subscribed. Expect launch news, new partner titles and governance updates once a month.` : `${esc(m.value.trim())} is saved for launch updates. Email delivery isn't switched on yet, so follow @vortyxhq on X for the latest news in the meantime.`}</p><a class="btn-light" href="${xUrl}" target="_blank" rel="noopener"><span class="scr-h">Follow on X</span><b>→</b></a></div>`;
  msg.textContent = '';
});

/* ================= MAGNETIC BUTTONS ================= */
if (matchMedia('(hover:hover)').matches && !reduce) {
  document.addEventListener('pointermove', e => {
    const b = e.target.closest('.btn-light,.btn-glass,.sq,.sheet-x');
    $$('.mag').forEach(m => { if (m !== b) { m.classList.remove('mag'); m.style.transition = 'transform .7s cubic-bezier(.16,1,.3,1),background .4s,color .4s'; m.style.transform = ''; } });
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.classList.add('mag');
    b.style.transition = 'transform .25s ease-out,background .4s,color .4s';
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px,${(e.clientY - r.top - r.height / 2) * .3}px)`;
  });
}

/* ================= CURSOR ================= */
const cur = $('#cursor'); let cx = -100, cy = -100, tx = -100, ty = -100;
document.addEventListener('mouseleave', () => cur.classList.remove('on'));
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { if (tx < -50) { cx = e.clientX; cy = e.clientY; } cur.classList.add('on'); } tx = e.clientX; ty = e.clientY; cur.classList.toggle('hot', !!e.target.closest('a,button,input,select,textarea,.card,summary')); });
(function moveCur() { cx = lerp(cx, tx, .2); cy = lerp(cy, ty, .2); cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(moveCur); })();

/* ================= VIDEO (canvas trailer) ================= */
const modal = $('#modal'), tcv = $('#trailer'), tctx = tcv.getContext('2d');
const vPlay = $('#vPlay'), vFill = $('#vFill'), vTime = $('#vTime'), vBar = $('#vBar'), sceneNo = $('#sceneNo'), sceneTitle = $('#sceneTitle');
const SCENES = ['Every world starts with a spark', 'Built on infinite ground', 'Three forces, one vortex', 'Cities made by players', 'Economies in orbit', 'Vortyx — play has no edges'];
const DUR = 24;
let vOn = false, vPlaying = false, vT = 0, vLast = 0, vScene = -1, warp = [];
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function openVideo() {
  modal.hidden = false; vOn = true; vT = 0; vScene = -1; vPlaying = true; vPlay.textContent = '❚❚'; vPlay.setAttribute('aria-label', 'Pause');
  const dpr = Math.min(devicePixelRatio || 1, 2); tcv.width = tcv.clientWidth * dpr; tcv.height = tcv.clientHeight * dpr;
  warp = Array.from({ length: 420 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
  lockScroll(true); vLast = performance.now(); requestAnimationFrame(drawTrailer); $('#modalX').focus();
}
function closeVideo() { if (modal.hidden) return; modal.hidden = true; vOn = false; lockScroll(false); }
function togglePlay() { if (vT >= DUR) vT = 0; vPlaying = !vPlaying; vPlay.textContent = vPlaying ? '❚❚' : '▶'; vPlay.setAttribute('aria-label', vPlaying ? 'Pause' : 'Play'); }
vPlay.addEventListener('click', togglePlay);
$('#vRestart').addEventListener('click', () => { vT = 0; vScene = -1; if (!vPlaying) togglePlay(); });
vBar.addEventListener('click', e => { const r = vBar.getBoundingClientRect(); vT = clamp((e.clientX - r.left) / r.width) * DUR; });
$('#modalX').addEventListener('click', closeVideo);
modal.addEventListener('click', e => { if (e.target === modal) closeVideo(); });
const blade = new Path2D(BLADE);
function drawLogo(c, x, y, s, rot, spread = 0, alpha = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = alpha;
  const g = c.createLinearGradient(-s / 2, s / 2, s / 2, -s / 2); g.addColorStop(0, '#8e0e35'); g.addColorStop(.55, '#d31c55'); g.addColorStop(1, '#ff6a98');
  c.fillStyle = g; c.shadowColor = '#ff2e6e'; c.shadowBlur = 30;
  for (let k = 0; k < 3; k++) { c.save(); c.rotate(k * Math.PI * 2 / 3); c.translate(0, -spread); c.scale(s / 100, s / 100); c.translate(-50, -50); c.fill(blade); c.restore(); }
  c.restore();
}
function drawTrailer(now) {
  if (!vOn) return;
  const dt = Math.min(.05, (now - vLast) / 1000); vLast = now;
  if (vPlaying) { vT += dt; if (vT >= DUR) { vT = DUR; vPlaying = false; vPlay.textContent = '↻'; vPlay.setAttribute('aria-label', 'Replay'); } }
  const w = tcv.width, h = tcv.height, sc = Math.min(5, Math.floor(vT / 4)), lt = (vT % 4) / 4;
  if (sc !== vScene) { vScene = sc; sceneNo.textContent = `Scene 0${sc + 1}`; scramble(sceneTitle, SCENES[sc], 700); }
  vFill.style.width = (vT / DUR * 100) + '%'; vTime.textContent = `${fmt(vT)} / ${fmt(DUR)}`;
  const spd = vPlaying ? 1 : 0, T = now / 1000;
  tctx.fillStyle = sc === 0 ? 'rgba(8,5,10,.3)' : '#08050a'; tctx.fillRect(0, 0, w, h);
  if (sc === 0 || sc === 5) {
    for (const s of warp) {
      s.z -= .012 * spd * (sc === 5 ? .3 : 1); if (s.z <= .01) { s.z = 1; s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; }
      const px = w / 2 + s.x / s.z * w * .3, py = h / 2 + s.y / s.z * h * .3, sz = (1 - s.z) * 3;
      tctx.fillStyle = s.x > 0 ? '#ff4fd8' : '#7fe3ea'; tctx.fillRect(px, py, sz, sz);
    }
    if (sc === 0) drawLogo(tctx, w / 2, h / 2, h * .08 * lt, T, 0, lt);
    else { drawLogo(tctx, w / 2, h * .42, h * .3, T * .4); tctx.fillStyle = '#fff'; tctx.font = `900 ${h * .1}px "Big Shoulders Display"`; tctx.textAlign = 'center'; tctx.globalAlpha = lt; tctx.fillText('VORTYX', w / 2, h * .72); tctx.globalAlpha = 1; }
  } else if (sc === 1) {
    const hz = h * .5;
    for (let i = -20; i <= 20; i++) { tctx.strokeStyle = `rgba(127,227,234,${.6 - Math.abs(i) / 30})`; tctx.beginPath(); tctx.moveTo(w / 2 + i * 4, hz); tctx.lineTo(w / 2 + i * w * .12, h); tctx.stroke(); }
    for (let j = 0; j < 20; j++) { const z = ((j / 20) + vT * .5) % 1, yy = hz + (h - hz) * z ** 2.4; tctx.strokeStyle = `rgba(255,79,216,${z})`; tctx.beginPath(); tctx.moveTo(0, yy); tctx.lineTo(w, yy); tctx.stroke(); }
    tctx.strokeStyle = '#fde'; tctx.shadowColor = '#ff4fd8'; tctx.shadowBlur = 20; tctx.beginPath(); tctx.moveTo(0, hz); tctx.lineTo(w, hz); tctx.stroke(); tctx.shadowBlur = 0;
  } else if (sc === 2) {
    drawLogo(tctx, w / 2, h / 2, h * .4, T * .6 + (1 - easeIO(lt)) * 3, (1 - easeIO(lt)) * h * .6);
  } else if (sc === 3) {
    for (let i = 0; i < 26; i++) {
      const x = (i * 97) % w, bh = h * (.15 + ((i * 53) % 40) / 100) * easeIO(clamp(lt * 1.5 - i * .02)), bw = w * .04;
      tctx.fillStyle = i % 3 ? 'rgba(127,227,234,.6)' : 'rgba(255,79,216,.8)'; tctx.fillRect(x, h * .8 - bh, bw, bh);
    }
    tctx.fillStyle = 'rgba(255,79,216,.25)'; tctx.fillRect(0, h * .8, w, 2);
  } else if (sc === 4) {
    drawLogo(tctx, w / 2, h / 2, h * .14, T);
    for (let i = 0; i < 140; i++) { const a = i * 2.4 + T * (0.3 + (i % 5) * .1), r = h * (.15 + (i % 14) * .025); tctx.fillStyle = i % 2 ? '#ff4fd8' : '#7fe3ea'; tctx.fillRect(w / 2 + Math.cos(a) * r * 1.6, h / 2 + Math.sin(a) * r * .6, 2.5, 2.5); }
  }
  requestAnimationFrame(drawTrailer);
}

/* ================= KEYBOARD ================= */
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!modal.hidden) closeVideo(); else closeSheet(); }
  if (e.key === ' ' && !modal.hidden && !e.target.closest('button')) { e.preventDefault(); togglePlay(); }
});

/* ================= START ================= */
requestAnimationFrame(frame);
requestAnimationFrame(drawGrid);
}
