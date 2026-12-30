// The 3D world: loads the packed models, builds materials, lights, floor. Used by story.js and crate.js
import * as T from 'three';
import { unzlibSync } from 'fflate';

export const BG = 0x0e6b4f;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ease = (x) => x * x * (3 - 2 * x);
export const out = (x) => 1 - Math.pow(1 - x, 3);
export const back = (x) => { const c = 1.4; return x <= 0 ? 0 : x >= 1 ? 1 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const lerp = (a, b, t) => a + (b - a) * t;
export { clamp };

export function unpack(b64) {
  const s = atob(b64), u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  const raw = unzlibSync(u), dv = new DataView(raw.buffer, raw.byteOffset);
  const n = dv.getUint32(0, true), head = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + n)));
  let o = 4 + n; o += (4 - (o % 4)) % 4;
  const buf = raw.slice(o).buffer, geo = {};
  for (const k in head.models) {
    const m = head.models[k], g = new T.BufferGeometry(), q = new Int16Array(buf, m.p, m.v * 3), p = new Float32Array(m.v * 3);
    for (let i = 0; i < p.length; i++) p[i] = (q[i] / 32767) * m.s;
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(buf, m.n, m.v * 3), 3, true));
    g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(buf, m.u, m.v * 2), 2, true));
    g.setAttribute('aCol', new T.BufferAttribute(new Uint8Array(buf, m.c, m.v * 4), 4, true));
    g.setAttribute('aMR', new T.BufferAttribute(new Uint8Array(buf, m.m, m.v * 2), 2, true));
    g.setIndex(new T.BufferAttribute(new Uint16Array(buf, m.x, m.i), 1));
    g.boundingBox = new T.Box3(new T.Vector3(...m.b[0]), new T.Vector3(...m.b[1]));
    g.computeBoundingSphere(); geo[k] = g;
  }
  // heap physics: item by item, channel by channel, stored as differences
  const F = head.sim.f, N = head.order.length, d = new Int16Array(buf, head.sim.o, F * N * 7), sim = new Float32Array(F * N * 7);
  let r = 0;
  for (let i = 0; i < N; i++) for (let c = 0; c < 7; c++) { let v = 0; for (let f = 0; f < F; f++) { v = (v + d[r++]) << 16 >> 16; sim[(f * N + i) * 7 + c] = v / (c < 3 ? 2000 : 32000); } }
  return { geo, order: head.order, sim, F, N, step: head.sim.step, card: head.card, box: (k) => geo[k].boundingBox };
}

function noiseTex() {
  // soft tiling noise in three sizes, for dust, stains and scratches
  const S = 128, a = new Uint8Array(S * S * 4), lay = (cells, seed) => {
    const g = []; let s = seed; for (let i = 0; i < cells * cells; i++) { s = (s * 1664525 + 1013904223) >>> 0; g.push(s / 4294967296); }
    return (x, y) => { const u = x / S * cells, v = y / S * cells, i = Math.floor(u), j = Math.floor(v), f = ease(u - i), h = ease(v - j), G = (p, q) => g[((q % cells) * cells) + (p % cells)]; return lerp(lerp(G(i, j), G(i + 1, j), f), lerp(G(i, j + 1), G(i + 1, j + 1), f), h); };
  };
  const A = lay(5, 3), B = lay(13, 7), C = lay(41, 11), D = lay(128, 5);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4; a[i] = 255 * (A(x, y) * .5 + B(x, y) * .32 + C(x, y) * .18); a[i + 1] = 255 * (B(x, y) * .45 + C(x, y) * .35 + D(x, y) * .2); a[i + 2] = 255 * D(x, y); a[i + 3] = 255;
  }
  const t = new T.DataTexture(a, S, S); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

const DUST = 'vec3(.36,.33,.27)';
export function junkMaterial(atlas, noise) {
  const m = new T.MeshStandardMaterial({ map: atlas, roughness: 1, metalness: 0, envMapIntensity: 1 });
  m.onBeforeCompile = (s) => {
    s.uniforms.tN = { value: noise }; s.uniforms.uBg = { value: new T.Color().setHex(BG, T.LinearSRGBColorSpace) };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aCol; attribute vec2 aMR; attribute vec4 iA; varying vec4 vC; varying vec2 vMR; varying vec4 vA; varying vec3 vO; varying vec3 vNo; varying float vUp;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vC=aCol; vMR=aMR; vA=iA; vO=position; vNo=normal; vUp=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal).y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tN; uniform vec3 uBg; varying vec4 vC; varying vec2 vMR; varying vec4 vA; varying vec3 vO; varying vec3 vNo; varying float vUp; float gN,gD;`)
      .replace('#include <map_fragment>', `
vec3 q=vO*.31, w3=abs(vNo); vec2 tu=w3.y>max(w3.x,w3.z)?q.xz:(w3.x>w3.z?q.zy:q.xy); vec4 n1=texture2D(tN,tu), n2=texture2D(tN,tu*2.3+.37);
gN=mix(n1.g,n2.g,.5);
if(vA.y>0.){ float w=n1.r*.55+n2.r*.45; w=clamp((w-.2)*1.7,0.,1.); if(w<vA.y*1.04) discard; }
#include <map_fragment>
diffuseColor.rgb*=pow((vC.rgb+.055)/1.055,vec3(2.4));
gD=vA.x*clamp(smoothstep(.1,.95,vUp)*(.3+.45*n2.g)+smoothstep(.5,.85,n2.r)*.22+smoothstep(.75,.35,vC.a)*.55,0.,1.);
diffuseColor.rgb=mix(diffuseColor.rgb*(1.-vA.x*.16),${DUST}*(.75+gN*.5),gD*.55);
diffuseColor.rgb*=.95+.1*gN;
diffuseColor.rgb+=max(vA.z,0.)*vec3(.10,.09,.05);`)
      .replace('#include <dithering_fragment>', 'if(vA.z<0.) gl_FragColor.rgb=mix(gl_FragColor.rgb,uBg,-vA.z);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMR.y+(gN-.5)*.22+gD*.4,.05,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMR.x*(1.-gD*.55);')
      .replace('#include <aomap_fragment>', `float ao=vC.a*vA.w; reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(1.,vC.a,.45);`);
  };
  return m;
}

export function makeInst(geo, mat, count) {
  const g = new T.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index); g.boundingSphere = geo.boundingSphere;
  const a = new T.InstancedBufferAttribute(new Float32Array(count * 4).fill(0), 4); for (let i = 0; i < count; i++) a.array[i * 4 + 3] = 1; a.setUsage(T.DynamicDrawUsage); g.setAttribute('iA', a);
  const m = new T.InstancedMesh(g, mat, count); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.iA = a; return m;
}

function studio(renderer) {
  // light box used for reflections: big soft window on top, a warm lamp strip, green bounce from the mat
  const s = new T.Scene(), box = (w, h, d, x, y, z, c, k) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); s.add(m); return m; };
  s.add(new T.Mesh(new T.SphereGeometry(40, 16, 12), new T.MeshBasicMaterial({ color: new T.Color(.26, .33, .32), side: T.BackSide })));
  box(60, .1, 60, 0, -4, 0, 0x2c8063, .75);
  box(13, .2, 9, -4, 12, 4, 0xfffaf0, 9); box(4, 11, .2, 15, 5, 2, 0xffe2b0, 5).rotation.y = -1.2; box(3, 9, .2, -15, 5, 6, 0xd8ecff, 4).rotation.y = 1.1; box(16, 3, .2, 0, 7, -16, 0xe8fff6, 2.6);
  const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .035).texture; p.dispose(); return t;
}

export function lights(scene, env, size) {
  scene.environment = env; scene.environmentIntensity = .5; scene.background = new T.Color(BG);
  const l = new T.DirectionalLight(0xfff0d8, 3.3); l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.bias = -.0004; l.shadow.normalBias = .035; l.shadow.radius = 3; l.shadow.camera.near = 1; l.shadow.camera.far = 60;
  scene.add(l, l.target);
  l.aim = (x, y, z, r) => { l.target.position.set(x, y, z); l.position.set(x - 9, y + 19, z + 9); const c = l.shadow.camera; if (Math.abs(c.right - r) > .01) { c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); } };
  l.aim(0, 0, 0, 13); return l;
}

export function matFloor(noise) {
  // silicone repair mat with a printed grid. It melts into the page colour far away.
  const u = { uZ: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, 0, 1, 1)) }, uK: { value: 0 }, uH: { value: 1 }, uC: { value: new T.Vector3(0, 0, 20) }, uE: { value: 0 }, tN: { value: noise }, uBg: { value: new T.Color().setHex(BG, T.LinearSRGBColorSpace) } };
  const m = new T.MeshStandardMaterial({ color: 0x0f5c43, roughness: .82, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec4 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz; vP=projectionMatrix*viewMatrix*vec4(vW,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; varying vec4 vP; uniform vec4 uZ[4]; uniform float uK,uH,uE; uniform vec3 uC,uBg; uniform sampler2D tN;
float ln(vec2 p,float s,float w){ vec2 g=abs(fract(p/s-.5)-.5)*s; vec2 d=fwidth(p)*1.1+w; vec2 a=1.-smoothstep(d*.4,d,g); return max(a.x,a.y)*clamp(w*5./max(fwidth(p.x),fwidth(p.y)),0.,1.); }
float rr(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }`)
      .replace('#include <map_fragment>', `vec2 p=vW.xz; float n=texture2D(tN,p*.09).g, n2=texture2D(tN,p*.61).b;
diffuseColor.rgb*=.9+.2*n; diffuseColor.rgb*=.965+.07*n2;
float L=ln(p,1.,.010)*.035+ln(p,5.,.016)*.10;
float z=0.; for(int i=0;i<4;i++){ float d=rr(p-uZ[i].xy,uZ[i].zw,.5); float f=fwidth(d); z=max(z,1.-smoothstep(.03,.03+f*1.5,abs(d))); }
L=max(L,z*uK*.8);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.85,.7),L);`)
      .replace('#include <aomap_fragment>', 'float h=exp(-dot(p*vec2(.15,.2),p*vec2(.15,.2)))*uH; float ao=1.-.9*h; reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao; reflectedLight.directDiffuse*=1.-.35*h;')
      .replace('#include <dithering_fragment>', 'float fd=smoothstep(uC.z*.55,uC.z*1.35,length(vW.xz-uC.xy)); fd=max(fd,uE*smoothstep(.6,.98,length(vP.xy/vP.w))); gl_FragColor.rgb=mix(gl_FragColor.rgb,uBg,fd);');
  };
  const f = new T.Mesh(new T.PlaneGeometry(260, 260), m); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; f.u = u; return f;
}

export function makeRenderer(canvas, tier) {
  const r = new T.WebGLRenderer({ canvas, antialias: tier > 0, alpha: false, powerPreference: 'high-performance', stencil: false });
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.setClearColor(BG);
  return r;
}
export function commons(renderer, atlasImg) {
  const atlas = new T.Texture(atlasImg); atlas.colorSpace = T.SRGBColorSpace; atlas.flipY = false; atlas.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); atlas.needsUpdate = true;
  const noise = noiseTex(); return { atlas, noise, env: studio(renderer), junk: junkMaterial(atlas, noise) };
}

// draws a logo of any shape inside a square, without stretching it
export function putLogo(g, im, x, y, s) { const w = im.naturalWidth || 1, h = im.naturalHeight || 1, k = s / Math.max(w, h); g.drawImage(im, x + (s - w * k) / 2, y + (s - h * k) / 2, w * k, h * k); }
