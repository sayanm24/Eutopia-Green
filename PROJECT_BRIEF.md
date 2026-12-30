# Eutopia Green site: Brief
## What it is
One-page site for Eutopia Green (Pitch It Up, team of Debanjan Roy and Sayan Mahata). Plain HTML/CSS/JS + three.js, no framework, no backend.
## How to run
`start.bat` (localhost:5178). Deploy the `site` folder. Rebuild after editing `src/`: `npm install && npm run build`.
## Key files
- `site/config.js`: logo, e-waste figure, example prices, WhatsApp, email, Firebase
- `site/index.html`, `site/css/style.css`: words and look
- `src/story.js`: scroll story, everything is a function of t (0 to 9); camera shots in `SH`
- `src/world.js`: model loading, materials, light, mat floor
- `src/crate.js`: crate physics in the form. `src/form.js`: validation, ticket, board. `src/line.js`: the waiting line (Firestore numbers, cart and crates)
- `src/page.js`: monitors, slider card, deal bars. `src/main.js`: loader, scroll, quality, fallbacks
- `tools/`: Blender models, heap physics, tests (`test.mjs`)
## Status
- [x] Loader, 9-step story, sections, form, fallbacks, tests in Chrome 158, Chrome 89, Firefox 162, WebKitGTK
- [x] 29 Dec: fonts Shrikhand + Baloo 2; form is now a waiting line; Hindi items (flour sack, tea tin, newspaper, notebook, carton)
- [ ] Open the line: Firebase steps in README, rules not yet tried on a real project
- [ ] Real check on an RTX 3050 PC and real Android phones
- [ ] Own logo (he is making it)
- [ ] 29% or 17% for e-waste (config.js)
## Next steps
Test on real devices, fill config.js, deploy to Vercel (root `vercel.json` serves `site`, no build), privacy note + legal check before launch.
## Gotchas
- Colours: mat green #0e6b4f must match in style.css and `BG` in world.js, the floor fades into it
- `?hold=1` adds `window.__eg` for tests; `?static` shows the picture version
- Weak devices drop resolution by themselves, then freeze shadows. No WebGL or "reduce motion" = pictures from `assets/stills` (remake with `tools/stills.mjs`)
- Every number on the page that is an assumption is labelled as an example. Keep it so.
