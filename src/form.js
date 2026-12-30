// Pickup line: the form, the ticket and the board. With Firebase in config.js a crate gets a real number, with only WhatsApp it opens a chat,
// and with neither the ticket stays in this browser and says so.
import { api, strip } from './line.js';
const THINGS = [['laptop', 'Laptops'], ['desktop', 'Desktops, screens'], ['phone', 'Phones'], ['other', 'Radios, cables'], ['paper', 'Papers, books'], ['carton', 'Cardboard'], ['plastic', 'Plastic'], ['metal', 'Metal']];
export function form(E, crate) {
  const $ = (s, r) => (r || document).querySelector(s), f = $('#form'), grid = $('#things .grid'), n = {}, fb = E.firebase, live = !!(fb.projectId && fb.apiKey), wa = (E.contact.whatsapp || '').replace(/\D/g, ''), res = $('#result'), Q = live ? api(fb) : null, tk = $('#ticket'), board = $('#board'), play = $('#play'), row = strip($('#strip'));
  grid.innerHTML = THINGS.map(([k, t]) => `<div class="thing" data-k="${k}"><img src="assets/things/${k}.webp" alt="" width="200" height="200" loading="lazy"><b id="t-${k}">${t}</b><div class="stepper" role="group" aria-labelledby="t-${k}"><button type="button" data-d="-1" aria-label="One less" disabled></button><output aria-live="polite">0</output><button type="button" data-d="1" aria-label="One more"></button></div></div>`).join('');
  THINGS.forEach(([k]) => { n[k] = 0; });
  const show = (k) => { const el = $(`[data-k="${k}"]`, grid); $('output', el).textContent = n[k]; el.classList.toggle('has', n[k] > 0); $('[data-d="-1"]', el).disabled = n[k] === 0; $('[data-d="1"]', el).disabled = n[k] >= 99; };
  grid.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = b.closest('.thing').dataset.k, d = +b.dataset.d; if (n[k] + d < 0 || n[k] + d > 99) return; n[k] += d; if (d > 0) crate.add(k); else if (crate.count(k) > n[k]) crate.remove(k); show(k); if (total()) err('Things', ''); });
  const total = () => Object.keys(n).reduce((s, k) => s + n[k], 0);
  const err = (id, m) => { $('#e' + id).textContent = m; const i = $('#f' + id); if (i) { if (m) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); } return m ? 1 : 0; };
  const digits = (s) => s.replace(/[०-९]/g, (c) => c.charCodeAt(0) - 0x966).replace(/[০-৯]/g, (c) => c.charCodeAt(0) - 0x9e6).replace(/\D/g, '');
  const phone = () => { let d = digits(f.phone.value); if (d.length === 12 && d.slice(0, 2) === '91') d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; };
  const rules = { Name: () => (f.elements.name.value.trim().length < 2 ? 'Write your name so we know who to ask for.' : ''), Phone: () => (/^[6-9]\d{9}$/.test(phone()) ? '' : 'Write a 10-digit Indian mobile number.'), Area: () => (f.area.value.trim().length < 2 ? 'Write your area, for example Baguiati.' : ''), Pin: () => (/^[1-9]\d{5}$/.test(digits(f.pin.value)) ? '' : 'A PIN code has 6 digits.') };
  Object.keys(rules).forEach((k) => { const i = $('#f' + k); i.addEventListener('blur', () => { if (i.value) err(k, rules[k]()); }); i.addEventListener('input', () => { if (i.hasAttribute('aria-invalid') && !rules[k]()) err(k, ''); }); });
  const btn = $('#send'), label = live ? 'Take my number' : wa ? 'Continue on WhatsApp' : 'Make my ticket'; btn.textContent = label;
  $('#formNote').textContent = live || wa ? 'We use these details only to arrange your pickup.' : 'The line is not open yet. Your ticket stays in this browser, and nothing is sent to us.';
  const data = () => ({ place: f.who.value, things: THINGS.filter(([k]) => n[k]).map(([k, t]) => `${t}: ${n[k]}`).join('; '), name: f.elements.name.value.trim(), phone: '+91' + phone(), area: f.area.value.trim(), pin: digits(f.pin.value), note: f.note.value.trim() });
  const text = (d) => `Pickup line, Eutopia Green\nPlace: ${d.place === 'office' ? 'Office' : 'Home'}\n${d.things.split('; ').join('\n')}\nName: ${d.name}\nMobile: ${d.phone}\nArea: ${d.area}, ${d.pin}${d.note ? '\nNote: ' + d.note : ''}`;
  const say = (html) => { res.innerHTML = html; res.hidden = false; res.focus({ preventScroll: true }); const r = res.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 80) res.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const copyBtn = (t, box) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'plain copy'; b.textContent = 'Copy the details'; b.onclick = () => { const ok = () => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy the details'; }, 2200); }, old = () => { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px'; document.body.appendChild(a); a.focus(); a.select(); a.setSelectionRange(0, t.length); let y = false; try { y = document.execCommand('copy'); } catch (e) { y = false; } a.remove(); b.focus({ preventScroll: true }); if (y) ok(); else { b.hidden = true; const p = document.createElement('pre'); p.textContent = t; box.parentNode.insertBefore(p, box); } }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, old); else old(); }; box.appendChild(b); };
  // ---- ticket. { d: details, raw: form state, n: number or none, at: day }. A numbered ticket keeps no phone number.
  const KEY = 'eg-ticket'; let T = null, kept = false, now = null, lost = false, demo = 0;
  const save = () => { try { if (T) localStorage.setItem(KEY, JSON.stringify(T)); else localStorage.removeItem(KEY); kept = !!T; } catch (e) { kept = false; } };
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), some = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
  const plain = (t, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'plain'; b.textContent = t; b.onclick = () => fn(b); $('.do', tk).appendChild(b); return b; };
  const where = () => { if (!now) return lost ? 'We can’t reach the line right now. Your number is safe, so check again in a while.' : 'Looking up your place.'; const k = T.n - now.served - 1; return k > 0 ? `${some(k, 'crate')} ahead of you. We call the number you gave when it is your turn.` : k === 0 ? 'You are next. Keep your phone near you.' : 'Your number has come up. If we haven’t called you, wait for us or write to us.'; };
  function ticket(focus) {
    f.hidden = !!T; tk.hidden = !T; paint(true); if (!T) { tk.innerHTML = ''; return; } const d = T.d, open = live && !T.n;
    tk.innerHTML = `<h3>${T.n ? 'Your number' : 'Your ticket'}</h3><p class="no${T.n ? '' : ' none'}">${T.n || 'No number yet'}</p><p class="say" role="status"></p><hr class="cut"><dl><dt>In the crate</dt><dd>${esc(d.things)}</dd><dt>Pickup from</dt><dd>${d.place === 'office' ? 'Office' : 'Home'}, ${esc(d.area)}, ${esc(d.pin)}</dd><dt>Name</dt><dd>${esc(d.name)}</dd><dt>Made on</dt><dd>${esc(T.at)}</dd></dl><div class="do"></div>`;
    const say2 = $('.say', tk), box = $('.do', tk); say2.textContent = T.n ? where() : open ? 'The line is open now. Take your number to join it.' : wa ? 'Not sent yet. Press send in WhatsApp, and we reply with your number.' : `Not sent. The line is not open yet, so only you can see this ticket. ${kept ? 'It is kept in this browser.' : 'It goes away when you close this page.'}`;
    if (open) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = 'Take my number'; b.onclick = () => join(b, d); box.appendChild(b); }
    else if (!T.n && wa) { const a = document.createElement('a'); a.className = 'btn small'; a.href = waUrl(d); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open WhatsApp'; box.appendChild(a); }
    if (!T.n) { copyBtn(text(d), box); plain('Change it', () => { const r = T.raw; T = null; save(); out.restore(r); ticket(); $('#things [data-d="1"]').focus({ preventScroll: true }); f.scrollIntoView({ block: 'start' }); }); }
    let sure = false; plain('Remove ticket', (b) => { if (!sure) { sure = true; b.textContent = T.n ? 'Remove it from this phone?' : 'Yes, remove it'; if (T.n) say2.textContent = 'This only takes the ticket off this page. Your place in the line stays.'; return; } T = null; save(); wipe(); ticket(); btn.focus({ preventScroll: true }); });
    const cut = $('.cut', tk); tk.style.setProperty('--cut', cut.offsetTop + 1 + 'px'); if (focus) { tk.focus({ preventScroll: true }); $('#pickup').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  }
  addEventListener('resize', () => { const c = $('.cut', tk); if (c) tk.style.setProperty('--cut', c.offsetTop + 1 + 'px'); });
  const waUrl = (d) => `https://wa.me/${wa}?text=${encodeURIComponent(text(d))}`, wipe = () => { f.reset(); Object.keys(n).forEach((k) => { n[k] = 0; show(k); }); crate.clear(); };
  // ---- board and strip
  const nums = (a) => a.map(([t, v]) => `<p class="num">${t}<b>${v}</b></p>`).join('');
  function paint(still) {
    if (demo) return; const ok = live && now; play.hidden = ok && now.last - now.served > 0; let h;
    if (ok) h = nums([['Collecting now', now.served + 1 > now.last ? 'None' : now.served + 1], ['In the line', now.last - now.served]].concat(T && T.n && T.n > now.served ? [['Ahead of you', T.n - now.served - 1]] : []));
    else h = `<p>${live ? (lost ? 'We can’t reach the line right now. Try again in a while.' : 'Looking up the line.') : wa ? 'We give out numbers on WhatsApp for now. Fill your crate and send it to us there.' : 'The line is not open yet. Fill your crate and keep the ticket. Numbers start with our first pickups.'}</p>`;
    if (board.dataset.h !== h) { board.innerHTML = h; board.dataset.h = h; }
    row.draw({ open: ok, served: ok ? now.served : 0, last: ok ? now.last : 0, mine: ok ? (T && T.n > now.served ? T.n : 0) : T ? 1 : 0 }, !still);
    if (T && T.n && !tk.hidden) { const s = $('.say', tk), w = where(); if (s && s.textContent !== w && !/only takes/.test(s.textContent)) s.textContent = w; }
  }
  async function look() { if (!live || document.hidden) return; try { now = await Q.get(); lost = false; } catch (e) { lost = !now; } paint(); }
  play.onclick = () => { // a marked example, so people can see the idea before the line is real
    if (demo) return; let k = 11; const me = 15; play.disabled = true; row.clear(); const st = () => { const a = me - k - 1; board.innerHTML = `<p class="eg">Example only. These numbers are not real.</p>` + nums([['Collecting now', Math.min(k + 1, me)], ['Ahead of you', Math.max(0, a)]]); board.dataset.h = ''; row.draw({ open: true, served: k, last: 17, mine: k < me ? me : 0 }, k > 11); };
    st(); const go = () => { k++; if (k > me) { demo = 0; play.disabled = false; row.clear(); paint(true); return; } st(); demo = setTimeout(go, k === me ? 2400 : 1500); }; demo = setTimeout(go, 1300);
  };
  let busy = false;
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (busy) return; res.hidden = true;
    let bad = err('Things', total() ? '' : 'Add at least one thing for us to pick up.'); let first = bad ? $('.stepper [data-d="1"]', grid) : null;
    Object.keys(rules).forEach((k) => { if (err(k, rules[k]())) { bad++; first = first || $('#f' + k); } }); if (bad) { first.focus({ preventScroll: true }); (first.closest('.field') || $('#things')).scrollIntoView({ block: 'center' }); return; }
    if (f.website.value) return; const d = data(); if (live) { join(btn, d); return; }
    T = { d, raw: out.raw(), at: day() }; save(); if (wa) window.open(waUrl(d), '_blank', 'noopener'); ticket(true);
  });
  const day = () => { const x = new Date(); return `${x.getDate()} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][x.getMonth()]} ${x.getFullYear()}`; };
  async function join(b, d) {
    if (busy) return; busy = true; const was = b.textContent; b.disabled = true; b.textContent = 'Getting your number';
    try { const r = await Q.take(d); now = { served: r.served, last: r.last }; lost = false; T = { n: r.n, at: day(), d: { place: d.place, things: d.things, name: d.name, area: d.area, pin: d.pin } }; save(); ticket(true); }
    catch (x) { const off = navigator.onLine === false, h = x.unsure ? 'We didn’t get an answer' : 'You are not in the line yet', p = off ? 'You seem to be offline. Connect to the internet and press the button again.' : x.unsure ? 'The connection dropped, so we can’t tell if you got a place. Wait a minute, then press the button again.' : 'Something failed on our side. Press the button again in a while.'; if (T) { $('.say', tk).textContent = h + '. ' + p; } else { say(`<h3>${h}</h3><p>${p} What you wrote is still here.</p><div class="do"></div>`); copyBtn(text(d), $('.do', res)); } }
    busy = false; b.disabled = false; b.textContent = was;
  }
  document.querySelectorAll('[data-who]').forEach((a) => a.addEventListener('click', () => { const r = $(`input[name=who][value=${a.dataset.who}]`); r.checked = true; }));
  const ids = ['fName', 'fPhone', 'fArea', 'fPin', 'fNote'];
  const out = { raw: () => ({ n: { ...n }, v: ids.map((i) => $('#' + i).value), who: f.who.value }), state: () => ({ ...out.raw(), T }),
    restore(d) { if (!d) return; crate.clear(); THINGS.forEach(([k]) => { n[k] = (d.n && d.n[k]) | 0; show(k); }); out.sync(); ids.forEach((i, j) => { $('#' + i).value = (d.v && d.v[j]) || ''; }); if (d.who) f.who.value = d.who; if (d.T && !T) { T = d.T; save(); ticket(); } },
    sync() { THINGS.forEach(([k]) => { for (let i = 0; i < Math.min(n[k], 4); i++) crate.add(k); }); }, line: { get now() { return now; }, look } };
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.d && x.d.things) { T = x; kept = true; } } catch (e) { T = null; }
  ticket(); if (live) { let near = !window.IntersectionObserver; look(); if (!near) new IntersectionObserver((es) => { const v = es[es.length - 1].isIntersecting; if (v && !near) look(); near = v; }).observe($('#pickup')); setInterval(() => { if (near) look(); }, 30000); document.addEventListener('visibilitychange', () => { if (near) look(); }); }
  return out;
}
