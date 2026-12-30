// Everything on the page that is not the 3D story: header colour, e-waste screens, slider card, deal bars, contact links.
import { putLogo } from './world.js';
export function page(E, env) {
  const $ = (s) => document.querySelector(s), rs = (n) => (n < 0 ? '−' : '') + '₹' + Math.abs(Math.round(n)).toLocaleString('en-IN');
  // header sits on green over the story and the office photo, on putty elsewhere
  const head = document.querySelector('header'), story = $('#story'); let solid = null; const tint = () => { const s = story.getBoundingClientRect().bottom < head.offsetHeight + 4; if (s !== solid) { solid = s; head.classList.toggle('solid', s); } };
  addEventListener('scroll', tint, { passive: true }); addEventListener('resize', tint); tint(); if (document.documentElement.classList.contains('static')) tint();
  // e-waste
  const w = E.ewaste, wrap = $('#screens');
  $('#wasteH').textContent = `${w.notProcessedPercent}% of India’s e-waste was not processed`;
  $('#wasteP').textContent = `In ${w.year}, India produced about ${w.totalLakhTonnes} lakh tonnes of old electronics. Each screen here is 1 lakh tonnes. The ${w.notProcessedLakhTonnes} dark ones were not processed.`;
  $('#wasteS').textContent = 'Source: ' + w.source + ', ' + w.year + '.';
  wrap.setAttribute('aria-label', `${w.totalLakhTonnes} old monitors. ${w.totalLakhTonnes - w.notProcessedLakhTonnes} are switched on and ${w.notProcessedLakhTonnes} are dark.`);
  const n = Math.round(w.totalLakhTonnes), off = Math.round(w.notProcessedLakhTonnes); wrap.innerHTML = Array.from({ length: n }, () => '<span><img src="assets/crt-off.webp" alt="" width="360" height="360" loading="lazy"><img src="assets/crt-on.webp" alt="" width="360" height="360" loading="lazy"></span>').join('');
  const cells = Array.from(wrap.children), lit = n - off, on = (i, v) => cells[i].classList.toggle('lit', v), all = () => { for (let i = 0; i < lit; i++) on(i, true); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) all();
  else { const io = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; io.disconnect(); for (let i = 0; i < lit; i++) setTimeout(() => on(i, true), 250 + i * 130); for (let i = lit; i < n; i++) [0, 90, 170].forEach((d, k) => setTimeout(() => on(i, k === 1 ? false : k === 0), 250 + lit * 130 + (i - lit) * 160 + d)); for (let i = lit; i < n; i++) setTimeout(() => on(i, false), 250 + lit * 130 + (i - lit) * 160 + 260); }, { threshold: .35 }); io.observe(wrap); }
  // slider and the card that fills up
  const ex = E.example, sj = $('#sJunk'), sm = $('#sMon'), cv = $('#mosaic'), g = cv.getContext('2d'), sh = window.EG_SHARDS || { w: 5.4, h: 3.4, pal: [], shards: [] };
  sj.value = ex.monthlyJunk; sm.value = ex.months;
  const J = [0, 1, 2, 3, 5, 6, 7, 4, 9, 0], band = (q) => q[2] > .72 && q[1] < 1.3, tone = (q, i) => (band(q) ? 10 : q[0] === 10 ? J[(i * 7) % 10] : q[0]);
  const order = sh.shards.map((q, i) => [band(q) ? -99 : q[1] * .8 + q[2] * .5 + ((i * .618) % 1) * 1.2, i]).sort((a, b) => a[0] - b[0]).map((a) => a[1]), born = new Float32Array(order.length); const base = sh.shards.filter(band).length; let want = 0, have = 0, raf = 0, logo = null;
  const img = new Image(); img.onload = () => { logo = img; paint(); }; img.src = E.logo;
  $('#homesNote').textContent = `We start from ${rs(ex.monthlyJunk)} a month for one home. That is our own estimate, not a promised rate. There will also be a limit on the credit you can use on one device.`;
  function paint() {
    const d = Math.min(2, devicePixelRatio || 1), cw = Math.round(cv.clientWidth * d); if (!cw) return; const ch = Math.round(cw * sh.h / sh.w); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    const k = cw / sh.w; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); const r = .3 * k; g.fillStyle = '#d3d2c6'; g.beginPath(); g.moveTo(r, 0); g.arcTo(cw, 0, cw, ch, r); g.arcTo(cw, ch, 0, ch, r); g.arcTo(0, ch, 0, 0, r); g.arcTo(0, 0, cw, 0, r); g.fill();
    order.forEach((id, n2) => { const b = born[n2]; if (b <= 0) return; const q = sh.shards[id], e = b * b * (3 - 2 * b); g.save(); g.translate((q[1] + sh.w / 2) * k + (1 - e) * k * .5, (sh.h / 2 - q[2]) * k - (1 - e) * k * .9); g.rotate((1 - e) * ((id % 7) - 3) * .5); g.globalAlpha = Math.min(1, b * 3); g.fillStyle = sh.pal[tone(q, id)]; g.beginPath(); for (let j = 3; j < q.length; j += 2) g.lineTo(q[j] * k, -q[j + 1] * k); g.closePath(); g.fill(); if (band(q)) { g.strokeStyle = g.fillStyle; g.lineWidth = .045 * k; g.stroke(); } g.restore(); });
    if (logo) putLogo(g, logo, .26 * k, .24 * k, .56 * k); g.fillStyle = '#fff'; g.font = `${.31 * k}px Shrikhand,sans-serif`; g.textBaseline = 'middle'; g.fillText('EUTOPIA Card', .96 * k, .54 * k);
  }
  function tick() { raf = 0; let mv = false; have += (want - have) * .16; if (Math.abs(want - have) < .4) have = want; for (let i = 0; i < order.length; i++) { const t = i < have ? 1 : 0; if (born[i] !== t) { born[i] = t ? Math.min(1, born[i] + .085) : Math.max(0, born[i] - .12); mv = true; } } paint(); if (mv || have !== want) raf = requestAnimationFrame(tick); }
  function calc(jump) {
    const m = +sj.value, t = +sm.value, c = m * t, p = c / ex.devicePrice; $('#oJunk').textContent = rs(m); $('#oMon').textContent = t + (t === 1 ? ' month' : ' months');
    [sj, sm].forEach((s) => s.style.setProperty('--f', ((s.value - s.min) / (s.max - s.min) * 100).toFixed(2) + '%'));
    $('#sumC').textContent = rs(c); $('#sumT').textContent = p >= 1 ? `in credit, as much as a repaired device at ${rs(ex.devicePrice)}` : `in credit. That is ${Math.max(1, Math.round(p * 100))}% of a repaired device at ${rs(ex.devicePrice)}`;
    want = base + Math.max(1, Math.round((order.length - base) * Math.min(1, p))); if (jump) { have = want; for (let i = 0; i < born.length; i++) born[i] = i < want ? 1 : 0; paint(); } else if (!raf) raf = requestAnimationFrame(tick);
  }
  sj.addEventListener('input', () => calc()); sm.addEventListener('input', () => calc()); calc(true); if (window.ResizeObserver) new ResizeObserver(paint).observe(cv); else addEventListener('resize', paint);
  // example deal, one bar per line
  const D = [['Margin on the 10 replacements', 10000, '#0e6b4f', 0], ['Reselling 6 of the old laptops', 54000, '#0e6b4f', 10000], ['Repair and wiping', -15000, '#a3271a', 49000], ['Left for us', 49000, '#d99a06', 0]], M = 64000;
  $('#deal').innerHTML = D.map(([t, v, c, o]) => `<li><span>${t}</span><b>${rs(v)}</b><i style="--l:${o / M * 100}%;--w:${Math.abs(v) / M * 100}%;--c:${c}"></i></li>`).join('');
  // contact
  const c = E.contact, a = []; if (c.whatsapp) a.push(`<a href="https://wa.me/${c.whatsapp.replace(/\D/g, '')}">WhatsApp</a>`); if (c.email) a.push(`<a href="mailto:${encodeURI(c.email)}">${c.email.replace(/[<>&]/g, '')}</a>`); $('#reach').innerHTML = a.join(' or ');
  return { fonts() { paint(); } };
}
