// The scroll story: one heap of junk, start to finish. Everything is a function of t (0 to 9), so it runs both ways.
import * as T from 'three';
import { seg, ease, out, back, lerp, clamp, makeInst, lights, matFloor, putLogo } from './world.js';

const KIND = { newsH: 0, atta: 1, tea: 2, bundle: 0, carton: 0, books: 0, bottle: 1, bucket: 1, pot: 2, tin: 2 };         // everything else is a device
export const ZONES = ['Paper', 'Plastic', 'Metal', 'Devices'];
const INFO = { newsH: ['Hindi newspaper', 'Weighed, then added as credit'], atta: ['Empty flour sack', 'Weighed, then added as credit'], tea: ['Tea tin', 'Weighed, then added as credit'], bundle: ['Newspapers', 'Weighed, then added as credit'], carton: ['Cardboard box', 'Weighed, then added as credit'], books: ['Old books', 'Weighed, then added as credit'], bottle: ['Plastic bottle', 'Weighed, then added as credit'], bucket: ['Old bucket', 'Weighed, then added as credit'], pot: ['Metal pot', 'Weighed, then added as credit'], tin: ['Oil tin', 'Weighed, then added as credit'], laptop: ['Old laptop', 'Wiped, repaired and used again'], laptopB: ['Old laptop', 'Wiped, repaired and used again'], crt: ['Old monitor', 'Parts reused, the rest recycled'], tower: ['Desktop computer', 'Wiped, repaired and used again'], keyboard: ['Keyboard', 'Cleaned and tested'], mouse: ['Mouse', 'Cleaned and tested'], fphone: ['Keypad phone', 'Wiped, then parts reused'], sphone: ['Cracked phone', 'Wiped, then repaired'], radio: ['Radio', 'Repaired or used for parts'], coil: ['Old cable', 'Copper is recycled'], hdd: ['Hard drive', 'Wiped, then tested'] };
const V = (x, y, z) => new T.Vector3(x, y, z), Q0 = new T.Quaternion();
const _m = new T.Matrix4(), _p = V(), _q = new T.Quaternion(), _s = V(), _e = new T.Euler(), _q2 = new T.Quaternion(), _v = V(), ZERO = V(0, 0, 0);

export function makeStory(W, C, cfg, shadow) {
  const S = new T.Scene(), sun = lights(S, C.env, shadow), floor = matFloor(C.noise); S.add(floor);
  const N = W.N, LAP = W.order.indexOf('laptop');
  // ---------- items
  const count = {}, slot = W.order.map((n) => (count[n] = (count[n] || 0) + 1) - 1), inst = {};
  for (const n in count) if (n !== 'laptop') { inst[n] = makeInst(W.geo[n], C.junk, count[n]); S.add(inst[n]); }
  const bb = (n) => (n === 'laptop' ? { min: V(-1.75, -.18, -1.225), max: V(1.75, .18, 1.225) } : W.box(n));
  const items = W.order.map((n, i) => {
    const o = ((W.F - 1) * N + i) * 7, b = bb(n), k = n in KIND ? KIND[n] : 3;
    return { n, i, k, slot: slot[i], b, r: (b.max.x - b.min.x + b.max.y - b.min.y + b.max.z - b.min.z) / 6 * 1.05, hp: V(W.sim[o], W.sim[o + 1], W.sim[o + 2]), hq: new T.Quaternion(W.sim[o + 3], W.sim[o + 4], W.sim[o + 5], W.sim[o + 6]).normalize(), kp: V(), kq: new T.Quaternion(), off: V(), vel: V(), rot: V(), rv: V(), hot: 0, pos: V(), rnd: (i * .618) % 1 };
  });
  items.forEach((a) => { const h = seg(a.hp.y, .3, 4.6), d = seg(Math.hypot(a.hp.x, a.hp.z), 1, 7); a.ao = lerp(.5, 1, clamp(Math.max(h * .85, d * .8) + .1)); });
  // ---------- flat lay: pack every kind into its printed box
  const zone = [], front = [11.6, 6.2, 6.2], G = .55;
  const pack = (list, w) => {
    const rows = []; let row = null;
    list.slice().sort((a, b) => (b.b.max.z - b.b.min.z) - (a.b.max.z - a.b.min.z)).forEach((a) => { const iw = a.b.max.x - a.b.min.x, id = a.b.max.z - a.b.min.z; if (!row || row.w + iw + G > w - 1) rows.push(row = { w: 0, d: 0, a: [] }); row.a.push(a); row.w += iw + G; row.d = Math.max(row.d, id); });
    return { rows, d: rows.reduce((s, r) => s + r.d + G, 0) + 2 };
  };
  const fronts = [0, 1, 2].map((k) => pack(items.filter((a) => a.k === k), front[k])), fd = Math.max(...fronts.map((f) => f.d)), tw = front.reduce((a, b) => a + b) + 1.2, dev = pack(items.filter((a) => a.k === 3), tw), total = fd + dev.d + .6;
  const place = (pk, x0, z0, w, d, k) => {
    zone[k] = { x: x0 + w / 2, z: z0 + d / 2, w, d }; floor.u.uZ.value[k].set(x0 + w / 2, z0 + d / 2, w / 2, d / 2);
    const gap = (d - 2 - pk.rows.reduce((s, r) => s + r.d, 0)) / pk.rows.length; let z = z0 + 1.8 + gap / 2;
    pk.rows.forEach((r) => { const iw = r.a.reduce((s, a) => s + a.b.max.x - a.b.min.x, 0), g = Math.min((w - 1 - iw) / r.a.length, 1.5); let x = x0 + w / 2 - (iw + g * (r.a.length - 1)) / 2; r.a.forEach((a) => { const aw = a.b.max.x - a.b.min.x; a.kp.set(x - a.b.min.x, -a.b.min.y, z + r.d / 2 - (a.b.max.z + a.b.min.z) / 2); x += aw + g; }); z += r.d + gap; });
  };
  place(dev, -tw / 2, -total / 2, tw, dev.d, 3); { let x = -tw / 2; fronts.forEach((f, k) => { place(f, x, total / 2 - fd, front[k], fd, k); x += front[k] + .6; }); }
  const tags = ZONES.map((name, k) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#c9f0de'; g.font = '72px Shrikhand, sans-serif'; g.textBaseline = 'middle'; g.fillText(name, 4, 54);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(5.6, 1.05), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })); m.rotation.x = -Math.PI / 2; m.position.set(k === 3 ? zone[k].x + zone[k].w / 2 - 1.45 : zone[k].x - zone[k].w / 2 + 3.2, .012, zone[k].z - zone[k].d / 2 + .72); S.add(m); return m;
  });
  // ---------- the laptop
  const lap = new T.Group(), P = {}, part = (n, par, y, z, x) => { const m = makeInst(W.geo['L_' + n], C.junk, 1); m.setMatrixAt(0, _m.identity()); m.userData = { x: x || 0, y, z }; m.position.set(x || 0, y, z); par.add(m); P[n] = m; return m; };
  S.add(lap);
  part('base', lap, 0, 0); part('board', lap, .03, -.5); part('batt', lap, .03, .72, -.35); part('ssd', lap, .05, .72, 1.15); part('deck', lap, .17, 0);
  { const g = makeInst(W.geo.L_batt, C.junk, 1); const c = g.geometry.attributes.aCol.array.slice(); for (let i = 0; i < c.length; i += 4) { c[i] *= .5; c[i + 2] *= .72; } g.geometry.setAttribute('aCol', new T.BufferAttribute(c, 4, true)); g.setMatrixAt(0, _m.identity()); lap.add(g); P.newb = g; }
  const hinge = new T.Group(); hinge.position.set(0, .262, -1.2); lap.add(hinge); part('lid', hinge, 0, 0); part('panel', hinge, 0, 0);
  const sc = document.createElement('canvas'); sc.width = 768; sc.height = 498; const sg = sc.getContext('2d'), st = new T.CanvasTexture(sc); st.colorSpace = T.SRGBColorSpace; st.anisotropy = 4;
  const scr = new T.Mesh(new T.PlaneGeometry(3.18, 2.06), new T.MeshStandardMaterial({ color: 0x050607, roughness: .22, metalness: 0, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: 1 })); scr.rotation.x = Math.PI / 2; scr.position.set(0, -.0072, 1.2); hinge.add(scr);
  // ---------- the card: 300 shards of junk that fit together
  const cd = W.card, sh = cd.shards, home = items.filter((a) => a.k < 3), pos = [], nor = [], aC = [], aS = [], aT = [], col = [], fly = [], th = .075, cc = new T.Color();
  sh.forEach((q, i) => {
    const a = home[i % home.length], r = (k) => { const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }, b = a.b;
    const sx = a.kp.x + lerp(b.min.x, b.max.x, r(1)) * .8, sy = a.kp.y + lerp(b.min.y, b.max.y, r(2)) * .9, sz = a.kp.z + lerp(b.min.z, b.max.z, r(3)) * .8, t0 = a.rnd * .3 + r(4) * .18, sp = (r(5) - .5) * 14;
    cc.set(cd.pal[q[0] === 10 ? [0, 1, 2, 3, 0, 6, 7, 4, 9, 0][i % 10] : q[0]]); const fc = [cc.r, cc.g, cc.b]; cc.set(cd.pal[q[0]]); const L = .92 + r(6) * .16, pt = []; for (let j = 3; j < q.length; j += 2) pt.push([q[j], q[j + 1]]);
    const v = (x, y, z, nx, ny, nz) => { pos.push(x, y, z); nor.push(nx, ny, nz); aC.push(q[1], q[2], r(7)); aS.push(sx, sy, sz); aT.push(t0, sp); col.push(cc.r * L, cc.g * L, cc.b * L); fly.push(...fc); };
    const bv = .03, inn = pt.map(([x, y]) => { const l = Math.hypot(x, y) || 1, f = Math.max(.2, 1 - bv / l); return [x * f, y * f]; });
    for (let j = 1; j < pt.length - 1; j++) [0, j, j + 1].forEach((k) => v(inn[k][0], inn[k][1], th, 0, 0, 1));
    for (let j = 0; j < pt.length; j++) {
      const A = pt[j], B = pt[(j + 1) % pt.length], a2 = inn[j], b2 = inn[(j + 1) % pt.length], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
      [[A, th - bv], [B, th - bv], [b2, th], [A, th - bv], [b2, th], [a2, th]].forEach(([k, z]) => v(k[0], k[1], z, nx * .7, ny * .7, .7));
      [[A, 0], [B, 0], [B, th - bv], [A, 0], [B, th - bv], [A, th - bv]].forEach(([k, z]) => v(k[0], k[1], z, nx, ny, 0));
    }
  });
  const cg = new T.BufferGeometry(); const at = (n, a, k) => cg.setAttribute(n, new T.Float32BufferAttribute(a, k)); at('position', pos, 3); at('normal', nor, 3); at('aC', aC, 3); at('aS', aS, 3); at('aT', aT, 2); at('color', col, 3); at('aF', fly, 3);
  const cu = { uCard: { value: new T.Matrix4() }, uK: { value: 0 }, uTime: { value: 0 } };
  const patch = (s) => {
    Object.assign(s.uniforms, cu);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aC,aS,aF; attribute vec2 aT; uniform mat4 uCard; uniform float uK,uTime;
mat3 rotA(vec3 a,float r){ float c=cos(r),s=sin(r),o=1.-c; return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c); }
mat3 shR(){ float k=clamp((uK-aT.x)/.5,0.,1.); float e=k*k*(3.-2.*k); return rotA(normalize(vec3(aC.z-.5,fract(aC.z*7.)-.5,fract(aC.z*13.)-.4)),(1.-e)*aT.y); }`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(mat3(uCard)*(shR()*normal));')
      .replace('#include <begin_vertex>', `float k=clamp((uK-aT.x)/.5,0.,1.); float e=k*k*(3.-2.*k); vec3 cw=(uCard*vec4(aC.xy,0.,1.)).xyz;
vec3 md=mix(aS,cw,.5)+vec3(sin(aC.z*40.)*2.4,2.6+aC.z*2.8,cos(aC.z*31.)*2.2); vec3 pp=mix(mix(aS,md,e),mix(md,cw,e),e);
vec3 transformed=pp+mat3(uCard)*(shR()*position)*(k<=0.?0.:mix(1.55,1.,e)*smoothstep(0.,.08,k));\n#ifdef USE_COLOR\nvColor.rgb=mix(aF,color,smoothstep(.7,1.,k));\n#endif`);
  };
  const cm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .46, metalness: 0 }); cm.onBeforeCompile = patch;
  const card = new T.Mesh(cg, cm); card.frustumCulled = false; card.castShadow = card.receiveShadow = true; const dm = new T.MeshDepthMaterial(); dm.onBeforeCompile = patch; card.customDepthMaterial = dm; S.add(card);
  const plate = new T.Group(); S.add(plate); plate.matrixAutoUpdate = false;
  { const w = cd.w / 2, h = cd.h / 2, r = .3, s = new T.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
    const b = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false, curveSegments: 8 }), new T.MeshStandardMaterial({ color: 0x06382a, roughness: .6, transparent: true })); b.position.z = -.045; b.castShadow = true; plate.add(b); plate.b = b; }
  const kc = document.createElement('canvas'); kc.width = 1080; kc.height = 680; const kg = kc.getContext('2d'), kt = new T.CanvasTexture(kc); kt.colorSpace = T.SRGBColorSpace; kt.anisotropy = 8;
  const face = new T.Mesh(new T.PlaneGeometry(cd.w, cd.h), new T.MeshBasicMaterial({ map: kt, transparent: true, toneMapped: false, depthWrite: false })); face.position.z = th + .012; face.renderOrder = 3; plate.add(face);
  const rs = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  let kKey = null; const drawCard = (n) => {
    if (kKey === n) return; kKey = n; const g = kg; g.clearRect(0, 0, 1080, 680); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
    if (logo) putLogo(g, logo, 56, 50, 104);
    g.font = '58px Shrikhand,sans-serif'; g.fillText('EUTOPIA Card', logo ? 184 : 60, 122);
    g.font = '500 38px "Baloo 2",sans-serif'; g.fillStyle = '#c9f0de'; g.fillText('Credit, as an example', 60, 470); g.fillStyle = '#fff'; g.font = '132px Shrikhand,sans-serif'; g.fillText(rs(n), 52, 612); kt.needsUpdate = true;
  };
  let logo = null;
  // ---------- laptop screen
  const ex = cfg.example, final = ex.devicePrice - ex.credit; let sKey = '';
  const files = Array.from({ length: 40 }, (_, i) => (i * 23) % 40);
  const crackPts = []; { let s = 9; const R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; for (let i = 0; i < 13; i++) { let a = i / 13 * 6.28, x = 590, y = 150; const l = [[x, y]]; for (let j = 0; j < 8; j++) { a += (R() - .5) * .7; x += Math.cos(a) * (20 + R() * 60); y += Math.sin(a) * (20 + R() * 60); l.push([x, y]); } crackPts.push(l); } }
  function drawScreen(t) {
    const wipe = seg(t, 5.28, 5.78), price = seg(t, 8.3, 8.62), on = t < 6 ? seg(t, 5.16, 5.24) : seg(t, 8.12, 8.2), left = Math.round(40 * (1 - wipe)), crack = 1 - seg(t, 6.2, 6.5);
    const mode = t < 6 ? (on ? 'w' : 'off') : t < 7 ? 'off' : (on ? 'p' : 'off'), key = mode + (mode === 'w' ? left : mode === 'p' ? Math.round(price * 30) : '') + Math.round(on * 5) + Math.round(crack * 8); if (key === sKey) return; sKey = key;
    const g = sg; g.globalAlpha = 1; g.fillStyle = '#030404'; g.fillRect(0, 0, 768, 498); g.globalAlpha = on;
    if (mode === 'w') {
      g.fillStyle = '#0c2f4c'; g.fillRect(0, 0, 768, 498); g.fillStyle = '#fff'; g.font = '40px Shrikhand,sans-serif'; g.fillText(left ? 'Wiping this drive' : 'Drive wiped', 44, 70); g.font = '500 28px "Baloo 2",sans-serif'; g.fillStyle = '#b9d6ea'; g.fillText(left ? 'Old files are being erased' : 'Certificate ready', 44, 108);
      if (left) for (let i = 0; i < 40; i++) { const k = clamp((files[i] + 1) - (40 - left)), x = 44 + (i % 10) * 69, y = 142 + Math.floor(i / 10) * 72; if (files[i] >= 40 - left) { g.fillStyle = ['#e8b018', '#e2dfd4', '#7fc4ee', '#e2dfd4'][i % 4]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 28, y); g.lineTo(x + 42, y + 14); g.lineTo(x + 42, y + 54); g.lineTo(x, y + 54); g.fill(); } else { g.fillStyle = '#154365'; g.fillRect(x + 17, y + 23, 8, 8); } }
      else { g.strokeStyle = '#5fe0a4'; g.lineWidth = 26; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(300, 290); g.lineTo(360, 350); g.lineTo(480, 215); g.stroke(); }
      g.fillStyle = '#154365'; g.fillRect(44, 446, 680, 16); g.fillStyle = '#5fe0a4'; g.fillRect(44, 446, 680 * wipe, 16);
    } else if (mode === 'p') {
      g.fillStyle = '#f4f2e9'; g.fillRect(0, 0, 768, 498); g.fillStyle = '#e8b018'; g.fillRect(0, 0, 768, 22); g.fillStyle = '#10241d'; g.font = '40px Shrikhand,sans-serif'; g.fillText('Your next device', 48, 92);
      g.font = '500 30px "Baloo 2",sans-serif'; g.fillStyle = '#4b5a53'; g.fillText('Price', 48, 158); g.fillText('Your credit', 48, 208); g.textAlign = 'right'; g.fillStyle = '#10241d'; g.fillText(rs(ex.devicePrice), 720, 158); g.fillStyle = '#0e6b4f'; g.fillText('− ' + rs(ex.credit * price), 720, 208); g.textAlign = 'left';
      g.fillStyle = '#10241d'; g.fillRect(48, 236, 672, 3); g.font = '500 32px "Baloo 2",sans-serif'; g.fillText('You pay', 48, 300); g.font = '112px Shrikhand,sans-serif'; g.fillText(rs(ex.devicePrice - ex.credit * price), 42, 408); g.font = '500 28px "Baloo 2",sans-serif'; g.fillStyle = '#4b5a53'; g.fillText('Example price', 48, 460);
    }
    g.globalAlpha = 1;
    if (crack > 0 && t < 7) { g.strokeStyle = `rgba(205,220,230,${.8 * crack})`; crackPts.forEach((l, i) => { g.lineWidth = i % 3 ? 1.5 : 3; g.beginPath(); l.forEach((p, j) => (j ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }); }
    st.needsUpdate = true;
  }
  // ---------- camera shots: what must be in view (centre, size), from where
  const cam = new T.PerspectiveCamera(27, 1, .5, 220);
  const L0 = items[LAP].hp;
  const SH = [
    { c: [.1, 2.9, 0], s: [15.6, 9.2], az: 2, el: 15 },
    { c: [L0.x - .2, L0.y - 1.1, L0.z - .6], s: [8.6, 6], az: -20, el: 17 },
    { c: [1.6, 2.1, 3.6], s: [8.8, 6.4], az: 16, el: 13 },
    { c: [0, 2.2, 0], s: [16.5, 11.6], az: 42, el: 36 },
    { c: [0, .3, .1], s: [tw + 3.2, total * 1.0], az: 0, el: 62 },
    { c: [0, 4.35, 2.2], s: [5, 4.1], az: -17, el: 15, m: [.8, 1] },
    { c: [.25, 5.3, 2.2], s: [6.4, 7.9], az: -30, el: 20, m: [.74, 1] },
    { c: [0, 4.1, 3], s: [6.7, 5], az: 9, el: 9, m: [.78, 1] },
    { c: [.55, 1.25, 3.5], s: [7, 4.3], az: -11, el: 18, p: { c: [-.35, 1.05, 4.4], s: [4.7, 5.4], az: -8, el: 24 } }];
  const rect = SH.map(() => [0, 0, 1, 1]); let vw = 1, vh = 1;
  const tall = () => vw / vh < .8, shot = (i) => { const s = tall() && SH[i].p ? SH[i].p : SH[i], r = rect[i], th = Math.tan(cam.fov * Math.PI / 360), fw = Math.max(.2, r[2] - r[0]), fh = Math.max(.2, r[3] - r[1]); return { c: s.c, az: s.az, el: s.el, d: Math.max(s.s[0] / (2 * th * (vw / vh) * fw), s.s[1] / (2 * th * fh)), x: (r[0] + r[2]) / 2 - .5, y: (r[1] + r[3]) / 2 - .5 }; };

  // ---------- state
  const ptr = { x: 0, y: 0, sx: 0, sy: 0, on: false }, ray = new T.Raycaster(), ndc = new T.Vector2(); let simT = 0, intro = true, time = 0, hot = -1, idle = 3, lastT = 0, curT = 0;
  const lapPos = V(), lapQ = new T.Quaternion(), cardM = new T.Matrix4();
  const floatY = 3.1;

  function pick() {
    if (!ptr.on) return -1; ndc.set(ptr.x, ptr.y); ray.setFromCamera(ndc, cam); const o = ray.ray.origin, d = ray.ray.direction; let best = 1e9, id = -1;
    items.forEach((a, i) => { if (a.gone) return; _v.copy(a.pos).sub(o); const along = _v.dot(d), m = Math.sqrt(Math.max(0, _v.lengthSq() - along * along)); if (m < a.r * .85) { const sc = along - Math.sqrt(Math.max(0, a.r * a.r - m * m)) * .8; if (sc < best) { best = sc; id = i; } } }); return id;
  }

  const api = {
    scene: S, cam, items, info: (i) => INFO[items[i].n], get hot() { return hot; }, get intro() { return intro; }, beats: SH.length, shotRect: (i, r) => { rect[i] = r; }, setLogo: (im) => { logo = im; kKey = null; },
    resize(w, h) { vw = w; vh = h; cam.aspect = w / h; },
    pointer(x, y, on) { ptr.x = x; ptr.y = y; ptr.on = on; },
    skipIntro() { simT = 1e3; intro = false; },
    replay() { simT = 0; intro = true; },
    poke() { // a tap: the thing under the finger jumps, its neighbours feel it
      const i = pick(); if (i < 0 || curT > 4.95) return -1; const a = items[i];
      items.forEach((b) => { const d = b.pos.distanceTo(a.pos), f = b === a ? 1 : Math.max(0, .45 - d * .13); if (f <= 0) return; b.vel.y += 7.5 * f; b.vel.x += (b.pos.x - a.pos.x) * f * 2.4; b.vel.z += (b.pos.z - a.pos.z) * f * 2.4; b.rv.set((b.rnd - .5) * 9 * f, (.5 - b.rnd) * 12 * f, (b.rnd * 3 % 1 - .5) * 9 * f); }); return i;
    },
    project(v) { _v.copy(v).project(cam); return [(_v.x + 1) / 2 * vw, (1 - _v.y) / 2 * vh]; },
    partPos(n) { return P[n].getWorldPosition(V()); },
    lapPart: P,
    update(t, dt) {
      time += dt; curT = t; const speed = Math.abs(t - lastT) / Math.max(dt, 1e-3); lastT = t;
      // --- intro fall
      if (intro) { simT += dt * (t > .15 ? 5 : 1); if (simT * 60 * 1.75 / W.step >= W.F - 1) intro = false; }
      const sf = Math.min(W.F - 1.001, simT * 60 * 1.75 / W.step), f0 = Math.floor(sf), fk = sf - f0;
      ptr.sx += (ptr.x * (ptr.on ? 1 : .0) - ptr.sx) * Math.min(1, dt * 3.5); ptr.sy += (ptr.y * (ptr.on ? 1 : 0) - ptr.sy) * Math.min(1, dt * 3.5);
      // --- camera
      const T8 = Math.min(t, SH.length - 1), i0 = Math.min(SH.length - 1, Math.floor(T8)), i1 = Math.min(SH.length - 1, i0 + 1), mw = SH[i0].m || [.5, .98], mv = ease(seg(T8 - i0, mw[0], mw[1])), A = shot(i0), B = shot(i1), mx = (k) => lerp(A[k], B[k], mv);
      const sway = intro ? 0 : 1, az = (mx('az') + Math.sin(time * .22) * 2.2 * sway + ptr.sx * 4) * Math.PI / 180, el = (mx('el') + Math.sin(time * .31) * .7 * sway + ptr.sy * 1.6) * Math.PI / 180, d = mx('d'), cx = lerp(A.c[0], B.c[0], mv), cy = lerp(A.c[1], B.c[1], mv), cz = lerp(A.c[2], B.c[2], mv);
      cam.position.set(cx + d * Math.sin(az) * Math.cos(el), cy + d * Math.sin(el), cz + d * Math.cos(az) * Math.cos(el)); cam.lookAt(cx, cy, cz); cam.near = Math.max(.4, d * .12); cam.far = d + 190;
      cam.setViewOffset(vw, vh, -mx('x') * vw, -mx('y') * vh, vw, vh); cam.updateMatrixWorld(); floor.u.uC.value.set(cam.position.x, cam.position.z, d * 1.9 + 9);
      // --- light follows the subject so its shadow stays sharp
      const close = seg(t, 4.7, 5.1); sun.aim(lerp(0, cx, close), 0, lerp(0, cz, close), lerp(14.5, 9, close));
      // --- pointer and tap reactions
      const live = t < 3.6 || (t > 4.36 && t < 4.95); const h = live && !intro ? pick() : -1; hot = h;
      if (t < .6 && !intro) { idle -= dt; if (idle < 0) { idle = 2.6 + Math.random() * 2; const a = items[[26, 28, 31, 36, 41, 42, 14, 17][Math.floor(Math.random() * 8)] % N]; a.vel.y += 3.4; a.rv.set(0, (Math.random() - .5) * 8, (Math.random() - .5) * 5); } }
      // --- every item
      const K = floor.u.uK.value = ease(seg(t, 3.95, 4.4)) * (1 - ease(seg(t, 4.84, 5.15)) * .62) * (1 - ease(seg(t, 7.75, 8.0))); floor.u.uH.value = (1 - ease(seg(t, 3.8, 4.2))) * (intro ? ease(seg(simT, .5, 2.4)) : 1);
      tags.forEach((m, k) => { m.material.opacity = K * (1 - ease(seg(t, 4.9, 5.2))) * (k < 3 ? 1 - seg(t, 7.0, 7.3) : 1 - seg(t, 7.75, 8)); m.visible = m.material.opacity > .01; });
      for (let i = 0; i < N; i++) {
        const a = items[i]; let sc = 1, dis = 0, dirt = .9, ao = a.ao;
        if (intro) {
          const o = (f0 * N + i) * 7, o2 = o + N * 7, s = W.sim, w0 = s[o + 3] || s[o + 4] || s[o + 5] || s[o + 6];
          if (!w0) sc = 0; else { _p.set(lerp(s[o], s[o2], fk), lerp(s[o + 1], s[o2 + 1], fk), lerp(s[o + 2], s[o2 + 2], fk)); _q.set(s[o + 3], s[o + 4], s[o + 5], s[o + 6]); _q2.set(s[o2 + 3], s[o2 + 4], s[o2 + 5], s[o2 + 6]); _q.slerp(_q2, fk).normalize(); }
        } else { _p.copy(a.hp); _q.copy(a.hq); }
        const st = a.rnd * .28, k = ease(seg(t, 3.66 + st, 4.06 + st)); a.moving = k > 0 && k < 1;
        if (k > 0) { _p.lerp(a.kp, k); _p.y += Math.sin(k * Math.PI) * (3.2 + a.rnd * 2.6); _q.slerp(a.kq, k); if (a.moving) { _q2.setFromAxisAngle(_v.set(a.rnd - .5, 1, .5 - a.rnd).normalize(), Math.sin(k * Math.PI) * (a.rnd - .5) * 2.4); _q.multiply(_q2); } ao = lerp(a.ao, 1, k); }
        // springs
        const lift = i === h ? (t > 4 ? .75 : .34) : 0; if (i === h) _v.copy(a.hp).setY(a.hp.y * .5 + 1).normalize().multiplyScalar(t > 4 ? 0 : .3); else _v.set(0, 0, 0);
        a.vel.x += ((_v.x - a.off.x) * 130 - a.vel.x * 12) * dt; a.vel.y += ((_v.y + lift - a.off.y) * 130 - a.vel.y * 12) * dt; a.vel.z += ((_v.z - a.off.z) * 130 - a.vel.z * 12) * dt; a.off.addScaledVector(a.vel, dt); if (a.off.y < -.02 && t < 3.7) a.off.y = -.02;
        a.rv.addScaledVector(a.rot, -95 * dt).multiplyScalar(Math.max(0, 1 - 9 * dt)); a.rot.addScaledVector(a.rv, dt); a.hot += ((i === h ? 1 : 0) - a.hot) * Math.min(1, dt * 12);
        if (a.off.lengthSq() + a.rot.lengthSq() > 1e-7) { _p.add(a.off); _e.set(a.rot.x, a.rot.y, a.rot.z); _q2.setFromEuler(_e); _q.premultiply(_q2); }
        if (a.k < 3) { dis = seg(t, 6.98 + a.rnd * .28, 7.26 + a.rnd * .28); if (dis >= 1) sc = 0; if (dis > 0) _p.y += dis * .5; }
        const haze = .8 * ease(seg(t, 4.84, 5.15)) * (a.k < 3 ? 1 - ease(seg(t, 6.82, 7.0)) : 1);
        a.gone = sc === 0; a.pos.copy(_p);
        if (i === LAP) { lapPos.copy(_p); lapQ.copy(_q); lap.visible = sc > 0; lap.ao = ao; continue; }
        _m.compose(_p, _q, _s.setScalar(sc)); inst[a.n].setMatrixAt(a.slot, _m); inst[a.n].iA.array.set([dirt, dis, haze > .01 ? -haze : a.hot, ao], a.slot * 4);
      }
      for (const n in inst) { inst[n].instanceMatrix.needsUpdate = true; inst[n].iA.needsUpdate = true; }
      // --- laptop
      const up = ease(seg(t, 4.84, 5.2)), down = ease(seg(t, 7.0, 7.4)), fin = ease(seg(t, 7.74, 8.02)), bob = Math.sin(time * 1.1) * .05;
      lapQ.multiply(Q0); _p.set(0, -.18, 0).applyQuaternion(lapQ); lapPos.add(_p);
      const hold = _v.set(0, floatY + bob, 2.2); if (up > 0) { lapPos.lerp(hold, up); _q.setFromEuler(_e.set(.16, .24 + ptr.sx * .12, 0)); lapQ.slerp(_q, up); lapPos.y += Math.sin(up * Math.PI) * 1.2; }
      if (down > 0) { const a = items[LAP]; _v.set(a.kp.x, .0, a.kp.z); lapPos.lerp(_v, down); lapPos.y += Math.sin(down * Math.PI) * 1.4; lapQ.slerp(Q0, down); }
      if (fin > 0) { _v.set(-.75, 0, 3.0); lapPos.lerp(_v, fin); lapPos.y += Math.sin(fin * Math.PI) * .9; _q.setFromEuler(_e.set(0, .2, 0)); lapQ.slerp(_q, fin); }
      lap.position.copy(lapPos); lap.quaternion.copy(lapQ);
      const open = ease(seg(t, 5.04, 5.3)) * (1 - ease(seg(t, 6.86, 7.08))) + ease(seg(t, 7.98, 8.26)); hinge.rotation.x = -open * 1.92;
      const x = ease(seg(t, 5.84, 6.16)) * (1 - ease(seg(t, 6.58, 6.86))), clean = ease(seg(t, 6.24, 6.6)), sw = ease(seg(t, 6.2, 6.5));
      P.base.position.y = -.45 * x; P.board.position.y = .03 + 1.25 * x; P.batt.position.y = P.newb.position.y = .03 + .42 * x; P.ssd.position.y = .05 + .5 * x; P.deck.position.y = .17 + 2.35 * x; hinge.position.y = .262 + 3.05 * x;
      P.batt.position.x = -.35 - sw * 4.6; P.batt.position.z = .72 + sw * 1.2; P.batt.rotation.z = sw * 1.1; P.batt.visible = sw < 1; P.newb.position.x = -.35 + (1 - sw) * 5.2; P.newb.position.z = .72; P.newb.visible = sw > 0;
      const dl = .95 * (1 - clean), ao = lap.ao || 1; for (const n in P) { const a = P[n].iA; a.array[0] = n === 'newb' ? 0 : dl; a.array[1] = n === 'batt' ? seg(sw, .5, .98) : n === 'newb' ? 1 - seg(sw, .02, .45) : 0; a.array[2] = items[LAP].hot; a.array[3] = ao; a.needsUpdate = true; }
      drawScreen(t); scr.material.emissiveIntensity = t < 7 ? 1 : .92;
      // --- card
      cu.uK.value = seg(t, 6.98, 7.62); cu.uTime.value = time; const cv = t > 6.96; card.visible = plate.visible = cv;
      if (cv) {
        const go = ease(seg(t, 7.77, 8.06)); _p.set(0, 4.2 + Math.sin(time * .9) * .06, 3); _q.setFromEuler(_e.set(-.08 - ptr.sy * .1, .1 + Math.sin(time * .5) * .05 + ptr.sx * .16, -.03)); let sc = 1;
        if (go > 0) { tall() ? _v.set(-.45, .8, 6.5) : _v.set(2.55, .79, 4.25); _p.lerp(_v, go); _p.y += Math.sin(go * Math.PI) * .25; _p.z += Math.sin(go * Math.PI) * 1.1; _q2.setFromEuler(_e.set(tall() ? -.32 : -.2, tall() ? .12 : -.3, 0)); _q.slerp(_q2, go); sc = lerp(1, tall() ? .52 : .45, go); }
        cardM.compose(_p, _q, _s.setScalar(sc)); cu.uCard.value.copy(cardM); plate.matrix.copy(cardM); plate.matrixWorldNeedsUpdate = true;
        const o = ease(seg(t, 7.4, 7.6)); plate.b.material.opacity = o; plate.b.visible = o > .02; plate.b.castShadow = o > .9; face.material.opacity = ease(seg(t, 7.46, 7.62)); drawCard(Math.round(ex.credit * out(seg(t, 7.5, 7.76)) / 20) * 20 || 0);
      }
      return speed;
    },
  };
  return api;
}
