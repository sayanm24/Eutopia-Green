import { unpack, makeRenderer, commons, seg, clamp } from './world.js';
import { makeStory } from './story.js';
import { makeCrate } from './crate.js';
import { page } from './page.js';
import { form } from './form.js';

const E = window.EG, doc = document.documentElement, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const Q = new URLSearchParams(location.search), touch = matchMedia('(hover: none)').matches, small = Math.min(screen.width, screen.height) < 820;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
if (!(window.CSS && CSS.supports('height', '100svh'))) { let w = 0; const f = () => { if (innerWidth !== w) { w = innerWidth; doc.style.setProperty('--svh', innerHeight + 'px'); } }; f(); addEventListener('resize', f); }

// ---- one logo file everywhere
const isDefault = E.logo === 'assets/logo.svg';
if (!isDefault) { $$('[data-logo]').forEach((i) => { i.src = E.logo; }); $('#loaderLogo').src = E.logo; $('#loaderLogo').className = 'own'; $('#favicon').href = E.logo; }

// ---- real loading progress
const pct = $('#pct'); let done = 0; const W = { font: 10, data: 35, unpack: 15, compile: 30, frame: 10 }, got = {};
const step = (k) => { if (got[k]) return; got[k] = 1; done += W[k]; pct.textContent = done + '%'; };
let shown = false; const reveal = () => { if (shown) return; shown = true; doc.classList.remove('loading'); };
// index.html opens the page after 14 s in any case; the 3D joins when it is ready

const jobs = page(E, { touch });
const story = $('#story'), stage = $('.stage'), cv = $('#world'), ui = $('.ui'), panels = $$('.panel'), stepsEl = $('.steps'), tip = $('#tip'), parts = $$('.part');
let S = null, R = null, crate = null, crateBox = $('#crate'), things = null; var host = 'story';

function goStatic() {
  if (doc.classList.contains('static')) return; const mid = story.getBoundingClientRect(); const inside = mid.bottom > 0 && mid.top < -10, t = inside ? tOf() : 0;
  doc.classList.add('static'); panels.forEach((p, i) => { p.style.cssText = ''; if (!$('.still', p)) { const im = new Image(); im.className = 'still'; im.loading = i ? 'lazy' : 'eager'; im.alt = ''; im.width = 1280; im.height = 720; im.src = 'assets/stills/b' + i + '.webp'; p.appendChild(im); } });
  if (!$('.stillCrate')) { const im = new Image(); im.className = 'stillCrate'; im.alt = ''; im.loading = 'lazy'; im.src = 'assets/stills/crate.webp'; crateBox.appendChild(im); }
  if (cv.parentNode === crateBox) stage.insertBefore(cv, ui); S = null; if (inside) panels[Math.min(8, Math.floor(t))].scrollIntoView();
  reveal();
}
things = form(E, { add: (k) => crate && crate.add(k), remove: (k) => crate && crate.remove(k), clear: () => crate && crate.clear(), count: (k) => (crate ? crate.count(k) : 0) });

// on a phone the crate stays in view while you add things to it
const narrow = matchMedia('(max-width: 820px)'), seat = () => { const home = $('.pickup .two'), th = $('#things'); if (narrow.matches) th.insertBefore(crateBox, $('.grid', th)); else home.insertBefore(crateBox, home.firstChild); if (host === 'crate' && R) size(); }; seat(); if (narrow.addEventListener) narrow.addEventListener('change', seat); else narrow.addListener(seat);

window.EG_FORM = things;

// ---- scroll position to story time. Longer steps get more scroll.
const LEN = [.9, 1, 1, 1, 1.25, 1.45, 1.75, 1.6, .85], SUM = LEN.reduce((a, b) => a + b);
let top0 = 0, span = 1; const measure = () => { const r = story.getBoundingClientRect(); top0 = r.top + pageYOffset; span = Math.max(1, story.offsetHeight - stage.offsetHeight); };
const tOf = () => { let x = clamp((pageYOffset - top0) / span) * SUM, i = 0; while (i < LEN.length - 1 && x > LEN[i]) x -= LEN[i++]; return i + Math.min(1, x / LEN[i]) * (i === 8 ? .75 : 1); };
const yOf = (t) => { const i = Math.floor(t); let x = 0; for (let k = 0; k < i; k++) x += LEN[k]; return top0 + (x + (t - i) * LEN[i]) / SUM * span; };
const go = (i, smooth) => { if (doc.classList.contains('static')) { panels[i].scrollIntoView(); return; } window.scrollTo({ top: yOf(i ? i + .34 : 0), behavior: smooth === false ? 'auto' : 'smooth' }); };
$$('.steps button').forEach((b) => b.addEventListener('click', () => go(+b.dataset.go)));
document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href="#how"],a[href="#main"]'); if (!a || doc.classList.contains('static')) return; e.preventDefault(); a.hash === '#how' ? go(4) : window.scrollTo({ top: 0, behavior: 'smooth' }); });

// ---- words follow the story
let beat = -1; const veil = () => { const p = panels[Math.max(0, beat)]; stage.style.setProperty('--veil', p.offsetTop + p.offsetHeight + 'px'); stage.style.setProperty('--veilw', p.offsetLeft + p.offsetWidth + 130 + 'px'); };
let tShown = -1;
function words(t) {
  if (Math.abs(t - tShown) < .0005) return; tShown = t;
  panels.forEach((p, i) => { const last = i === 8, o = Math.min(i ? seg(t, i - .16, i + .02) : 1, last ? 1 : 1 - seg(t, i + (i > 4 ? .73 : .62), i + (i > 4 ? .84 : .78))); p.style.opacity = o; if (!i) p.style.visibility = o > .01 ? 'visible' : 'hidden'; p.style.transform = i && t < i + .02 ? 'translateY(' + ((1 - o) * 26).toFixed(1) + 'px)' : 'none'; });
  const on = t > 3.85; stepsEl.classList.toggle('on', on); stage.classList.toggle('nav', on); const now = clamp(Math.floor(t + .16), 0, 8); if (now !== beat) { beat = now; veil(); } $$('li', stepsEl).forEach((li, k) => { const v = Math.floor(t + .16) - 4; li.classList.toggle('done', k <= v); li.classList.toggle('at', k === v); });
}
let raf = 0, stopLoop = false, last = 0, tt = 0, vis = { story: true, crate: false };
let q = 0, dprMax = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2), scales = [1, .82, .66, .52], ft = 0, fn = 0, lock = Q.has('hold'), shadowsOff = false;
const curHost = () => (host === 'crate' ? crateBox : stage);
function size() {
  if (!R) return; const h = curHost(), w = h.clientWidth, hh = h.clientHeight; if (!w || !hh) return; R.setPixelRatio(dprMax * scales[q]); R.setSize(w, hh, false);
  if (host === 'crate') { crate.setRect(narrow.matches ? [0, .01, .84, .99] : [0, 0, 1, 1]); crate.resize(w, hh); return; } S.resize(w, hh); rects();
}
function rects() { veil(); // the free part of the screen, next to or under the words, belongs to the scene
  const sw = stage.clientWidth, sh = stage.clientHeight, u = ui.clientHeight, col = getComputedStyle(panels[1]).display === 'flex', head = $('header').offsetHeight, foot = stepsEl.offsetHeight + 22;
  panels.forEach((p, i) => { const b = p.offsetTop + p.offsetHeight; S.shotRect(i, col ? [Math.min(.6, (p.offsetLeft + p.offsetWidth + 6) / sw), (head + 4) / sh, .985, (i > 3 ? u - foot : u - 14) / sh] : [.02, (b + 8) / sh, .98, Math.max((b + 150) / sh, (i > 3 ? u - foot : u - 8) / sh)]); });
}
function tune(dt) { // late frames: draw fewer pixels, then freeze soft extras. Never the other way, so it does not flicker.
  if (lock || dt > .4) return; ft += dt; fn++; if (fn < 45) return; const a = ft / fn; ft = fn = 0;
  if (a > .0245 && q < scales.length - 1) { q++; size(); } else if (a > .034 && !shadowsOff) { shadowsOff = true; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; }
}
const pv = { x: 0, y: 0, in: false, cx: 0, cy: 0, until: 0 };
function hints(t) {
  const i = S.hot >= 0 && t > 4.36 && t < 4.95 ? S.hot : -1; if (i < 0) { tip.hidden = true; } else { const n = S.info(i); if (tip.firstChild.textContent !== n[0]) { tip.firstChild.textContent = n[0]; tip.lastChild.textContent = n[1]; } tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight, x = clamp(pv.cx + (touch ? -w / 2 : 18), 8, stage.clientWidth - w - 8), y = clamp(pv.cy - h - (touch ? 34 : 14), 8, ui.clientHeight - h - 8); tip.style.transform = `translate(${x}px,${y}px)`; }
  if (S.hot >= 0 !== (cv.style.cursor === 'pointer')) cv.style.cursor = S.hot >= 0 ? 'pointer' : '';
  const o = seg(t, 6.2, 6.3) * (1 - seg(t, 6.52, 6.6)); let low = -99; parts.forEach((p) => { p.hidden = o <= .01; if (p.hidden) return; const m = S.lapPart[p.dataset.part], v = m.getWorldPosition(m.userData.w || (m.userData.w = m.position.clone())); if (p.dataset.part === 'lid') { m.updateWorldMatrix(true, false); v.set(1.72, .05, 1.2).applyMatrix4(m.matrixWorld); } else { v.x += p.dataset.part === 'newb' ? 2.15 : 1.5; } const s = S.project(v), y = Math.max(low, s[1] - p.offsetHeight / 2); low = y + p.offsetHeight + 3; p.style.opacity = o; p.style.transform = `translate(${Math.min(s[0] + 6, stage.clientWidth - p.offsetWidth - 22).toFixed(1)}px,${y.toFixed(1)}px)`; });
}
function frame(now) {
  raf = 0; if (!S || stopLoop) return; const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)), real = (now - last) / 1000; last = now;
  const target = Q.has('t') ? +Q.get('t') : tOf(); tt += (target - tt) * (1 - Math.exp(-dt * 7.5)); if (Math.abs(target - tt) < .0004) tt = target; if (Math.abs(target - tt) > 3) tt = target - Math.sign(target - tt) * 3;
  if (vis.story) { if (host !== 'story') move('story'); if (pv.until && now > pv.until) { pv.in = false; pv.until = 0; } S.pointer(pv.x, pv.y, pv.in); S.update(tt, dt); words(tt); hints(tt); R.render(S.scene, S.cam); tune(real); if (got.compile && !got.frame) ready(); }
  else if (vis.crate && crate) { if (host !== 'crate') move('crate'); crate.update(dt); R.render(crate.scene, crate.cam); tune(real); }
  if (vis.story || vis.crate) raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf && S && !document.hidden && (vis.story || vis.crate)) { last = performance.now(); raf = requestAnimationFrame(frame); } };
function move(to) { host = to; if (to === 'crate') { crateBox.appendChild(cv); if (shadowsOff) { R.shadowMap.autoUpdate = true; } } else { stage.insertBefore(cv, ui); if (shadowsOff) R.shadowMap.needsUpdate = true; } size(); }
function ready() { step('frame'); requestAnimationFrame(() => { cv.classList.add('on'); reveal(); if (tt < .3) S.replay(); else S.skipIntro(); }); }

const load = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
// the big file, with real progress. Opened straight from disk there is no fetch, so a plain script tag does it.
async function models() {
  if (/^http/.test(location.protocol) && window.fetch && window.ReadableStream) try {
    const r = await fetch('js/models.js'); if (!r.ok || !r.body) throw 0; const rd = r.body.getReader(), dec = new TextDecoder(), all = window.EG_SHARDS.bytes; let s = '', n = 0;
    for (;;) { const x = await rd.read(); if (x.done) break; n += x.value.length; s += dec.decode(x.value, { stream: true }); pct.textContent = Math.round(done + W.data * Math.min(1, n / all)) + '%'; }
    const g = (k) => { const m = s.match(new RegExp(k + '="([^"]+)"')); if (!m) throw 0; return m[1]; }; window.EG_DATA = g('EG_DATA'); window.EG_ATLAS = g('EG_ATLAS'); return;
  } catch (e) { /* fall through to the script tag */ }
  await load('js/models.js');
}
const image = (src) => new Promise((ok) => { const i = new Image(); if (!/^data:/.test(src)) i.crossOrigin = 'anonymous'; /* a picture from another origin would lock the texture, so rather skip it */ i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const rest = () => new Promise((r) => setTimeout(r, 0));
async function start() {
  const fonts = document.fonts && document.fonts.load ? Promise.race([Promise.all([...['40px Shrikhand', '500 40px "Baloo 2"'].flatMap((x) => [document.fonts.load(x, 'Eutopia'), document.fonts.load(x, '₹')])]), new Promise((r) => setTimeout(r, 4000))]).catch(() => 0) : Promise.resolve();
  fonts.then(() => { step('font'); jobs.fonts(); if (S) size(); });
  let gl = false; try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); gl = !!g; const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { gl = false; }
  if (!gl || calm.matches || Q.has('static')) { goStatic(); return; }
  await models(); step('data'); await fonts; await rest();
  const data = unpack(window.EG_DATA), atlas = await image(window.EG_ATLAS); window.EG_DATA = window.EG_ATLAS = null; step('unpack'); await rest();
  const low = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2); if (low && !lock) q = 1;
  R = makeRenderer(cv, dprMax >= 2 && small ? 0 : 1); const C = commons(R, atlas), sh = low ? 1024 : 2048;
  S = makeStory(data, C, E, sh); crate = makeCrate(data, C, sh);
  const li = await image(isDefault ? window.EG_LOGO : E.logo); if (li) S.setLogo(li);
  measure(); tt = Q.has('t') ? +Q.get('t') : tOf(); size(); words(tt); S.skipIntro(); S.update(tt, .016); await rest();
  const comp = R.compileAsync ? Promise.race([Promise.all([R.compileAsync(S.scene, S.cam), R.compileAsync(crate.scene, crate.cam)]), new Promise((r) => setTimeout(r, 9000))]) : Promise.resolve(); await comp.catch(() => 0); step('compile');
  things.sync();
  if (Q.has('hold')) window.__eg = { fall(s) { stopLoop = true; S.replay(); for (let i = 0; i < s * 60; i++) S.update(0, 1 / 60); R.render(S.scene, S.cam); R.getContext().finish(); }, still(t, px, py) { stopLoop = true; tt = t; const r = yOf(Math.min(t, 8.99)); window.scrollTo(0, r); S.skipIntro(); if (px !== undefined) { S.pointer(px, py, true); pv.cx = (px + 1) / 2 * stage.clientWidth; pv.cy = (1 - py) / 2 * stage.clientHeight; } for (let i = 0; i < 25; i++) S.update(t, .04); words(t); hints(t); R.render(S.scene, S.cam); const g = R.getContext(); g.finish(); return R.info.render; }, crateStill(n) { stopLoop = true; if (host !== 'crate') move('crate'); for (let i = 0; i < n; i++) crate.update(.033); R.render(crate.scene, crate.cam); R.getContext().finish(); }, S, R, crate, yOf, tOf, state: () => ({ q, tt, host, shadowsOff }) };
  wake(); if (!vis.story) { step('frame'); S.skipIntro(); cv.classList.add('on'); reveal(); }
}
cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); goStatic(); });
if ('IntersectionObserver' in window) new IntersectionObserver((es) => { es.forEach((e) => { vis[e.target === story ? 'story' : 'crate'] = e.isIntersecting; }); wake(); }, { rootMargin: '80px 0px' }).observe(story), new IntersectionObserver((es) => { es.forEach((e) => { vis.crate = e.isIntersecting; }); wake(); }, { rootMargin: '80px 0px' }).observe(crateBox);
let rw = 0; const onSize = () => { clearTimeout(rw); rw = setTimeout(() => { measure(); if (S) { size(); tShown = -1; wake(); } }, 60); };
addEventListener('resize', onSize); addEventListener('orientationchange', onSize); addEventListener('load', measure); if (window.ResizeObserver) new ResizeObserver(onSize).observe(stage);
document.addEventListener('visibilitychange', wake); addEventListener('pageshow', () => { measure(); wake(); }); addEventListener('scroll', wake, { passive: true });
const at = (e) => { const r = cv.getBoundingClientRect(); pv.cx = e.clientX - r.left; pv.cy = e.clientY - r.top; pv.x = pv.cx / r.width * 2 - 1; pv.y = 1 - pv.cy / r.height * 2; pv.in = true; if (host === 'crate' && crate) crate.pointer(pv.x); };
stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { at(e); pv.until = 0; } }); stage.addEventListener('pointerleave', () => { pv.in = false; });
stage.addEventListener('click', (e) => { if (!S || (e.target.closest && e.target.closest('a,button'))) return; at(e); if (!e.pointerType || e.pointerType !== 'mouse') pv.until = performance.now() + 2600; S.pointer(pv.x, pv.y, true); S.poke(); });
crateBox.addEventListener('pointermove', at); $('#shake').addEventListener('click', () => crate && crate.shake());
if (calm.addEventListener) calm.addEventListener('change', () => { if (calm.matches) goStatic(); });
start().catch((e) => { console.error(e); goStatic(); });
