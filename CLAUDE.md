# demanasrawt.com

Personal site + small browser tools, hosted on Cloudflare (Workers with static assets).
Used mostly on iPad (often with Apple Pencil) and phone, installed as one home-screen web app.

## Deploy
- `npx wrangler deploy` from this folder. Live at https://demanasrawt.com (and www).
- `wrangler.jsonc` serves this folder as static assets; `worker/index.js` runs first only for `/jobs/*`.
- Files that must never be public go in `.assetsignore` (CLAUDE.md, wrangler.jsonc, worker/, git files).
- After deploying, check the live URL; commit to git with a short message, then `git push` (public repo
  github.com/demanas/demanasrawt, branch main only; commits use the owner's GitHub noreply address, set in this
  repo's git config. The private jobs/ page is gitignored and was removed from history: never commit it.)

## Layout
| Path | What |
|---|---|
| `index.html` | home: "about me" + "my apps:" list on the left, info box on the right (hover/tap shows it) |
| `transparent/` | **transparency**: removes an image's background (in-browser AI, @imgly/background-removal) |
| `threshold/` | **threshold**: pure black/white with global + per-area thresholds, black/white pencils, eraser, split view, undo |
| `create/` | **create**: 3d modelling (trace a picture, build with zsphere-style shapes, sculpt; glb/obj/stl export). Built on the test site: change it there, then copy `create/index.html` over (set apple-mobile-web-app-title back to "apps") |
| `jobs/` | private job-search page, password-protected by `worker/index.js` (JOBS_PASSWORD secret) |
| `manifest.json`, `icon-*.png` | the single installable app ("apps") |

## Style rules (from the user)
- Everything lowercase: names, descriptions, buttons, titles.
- Home page: plain black, Exo 2 font, no effects, no extra characters/symbols.
- App names on the home page: the clickable area is only the text.
- One home-screen app for everything: every page carries the same manifest/apple meta tags (title "apps");
  never give a tool its own manifest or icon. New tools get an entry in the `apps` list in `index.html`.
- Tools: dark UI, big touch targets, visible icons, works with Apple Pencil (pen draws, fingers pan/zoom).
- iPad saving: offer a share button (Photos/Files) alongside download.

## Test site
Work-in-progress apps live on the private test site, https://test.demanasrawt.com (folder
`C:\Users\deman\sites\demanasrawt-test`, password-protected). Only finished apps get copied here.

## History (newest first)

- 2026-12-08: **create** moved here from the test site (the test site keeps its copy for new work).
- 2026-11-30: **model** moved off the live site to the private test site (owner: results look bad).
- 2026-11-30: added **model** app. Home: "about me" item at top (text from user's resume + interests),
  app links sized to their text, all lowercase, plain descriptions.
- 2026-11-27: tried PS3-style, hologram and 3D spaceship home pages; user rejected them and went back to the
  simple black page (old versions are in git history, tag `holo-home`).
- 2026-11-27: threshold: selection with marching ants, multi-stroke lasso closed by tapping the start point,
  per-line undo, pencils clip to the selection, done button, two-finger tap undo, split view (cycles direction),
  collapsible sliders.
- 2026-11-27: site created: domain on Cloudflare, transparency + threshold apps, single installable app.

Keep this history updated after each change to the site.
