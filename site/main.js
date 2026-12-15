{
/* Vortyx website
   Normal page flow with a fixed background layer driven by scroll. */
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
try { if (window.Lenis && !reduce) lenis = new Lenis({ lerp: .1, smoothWheel: true, wheelMultiplier: 1, syncTouch: false, touchMultiplier: 1 }); } catch { lenis = null; }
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
const bgLast = [];
let scrolledOn = false;
const S = { ry: 0, sc: 1, ty: 0, op: 1, mq: 0, coin: 0 };   // damped values
function frame(now) {
  lenis?.raf(now);
  const y = scrollY, vh = innerHeight, p = y / vh;
  const d = reduce ? 1 : .085;

  // background
  const tgt = targetCols();
  curCols = curCols.map((c, i) => mix(c, tgt[i], reduce ? 1 : .06));
  for (let i = 0; i < 4; i++) { const v = css(curCols[i]); if (v !== bgLast[i]) { bgLast[i] = v; bg.style.setProperty('--c' + i, v); } }
  if (!bgLast.o) { bgLast.o = 1; bg.style.setProperty('--o', 1); }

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
  if (loaded) { const t = String(p < .3 && statusTxt ? statusTxt : Math.round(sp * 99)); if (t !== pctEl.textContent) pctEl.textContent = t; }
  if (Math.abs(y - lastY) > 4) { document.body.classList.toggle('hide-head', y > lastY && y > 80); lastY = y; }
  if (y < 20) document.body.classList.remove('hide-head');
  if ((y > 40) !== scrolledOn) { scrolledOn = y > 40; document.body.classList.toggle('scrolled', scrolledOn); }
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
  { t: 'Vortyx', l: 'Game first', a: ['#7a1640', '#ff4f9a', 'globe'] },
  { t: 'Play', l: 'Core Defense', a: ['#1d2a5c', '#7fe3ea', 'grid'] },
  { t: 'Own', l: 'Vortyx Items', a: ['#4b1a6b', '#ff4fd8', 'orb'] },
  { t: 'Next', l: 'More games', a: ['#0b4a4c', '#ff6fb0', 'iso'] },
];
const ECO_COPY = [
  [1, 'Play (live)', 'Core Defense is a free arcade shooter that runs in your browser on desktop and phone. No wallet, no download, no sign up.'],
  [2, 'Own (in development)', 'Vortyx Items are badges and ship skins for Core Defense. The contract is written and tested, and is not deployed yet. It goes to testnet first.'],
  [3, 'Next (planned)', 'More games under the Vortyx name. Nothing beyond Core Defense is playable today.'],
];
const CARDS = [
  ['Core Defense', '#0f6d7a', '#d8ff3a', 'iso', 'Live now. A free vertical shooter you can play in the browser, with no wallet and no download.'],
  ['30 levels', '#a3164a', '#ff8ab4', 'ring', 'Live now. Every level is two waves and a boss, and each one is harder than the last. The sky changes with the level.'],
  ['10 bosses', '#3d6b12', '#d8ff3a', 'hex', 'Live now. Each boss has its own shape and turret layout. Break the turrets to expose the core.'],
  ['Upgrades', '#1d2a5c', '#7fe3ea', 'grid', 'Live now. Pick one of three upgrades after each wave: spread shot, rapid fire, heavy rounds, seeker missiles, a wingman and more.'],
  ['10 soundtracks', '#4b1a6b', '#7fe3ea', 'orb', 'Live now. The music is generated in your browser and changes with the theme of each level.'],
  ['Vortyx Items', '#7a1530', '#ff8a5b', 'bars', 'In development. Three badges that cannot be traded and two ship skins that can. The contract is public and tested, but not deployed yet. Testnet items have no monetary value.'],
  ['$VRTX', '#0b4a3c', '#ff4fd8', 'vortex', 'Live on Robinhood Chain since 15 December 2026. You do not need it to play Core Defense. Holding 100,000 $VRTX unlocks Aurora Wing, a ship skin in Core Defense. It only changes how your ship looks.'],
  ['More games', '#7a1640', '#ff4f9a', 'globe', 'Planned. Core Defense is the first Vortyx game. New titles will be announced when there is something to play.'],
];
const POSTS = [
  { t: '$VRTX is live: what to check first', c: 'Token', d: '15 Dec 2026', m: 1, a: ['#efe9ec', '#ff2e6e', 'ring'], b: ['$VRTX is live on Robinhood Chain. The contract address is in the $VRTX token section of this website. Compare the full address before you do anything.', 'You do not need the token to play Core Defense. Holding 100,000 $VRTX unlocks Aurora Wing, a ship skin in Core Defense. It only changes how your ship looks.', 'Total supply is 1,000,000,000. Each trade on Pons costs 4%: a 3% creator fee, which goes to Vortyx, and a 1% Pons fee, of which Vortyx receives 70%. The creator wallet burned 11,701,141 $VRTX, 1.17% of supply, on 15 December 2026. We have not published any token lock or audit, so do not assume there is one.', 'Tokens can lose all of their value. Nothing here is financial advice.'] },
  { t: 'Core Defense is live', c: 'Game', d: '15 Dec 2026', m: 1, a: ['#1a1d2a', '#ff4fd8', 'bars'], b: ['Core Defense is our first game. It is a vertical shooter with 30 levels, 10 bosses and 10 enemy types, and it is free to play in the browser.', 'After each wave you pick one of three upgrades, so every run is a little different. Your scores and achievements are saved in your own browser.', 'The whole game is a single file, and the source is public on GitHub.'] },
  { t: 'Vortyx Items: what is built and what is not', c: 'Development', d: '15 Dec 2026', m: 1, a: ['#4b1a6b', '#7fe3ea', 'orb'], b: ['Vortyx Items is an ERC-1155 contract with three badges and two ship skins for Core Defense. The code and its tests are on GitHub. The contract has not been deployed yet.', 'It will go to testnet first, where items have no monetary value. The current version does not check gameplay, so anyone could claim an item directly from the contract.', 'Before any mainnet release, claims need to be verified by a game server and the contract needs an independent audit. Neither has been done yet.'] },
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
  msg.innerHTML = `<span class="ok-inline"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg>${sent ? `Thanks, ${esc(name.value.trim())}. Your message has been sent.` : `Thanks, ${esc(name.value.trim())}. Your message has been saved. Our inbox isn't connected yet, so for anything urgent please reach us on X at @vortyxhq.`}</span>`;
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
  ['lp-abs', 'What Vortyx is', `<p class="lead">Vortyx is a web3 gaming project that started with the game.</p><p>Core Defense is free to play today. The next step is letting players own badges and ship skins from the game. This page separates what exists from what is only planned.</p>`],
  ['lp-stack', 'What exists today', `<ol class="steps"><li><b>Live: Core Defense</b>30 levels, 10 bosses, 10 enemy types and 10 soundtracks, free in the browser.</li><li><b>In development: Vortyx Items</b>An ERC-1155 contract with three badges and two ship skins. Written and tested, not deployed and not audited.</li><li><b>Planned: more games</b>No release dates yet.</li></ol>`],
  ['lp-token', '$VRTX token', `<p>$VRTX is live on <b>Robinhood Chain</b>. You do not need it to play Core Defense. Holding 100,000 $VRTX unlocks Aurora Wing, a ship skin in Core Defense. It only changes how your ship looks.</p><div class="cabox"><span class="mono">Contract address</span><code>0x42b0ab0ce013b14f4cd85b885c9519684883aa6d</code><button class="chip" data-ca="0x42b0ab0ce013b14f4cd85b885c9519684883aa6d">Copy</button></div><p>Total supply is 1,000,000,000. Each trade on Pons costs 4%: a 3% creator fee, which goes to Vortyx, and a 1% Pons fee, of which Vortyx receives 70%. The creator wallet burned 11,701,141 $VRTX, 1.17% of supply, on 15 December 2026. We have not published any token lock or audit. Holding $VRTX gives no share of revenue and no ownership of Vortyx.</p>`],
  ['lp-road', 'Roadmap', `<ol class="steps"><li><b>Done: Core Defense</b>Playable on desktop and phone.</li><li><b>Done: $VRTX launch</b>15 December 2026 on Robinhood Chain.</li><li><b>Next: items on testnet</b>Players can try claiming badges and skins.</li><li><b>Before items reach mainnet</b>Claims verified by a game server, and an independent audit of the contract.</li><li><b>Later: more games</b>Announced when there is something to play.</li></ol><p>Plans can change. Nothing here is a guarantee.</p>`],
];
const MIG_FAQ = [
  ['Which network is $VRTX on?', 'Robinhood Chain.'],
  ['When did $VRTX launch?', '15 December 2026 at 13:00 UTC.'],
  ['Where is the contract address?', '<div class="cabox"><span class="mono">Contract address</span><code>0x42b0ab0ce013b14f4cd85b885c9519684883aa6d</code><button class="chip" data-ca="0x42b0ab0ce013b14f4cd85b885c9519684883aa6d">Copy</button></div> Compare the full address, not only the first and last characters. Never trust an address sent by DM, and never share your seed phrase.'],
  ['Do I need $VRTX to play?', 'No. Core Defense is free and works without a wallet.'],
  ['What can I do with $VRTX today?', 'Holding 100,000 $VRTX unlocks Aurora Wing, a ship skin in Core Defense. It only changes how your ship looks. The check only reads your balance: no transaction and no gas. There is no other use today.'],
  ['What about supply, allocation and locks?', 'Total supply is 1,000,000,000. Each trade on Pons costs 4%: a 3% creator fee, which goes to Vortyx, and a 1% Pons fee, of which Vortyx receives 70%. The creator wallet burned 11,701,141 $VRTX, 1.17% of supply, on 15 December 2026. Holders can be checked on the block explorer. We have not published any token lock, so do not assume tokens are locked.'],
  ['Is there an audit?', 'No. No Vortyx contract has been audited. We plan an independent audit of the items contract before it reaches mainnet.'],
];
const tbl = (head, rows) => `<div class="dtable-wrap"><table class="dtable"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${head[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const ul = a => `<ul class="dlist">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const note = (t, c = '') => `<div class="dnote ${c}">${t}</div>`;
function PAGES() {
  return {
  privacy: { k: 'Updated 15 December 2026', t: 'Privacy policy', lead: 'This page explains what this website and Core Defense do with your information.', s: [
    ['pv-collect', 'What we collect', `<p>The contact form sends us your name, email address, the option you select and your message. The newsletter form sends us your email address. Both are delivered through Formspree, and a copy is kept in your own browser.</p>`],
    ['pv-local', 'What stays in your browser', `<p>Core Defense saves your scores, achievements, chosen skin and sound setting in your browser. Clearing your browser data removes them.</p>`],
    ['pv-wallet', 'Wallets', `<p>A wallet is only used if you choose to connect one. To check the holder skin, the game sends your public address to a Robinhood Chain server to read your $VRTX balance. We do not store it. We never ask for your private key or seed phrase. Anyone who does is attempting fraud. Blockchain transactions are public and cannot be deleted.</p>`],
    ['pv-third', 'Other services', `<p>The site loads fonts from Google Fonts and a scrolling library from unpkg, and it is hosted by Vercel. Like any web service, they can see technical details such as your IP address.</p>`],
    ['pv-rights', 'Your choices', `<p>We do not sell your information. To ask for your message or email address to be deleted, use the Connect form.</p>`],
  ] },
  terms: { k: 'Updated 15 December 2026', t: 'Terms of use', lead: 'By using this website or Core Defense you agree to these terms.', s: [
    ['tm-use', 'Using the site', `<p>Do not attack or overload the site, impersonate Vortyx or share fake contract addresses.</p>`],
    ['tm-token', '$VRTX', `<p>Holding $VRTX gives no share of revenue, no ownership of Vortyx and no promise of profit. You are responsible for checking whether you can legally buy or hold tokens where you live.</p>${note('<b>Important:</b> nothing on this website is financial, investment, legal or tax advice. You may lose the entire value of any tokens you buy. Never spend money you cannot afford to lose.', 'warn')}`],
    ['tm-risk', 'Risks', ul(['<b>Market risk:</b> the price can fall to zero, and there may be no buyers when you want to sell.', '<b>Technology risk:</b> no Vortyx contract has been audited, and smart contracts can contain bugs.', '<b>Project risk:</b> plans can change or may never be finished.'])],
    ['tm-wallet', 'Your wallet', `<p>You are responsible for your wallet and seed phrase. We cannot recover lost keys or reverse transactions.</p>`],
    ['tm-liab', 'No warranty', `<p>The website and the game are provided as they are, without warranties of any kind, to the extent the law allows.</p>`],
  ] },
  };
}
function pageHTML(p) {
  return `<p class="lead">${p.lead}</p><ul class="toc">${p.s.map(([id, t]) => `<li><button data-lp="${id}">${t}</button></li>`).join('')}</ul>${p.s.map(([id, t, h]) => `<section class="dsec" id="${id}"><h4>${t}</h4>${h}</section>`).join('')}`;
}
function sheetHTML(type, o) {
  switch (type) {
    case 'lightpaper': return { k: 'Updated 15 December 2026', t: 'Project overview', h: `<ul class="toc">${LP.map(([id, t]) => `<li><button data-lp="${id}">${t}</button></li>`).join('')}</ul>${LP.map(([id, t, b]) => `<section id="${id}"><h4>${t}</h4>${b}</section>`).join('')}<p style="margin-top:30px"><button class="btn-light" data-open="migrate"><span class="scr-h">Token details</span><b>→</b></button></p>` };
    case 'migrate': {
      const faq = o.tab === 'faq';
      return { k: 'Live on Robinhood Chain', t: '$VRTX token', h: `<ul class="toc"><li><button class="${faq ? '' : 'on'} chip" data-mtab="calc">Overview</button></li><li><button class="${faq ? 'on' : ''} chip" data-mtab="faq">FAQ</button></li></ul>
      <div data-mpane="calc" ${faq ? 'hidden' : ''}>
        <div class="calc"><div class="row" style="justify-content:space-between;gap:18px">${[['Network', 'Robinhood Chain'], ['Ticker', '$VRTX'], ['Total supply', '1,000,000,000']].map(([k, v]) => `<div><span class="mono" style="color:var(--dim)">${k}</span><div class="out" style="font-size:clamp(20px,3vw,30px)">${v}</div></div>`).join('')}</div>
        <div class="cabox"><span class="mono">Contract address</span><code>0x42b0ab0ce013b14f4cd85b885c9519684883aa6d</code><button class="chip" data-ca="0x42b0ab0ce013b14f4cd85b885c9519684883aa6d">Copy</button></div></div><div class="btn-row"><a class="btn-light" href="https://ponsfamily.com/launchpad/0x42b0ab0ce013b14f4cd85b885c9519684883aa6d" target="_blank" rel="noopener"><span class="scr-h">View on Pons</span><b>→</b></a><a class="btn-light" href="https://robin.etherscan.io/address/0x42b0ab0ce013b14f4cd85b885c9519684883aa6d" target="_blank" rel="noopener"><span class="scr-h">Block Explorer</span><b>→</b></a></div>
        <h4>Before you buy anything</h4>
        <ol class="steps"><li><b>Play the game first</b>Core Defense is free and does not need the token.</li><li><b>Check the contract address</b>It must match the one posted by @vortyxhq on X and on this website.</li><li><b>Check the token onchain</b>Look at supply, holders and locks on the block explorer.</li><li><b>Know the risk</b>The price can fall to zero. No Vortyx contract has been audited.</li></ol>
        <button class="btn-light" data-start-mig><span class="scr-h">Get launch updates</span><b>→</b></button>
      </div>
      <div data-mpane="faq" ${faq ? '' : 'hidden'}><div class="acc">${MIG_FAQ.map(([q, a], i) => `<details ${i === 0 ? 'open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div>` };
    }
    case 'articles': return { k: `${POSTS.length} articles`, t: 'Publications', h: `<ul class="toc">${['All', ...new Set(POSTS.map(p => p.c))].map((c, i) => `<li><button class="chip ${i ? '' : 'on'}" data-cat="${c}">${c}</button></li>`).join('')}</ul><div id="artList">${POSTS.map((p, i) => `<button class="list-item" data-open="article" data-i="${i}" data-c="${p.c}"><span class="th">${art(p.a[0], p.a[1], p.a[2], '0 60 240 240')}</span><span><small class="mono">${p.c} · ${p.d}</small><b>${esc(p.t)}</b><small>${p.m} min read</small></span></button>`).join('')}</div>` };
    case 'article': {
      const i = clamp(o.i || 0, 0, POSTS.length - 1), p = POSTS[i], n = (i + 1) % POSTS.length;
      return { k: `${p.c} · ${p.d} · ${p.m} min read`, t: p.t, h: `<div class="art-hero">${art(p.a[0], p.a[1], p.a[2], '0 150 240 120')}</div>${p.b.map((x, j) => `<p class="${j ? '' : 'lead'}">${x}</p>`).join('')}<div class="btn-row"><button class="btn-light" data-open="article" data-i="${n}"><span class="scr-h">Next article</span><b>→</b></button><button class="btn-glass" data-open="articles"><span class="scr-h">All articles</span><b>☰</b></button></div>` };
    }
    case 'privacy': case 'terms': { const pg = PAGES()[type]; return { k: pg.k, t: pg.t, h: pageHTML(pg) }; }
    case 'newsletter': return { k: 'Project news', t: 'Newsletter', center: true, h: `<p>Leave your email to hear about new games and project news.</p><form class="inline-form" id="nlForm" novalidate><input id="nlMail" type="email" placeholder="you@example.com" autocomplete="email" aria-label="Email address" required><button class="btn-light" type="submit"><span class="scr-h">Subscribe</span><b>→</b></button></form><p class="mono" id="nlMsg" style="text-transform:none;min-height:1.4em"></p>` };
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
  const cp = t.closest('[data-copy]');
  if (cp) navigator.clipboard?.writeText(cp.nextElementSibling.textContent).then(() => { cp.textContent = 'Copied'; setTimeout(() => cp.textContent = 'Copy', 1500); }).catch(() => toast('Copy was blocked. Select the code and copy it manually.'));
});
sheetBody.addEventListener('submit', async e => {
  if (e.target.id !== 'nlForm') return;
  e.preventDefault();
  const m = $('#nlMail', sheetBody), msg = $('#nlMsg', sheetBody);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value.trim())) { msg.style.color = '#ff9d9d'; msg.textContent = 'Please enter a valid email address.'; return; }
  const sent = await sendForm('Newsletter', { email: m.value.trim() });
  const subs = store.get('vortyx-subs', []); if (!subs.includes(m.value.trim())) subs.push(m.value.trim()); store.set('vortyx-subs', subs);
  const xUrl = 'https://x.com/vortyxhq';
  e.target.outerHTML = `<div class="ok-card"><span class="ok-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg></span><b>You're on the list</b><p>${sent ? `Thanks! ${esc(m.value.trim())} is subscribed. We will only write when there is project news.` : `${esc(m.value.trim())} is saved for launch updates. Email delivery isn't switched on yet, so follow @vortyxhq on X for the latest news in the meantime.`}</p><a class="btn-light" href="${xUrl}" target="_blank" rel="noopener"><span class="scr-h">Follow on X</span><b>→</b></a></div>`;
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

/* ================= CONTRACT ADDRESS ================= */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ca]');
  if (!b) return;
  const fail = () => toast('Copy was blocked. Select the address and copy it manually.');
  if (!navigator.clipboard) return fail();
  navigator.clipboard.writeText(b.dataset.ca).then(() => { toast('Contract address copied.'); b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1500); }).catch(fail);
});

/* ================= CURSOR ================= */
const cur = $('#cursor'); let cx = -100, cy = -100, tx = -100, ty = -100;
document.addEventListener('mouseleave', () => cur.classList.remove('on'));
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { if (tx < -50) { cx = e.clientX; cy = e.clientY; } cur.classList.add('on'); } tx = e.clientX; ty = e.clientY; cur.classList.toggle('hot', !!e.target.closest('a,button,input,select,textarea,.card,summary')); });
(function moveCur() { cx = lerp(cx, tx, .2); cy = lerp(cy, ty, .2); cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(moveCur); })();

/* ================= VIDEO (canvas trailer) ================= */
const modal = $('#modal'), tcv = $('#trailer'), tctx = tcv.getContext('2d');
const vPlay = $('#vPlay'), vFill = $('#vFill'), vTime = $('#vTime'), vBar = $('#vBar'), sceneNo = $('#sceneNo'), sceneTitle = $('#sceneTitle');
const SCENES = ['Every world starts with a spark', 'Built on infinite ground', 'Three blades, one vortex', 'New skies every level', 'Ten bosses waiting', 'Vortyx. Play has no edges'];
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
