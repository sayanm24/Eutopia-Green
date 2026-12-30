// node tools/sections.mjs out.png WxH [cols] : every section below the story
import { chromium } from 'playwright'; import { serve, CR, ARGS } from './shoot.mjs'; import { execFileSync } from 'child_process';
const [, , out, dim, cols = '3', q = ''] = process.argv, [w, h] = dim.split('x').map(Number), sv = await serve(), mob = w < 700 || h < 480;
const b = await chromium.launch({ executablePath: CR, args: ARGS }), c = await b.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob }), pg = await c.newPage(); pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('response', (r) => r.status() > 399 && console.log(r.status(), r.url()));
await pg.goto(sv.url + '?hold=1' + q); await pg.waitForFunction(() => window.__eg, null, { timeout: 60000 }); await pg.evaluate(() => { __eg.still(0); document.documentElement.classList.remove('loading'); document.getElementById('world').classList.add('on'); });
const f = []; const snap = async (n) => { const p = `/tmp/sec${process.pid}_${n}.png`; await pg.screenshot({ path: p, animations: 'disabled' }); f.push(p); };
const ys = await pg.evaluate(() => { const s = document.querySelector('.waste').getBoundingClientRect().top + scrollY, e = document.documentElement.scrollHeight - innerHeight, o = []; for (let y = s; y < e; y += innerHeight * .92) o.push(y); o.push(e); return o; });
for (const k of ['laptop', 'desktop', 'paper', 'plastic', 'metal', 'paper', 'phone']) await pg.evaluate((k) => document.querySelector(`[data-k=${k}] [data-d="1"]`).click(), k);
for (let i = 0; i < ys.length; i++) { await pg.evaluate((y) => window.scrollTo(0, y), ys[i]); await pg.waitForTimeout(120); if (await pg.evaluate(() => { const r = document.getElementById('crate').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; })) await pg.evaluate(() => { __eg.crateStill(140); }); if (i === 0) await pg.waitForTimeout(3300); await snap(i); }
console.log('overflow x', await pg.evaluate(() => [document.documentElement.scrollWidth, innerWidth])); await b.close(); sv.close();
execFileSync('python3', ['-c', `
import sys
from PIL import Image
f=sys.argv[3:];c=int(sys.argv[2]);I=[Image.open(x).convert('RGB') for x in f];w,h=I[0].size;r=(len(I)+c-1)//c
s=min(1,2000/(w*c));o=Image.new('RGB',(int(w*s)*c+4*c,int(h*s)*r+4*r),(255,0,255))
for i,m in enumerate(I): o.paste(m.resize((int(w*s),int(h*s))),(i%c*(int(w*s)+4),i//c*(int(h*s)+4)))
o.save(sys.argv[1])`, out, cols, ...f]);
