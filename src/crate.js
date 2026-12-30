// The pickup crate: every item you add in the form drops into it.
import * as T from 'three';
import { makeInst, lights, matFloor, lerp, ease } from './world.js';
import { World, Body, Box, Vec3, Plane, Material, ContactMaterial, SAPBroadphase } from 'cannon-es';
const SETS = { laptop: ['laptopB'], desktop: ['tower', 'crt', 'keyboard'], phone: ['fphone', 'sphone'], other: ['radio', 'coil', 'hdd'], paper: ['bundle', 'newsH', 'books'], carton: ['carton'], plastic: ['bottle', 'bucket', 'atta'], metal: ['tea', 'pot', 'tin'] }, SC = { tea: .9, fphone: 1, sphone: 1, bottle: .8, hdd: .85, mouse: 1 }, MAX = 16, CAP = 6;

export function makeCrate(W, C, shadow) {
  const S = new T.Scene(), sun = lights(S, C.env, Math.min(shadow, 1024)), floor = matFloor(C.noise); floor.u.uH.value = .55; S.add(floor); sun.aim(0, 0, 0, 7);
  const cr = makeInst(W.geo.crate, C.junk, 1); cr.setMatrixAt(0, new T.Matrix4()); S.add(cr); cr.iA.array.set([.12, 0, 0, 1]);
  const cam = new T.PerspectiveCamera(27, 1, .5, 200), inst = {}, live = [], free = {};
  const world = new World({ gravity: new Vec3(0, -42, 0), allowSleep: true }); world.broadphase = new SAPBroadphase(world); world.solver.iterations = 14; const mt = new Material(); world.addContactMaterial(new ContactMaterial(mt, mt, { friction: .5, restitution: .12 })); world.defaultContactMaterial.friction = .5;
  const wall = (x, y, z, a, b, c) => { const o = new Body({ mass: 0, material: mt, shape: new Box(new Vec3(a, b, c)) }); o.position.set(x, y, z); world.addBody(o); };
  wall(0, -.38, 0, 2.8, .5, 2); for (const s of [-1, 1]) { wall(s * 3.18, 5, 0, .5, 5.4, 3); wall(0, 5, s * 2.38, 3.4, 5.4, .5); }
  const g = new Body({ mass: 0, material: mt, shape: new Plane() }); g.quaternion.setFromEuler(-Math.PI / 2, 0, 0); world.addBody(g);
  const get = (n) => { if (!inst[n]) { inst[n] = makeInst(W.geo[n], C.junk, CAP); free[n] = Array.from({ length: CAP }, (_, i) => CAP - 1 - i); const z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < CAP; i++) inst[n].setMatrixAt(i, z); S.add(inst[n]); } return inst[n]; };
  const m = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(); let rect = [0, 0, 1, 1], vw = 1, vh = 1, time = 0, kick = 0, turn = 0;
  const seq = {};
  const drop = (kind, b) => { world.removeBody(b.body); live.splice(live.indexOf(b), 1); m.makeScale(0, 0, 0); inst[b.n].setMatrixAt(b.id, m); inst[b.n].instanceMatrix.needsUpdate = true; free[b.n].push(b.id); };
  return {
    scene: S, cam, get busy() { return live.some((b) => b.body.sleepState !== 2); },
    resize(w, h) { vw = w; vh = h; cam.aspect = w / h; }, setRect(r) { rect = r; floor.u.uE.value = r[2] - r[0] > .99 ? 1 : 0; }, pointer(x) { turn = x; },
    add(kind) {
      if (live.length >= MAX) return; const list = SETS[kind]; seq[kind] = (seq[kind] || 0) + 1; const n = list[(seq[kind] - 1) % list.length]; get(n); if (!free[n].length) return; const id = free[n].pop(), k = SC[n] || .62, b = W.box(n);
      const h = [(b.max.x - b.min.x) / 2 * k, (b.max.y - b.min.y) / 2 * k, (b.max.z - b.min.z) / 2 * k], body = new Body({ mass: 1, material: mt, shape: new Box(new Vec3(h[0] * .94, h[1] * .94, h[2] * .94)), linearDamping: .06, angularDamping: .25, allowSleep: true, sleepSpeedLimit: .35, sleepTimeLimit: .4 });
      body.position.set((Math.random() - .5) * 2, 7.5, (Math.random() - .5) * 1); body.quaternion.setFromEuler((Math.random() - .5) * .9, Math.random() * 6, (Math.random() - .5) * .9); body.velocity.set(0, -9, 0); body.angularVelocity.set((Math.random() - .5) * 3, 0, (Math.random() - .5) * 3); world.addBody(body);
      live.push({ kind, n, id, k, body, c: [(b.max.x + b.min.x) / 2, (b.max.y + b.min.y) / 2, (b.max.z + b.min.z) / 2] }); live.forEach((o) => o.body.wakeUp());
    },
    remove(kind) { for (let i = live.length - 1; i >= 0; i--) if (live[i].kind === kind) { drop(kind, live[i]); live.forEach((o) => o.body.wakeUp()); return; } },
    count(kind) { return live.filter((b) => b.kind === kind).length; }, clear() { while (live.length) drop('', live[0]); },
    shake() { kick = 1; live.forEach((b) => { b.body.wakeUp(); b.body.velocity.set((Math.random() - .5) * 5, 7 + Math.random() * 4, (Math.random() - .5) * 4); b.body.angularVelocity.set((Math.random() - .5) * 8, (Math.random() - .5) * 6, (Math.random() - .5) * 8); }); },
    update(dt) {
      time += dt; kick *= Math.exp(-dt * 6); world.step(1 / 60, Math.min(dt, .05), 3);
      for (const b of live) { q.copy(b.body.quaternion); p.set(-b.c[0] * b.k, -b.c[1] * b.k, -b.c[2] * b.k).applyQuaternion(q); p.x += b.body.position.x; p.y += b.body.position.y; p.z += b.body.position.z; m.compose(p, q, s.setScalar(b.k)); inst[b.n].setMatrixAt(b.id, m); inst[b.n].iA.array.set([.45, 0, 0, 1], b.id * 4); inst[b.n].instanceMatrix.needsUpdate = inst[b.n].iA.needsUpdate = true; }
      const th = Math.tan(cam.fov * Math.PI / 360), fw = Math.max(.2, rect[2] - rect[0]), fh = Math.max(.2, rect[3] - rect[1]), d = Math.max(8.1 / (2 * th * (vw / vh) * fw), 6.5 / (2 * th * fh)), az = .5 + Math.sin(time * .25) * .06 + turn * .22 + Math.sin(time * 38) * kick * .015, el = .5;
      cam.position.set(d * Math.sin(az) * Math.cos(el), 1.6 + d * Math.sin(el), d * Math.cos(az) * Math.cos(el)); cam.lookAt(0, 1.45, 0); cam.near = d * .15; cam.far = d + 180; cam.setViewOffset(vw, vh, -((rect[0] + rect[2]) / 2 - .5) * vw, -((rect[1] + rect[3]) / 2 - .5) * vh, vw, vh); floor.u.uC.value.set(cam.position.x, cam.position.z, d * 1.9 + 6);
    },
  };
}
