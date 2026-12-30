// Pictures for browsers without WebGL and for people who ask for less motion
import { chromium } from 'playwright'; import { serve, CR, ARGS } from './shoot.mjs'; import fs from 'fs';
const sv = await serve(), b = await chromium.launch({ executablePath: CR, args: ARGS }), pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); await pg.goto(sv.url + '?hold=1'); await pg.waitForFunction(() => window.__eg, null, { timeout: 60000 });
await pg.addStyleTag({ content: 'header,.ui,#shake,#loader,.stage::after,.stage::before{display:none!important}#world{opacity:1!important;transition:none!important}' });
await pg.evaluate(() => { document.documentElement.classList.remove('loading'); for (let i = 0; i < 9; i++) __eg.S.shotRect(i, [.04, .06, .96, .92]); });
for (const [i, t] of [0, 1.2, 2.2, 3.3, 4.6, 5.45, 6.45, 7.75, 8.75].entries()) { await pg.evaluate((t) => __eg.still(t), t); await pg.screenshot({ path: `/tmp/b${i}.png` }); }
await pg.evaluate(() => { document.getElementById('pickup').scrollIntoView(); }); for (const k of ['laptop', 'desktop', 'paper', 'plastic', 'metal', 'phone']) await pg.evaluate((k) => __eg.crate.add(k), k); await pg.evaluate(() => { __eg.crateStill(160); }); await pg.locator('#crate').screenshot({ path: '/tmp/crate.png' });
await b.close(); sv.close();
