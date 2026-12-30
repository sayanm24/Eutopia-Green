// node tools/shoot.mjs out.png WxH t1,t2,... [cols] [query]
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
export const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
export const serve = (root = 'site', port = 0) => new Promise((ok) => { const s = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); } }); }).listen(port, '127.0.0.1', () => ok({ url: 'http://127.0.0.1:' + s.address().port + '/', close: () => s.close() })); });
export const CR = process.env.CHROME || '/home/user/br/cr158/chromium', ARGS = ['--no-sandbox', '--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--hide-scrollbars'];
if ((process.argv[1]||'').endsWith('shoot.mjs')) {
  const [, , out, dim, ts, cols = '3', extra = ''] = process.argv, [w, h] = dim.split('x').map(Number), list = ts.split(','), sv = await serve(), files = [];
  const b = await chromium.launch({ executablePath: CR, args: ARGS }), mob = w < 700 || h < 480; const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: mob, hasTouch: mob });
  const t0 = Date.now(), pg = await c.newPage(); pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !/KHR_parallel|GPU stall/.test(m.text()))) console.log(m.type(), m.text().slice(0, 400)); });
  await pg.goto(sv.url + '?hold=1&' + extra); await pg.waitForFunction(() => window.__eg, null, { timeout: 60000 }); await pg.evaluate(() => { __eg.still(0); document.documentElement.classList.remove('loading'); document.getElementById('world').classList.add('on'); }); console.log('boot', Date.now() - t0);
  for (let i = 0; i < list.length; i++) { const [t, x, y] = list[i].split(':').map(Number); const inf = await pg.evaluate(([t, x, y]) => { const q = __eg.still(t, x, y); return [q.calls, q.triangles]; }, [t, x, y]); if (!i) console.log('draw calls, tris', inf); const f = `/tmp/s${process.pid}_${i}.png`; await pg.screenshot({ path: f, animations: 'disabled' }); files[i] = f; }
  await b.close(); sv.close(); execFileSync('python3', ['-c', `
import sys
from PIL import Image
f=sys.argv[3:];c=int(sys.argv[2]);I=[Image.open(x).convert('RGB') for x in f];w,h=I[0].size;r=(len(I)+c-1)//c
s=min(1,2000/(w*c));o=Image.new('RGB',(int(w*s)*c,int(h*s)*r))
for i,m in enumerate(I): o.paste(m.resize((int(w*s),int(h*s))),(i%c*int(w*s),i//c*int(h*s)))
o.save(sys.argv[1])`, out, cols, ...files]); files.forEach((f) => fs.unlinkSync(f)); console.log('done', (Date.now() - t0) / 1000 | 0, 's');
}
