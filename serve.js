// Tiny local server for start.bat. Opens http://localhost:5178 with the site folder.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { exec } = require('child_process');
const root = path.join(__dirname, 'site'), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
let port = 5178;
const s = http.createServer((q, r) => {
  let p; try { p = path.normalize(path.join(root, decodeURIComponent(q.url.split('?')[0]))); } catch (e) { r.writeHead(400); return r.end(); }
  if (p !== root && !p.startsWith(root + path.sep)) { r.writeHead(403); return r.end(); }
  fs.stat(p, (e, st) => { if (!e && st.isDirectory()) p = path.join(p, 'index.html'); fs.readFile(p, (e2, b) => { if (e2) { r.writeHead(404); return r.end('Not found'); } r.writeHead(200, { 'Content-Type': T[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(b); }); });
});
s.on('error', (e) => { if (e.code === 'EADDRINUSE') s.listen(++port); else throw e; });
s.on('listening', () => {
  const url = 'http://localhost:' + port; console.log('\n  Eutopia Green is open at ' + url);
  Object.values(os.networkInterfaces()).flat().filter((i) => i && i.family === 'IPv4' && !i.internal).forEach((i) => console.log('  On your phone (same Wi-Fi):  http://' + i.address + ':' + port));
  console.log('\n  Close this window to stop.\n'); if (!process.env.NO_OPEN) exec(process.platform === 'win32' ? 'start "" ' + url : process.platform === 'darwin' ? 'open ' + url : 'xdg-open ' + url, () => {});
});
s.listen(port);
