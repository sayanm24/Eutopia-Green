// The waiting line. Places come from one small Firestore record (line/state): "last" is the last number given, "served" the last crate collected.
// With no Firebase set, no number is ever shown as real. The only made-up line is the example, and it says so.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
export function api(fb) {
  const root = `projects/${fb.projectId}/databases/(default)/documents`, base = 'https://firestore.googleapis.com/v1/' + root, key = '?key=' + encodeURIComponent(fb.apiKey), nap = (ms) => new Promise((r) => setTimeout(r, ms));
  async function call(path, body) {
    const c = window.AbortController ? new AbortController() : null, t = setTimeout(() => c && c.abort(), 15000);
    try { const r = await fetch(base + path + key, { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined, cache: 'no-store', signal: c ? c.signal : undefined }); if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; } return await r.json(); } finally { clearTimeout(t); }
  }
  const num = (f, k) => { const n = parseInt(f && f[k] && f[k].integerValue, 10); if (!(n >= 0)) throw new Error('line/state has no ' + k); return n; };
  const get = async () => { const d = await call('/line/state'), last = num(d.fields, 'last'); return { last, served: Math.min(last, num(d.fields, 'served')), at: d.updateTime }; };
  async function take(d) { // one write: the request, named by its number, and the counter. If someone else got that number first, both are refused and we try the next.
    for (let i = 0; ; i++) {
      const s = await get(), n = s.last + 1, fields = {}; Object.keys(d).forEach((k) => { fields[k] = { stringValue: d[k] }; }); fields.createdAt = { timestampValue: new Date().toISOString() };
      try { await call(':commit', { writes: [{ update: { name: `${root}/${fb.collection}/${n}`, fields }, currentDocument: { exists: false } }, { update: { name: `${root}/line/state`, fields: { last: { integerValue: String(n) } } }, updateMask: { fieldPaths: ['last'] }, currentDocument: { updateTime: s.at } }] }); return { n, served: s.served, last: n }; }
      catch (e) { if (!e.status) { e.unsure = true; throw e; } if ([400, 403, 409].indexOf(e.status) < 0 || i > 3) throw e; await nap(120 + Math.random() * 400 * (i + 1)); }
    }
  }
  return { get, take };
}

export function strip(box) {
  const cart = box.querySelector('.cart'), at = {}; let last = null, marks = [], gap = null;
  function draw(s, move) { // s: { served, last, mine, open }
    if (!last || !last.open) move = false; last = s; const w = box.clientWidth, small = w < 560, cw = small ? 128 : Math.min(236, w * .24), kw = small ? 74 : Math.min(118, w * .105), step = kw * (small ? .93 : 1.06), x0 = cw + (small ? 6 : 26), cap = Math.max(2, Math.floor((w - x0) / step)); cart.style.width = cw + 'px';
    const show = [], first = s.served + 1, end = s.mine || s.last; let more = 0, plus = 0;
    if (s.open) { const n = end - s.served; if (n <= cap) for (let i = 0; i < n; i++) show.push([first + i, i]); else if (s.mine) { for (let i = 0; i < cap - 2; i++) show.push([first + i, i]); more = n - 1 - (cap - 2); plus = cap - 2; show.push([s.mine, cap - 1]); } else { for (let i = 0; i < cap - 1; i++) show.push([first + i, i]); more = n - (cap - 1); plus = cap - 1; } } else if (s.mine) show.push([s.mine, cap - 1 > 3 ? 3 : cap - 1]);
    const live = {}; show.forEach(([n, i]) => { live[n] = 1; let e = at[n]; const fresh = !e; if (!e) { e = at[n] = document.createElement('div'); e.className = 'qc'; e.innerHTML = `<img src="assets/line/crate${'ABC'[n % 3]}.webp" alt="" width="248" height="190">`; box.appendChild(e); }
      e.style.width = kw + 'px'; e.style.zIndex = 40 - i; const y = e.querySelector('span'); if (n === s.mine && !y) { const t = document.createElement('span'); t.textContent = 'You'; e.appendChild(t); } else if (n !== s.mine && y) y.remove();
      const to = `translate(${Math.round(x0 + i * step)}px,0)`; if (fresh) { e.style.transition = 'none'; e.style.transform = move ? `translate(${w + 20}px,0)` : to; e.getBoundingClientRect(); e.style.transition = ''; } if (e.style.transform !== to) { e.style.transitionDelay = move ? i * 55 + 'ms' : '0s'; if (!move) e.style.transition = 'none'; else hop(e, i * 55); e.style.transform = to; if (!move) { e.getBoundingClientRect(); e.style.transition = ''; } } });
    Object.keys(at).forEach((n) => { if (live[n] || at[n].left) return; const e = at[n]; if (s.open && move && +n <= s.served) { e.left = 1; e.style.zIndex = 60; e.style.transitionDelay = '0s'; hop(e, 0); e.style.transform = `translate(${Math.round(cw * .36)}px,${-Math.round(cw * .2)}px) scale(.8)`; setTimeout(() => e.classList.add('gone'), 900); setTimeout(() => { e.remove(); if (at[n] === e) delete at[n]; }, 1450); } else { e.remove(); delete at[n]; } });
    marks.forEach((m) => m.remove()); marks = []; if (!s.open || !end || end === s.served) for (let i = 0; i < Math.min(cap, small ? 3 : 7); i++) { if (live[s.mine] && !s.open && i === (cap - 1 > 3 ? 3 : cap - 1)) continue; const m = document.createElement('i'); m.className = 'spot'; m.style.left = Math.round(x0 + i * step + kw * .5 - 28) + 'px'; box.insertBefore(m, cart); marks.push(m); }
    if (gap) gap.remove(); gap = null; if (more > 0) { gap = document.createElement('b'); gap.className = 'gap'; gap.textContent = '+' + more; gap.style.left = Math.round(x0 + plus * step + kw * .28) + 'px'; box.appendChild(gap); }
    box.setAttribute('aria-label', !s.open ? (s.mine ? 'Your crate beside a cart, before the line opens' : 'A cart at the front of an empty line') : s.mine ? `Your crate in the line, with ${Math.max(0, s.mine - s.served - 1)} ahead of it` : `${s.last - s.served} crates in the line`);
  }
  function hop(e, d) { if (calm.matches) return; setTimeout(() => { e.classList.remove('hop'); e.getBoundingClientRect(); e.classList.add('hop'); }, d); }
  const again = () => { if (last) draw(last, false); }; if (window.ResizeObserver) new ResizeObserver(again).observe(box); else addEventListener('resize', again);
  return { draw, clear() { Object.keys(at).forEach((n) => { at[n].remove(); delete at[n]; }); } };
}
