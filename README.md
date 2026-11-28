# RELAY — Richmond youth support, reconnected

**No wrong door. No cold handoff.** A mobile-first demo built by Team Hamilton for Appertain 2026.
Judges scan the QR on our slide and tap through in about 60 seconds.

Live: https://refrigerating.github.io/relay-richmond/ (QR: `?src=qr`)

> Demo with sample data. All people and programs are fictional; real Richmond venues appear as locations only.
> No backend, no login, no tracking. Nothing anyone types is stored or sent (only the language choice is kept in `localStorage`).

## What's inside

| Route | Screen |
|---|---|
| `#/` | Landing / judge mode: three persona stories + explore links (`?src=qr` shows "Welcome, judges") |
| `#/story/{linh,sameer,leo}/1` | Guided 3–4 step stories ending in a "Connected" card |
| `#/youth/find` · `qualify` · `talk` · `me` | Youth app: filters + `.ics` export, 4-question pre-check, peer navigators, saved/pulse/vote |
| `#/worker` · `#/worker/:id` | Handoff tracker: caseload, 6-week overlap timeline, confirm unlocks at 3/3 meetings |
| `#/city` | Access funnel (biggest drop in coral), neighbourhood bars (case Exhibit 1), KPI targets |
| `#/about` | How it works, people first, privacy, credits |

Languages: English, 繁體中文, 简体中文, ਪੰਜਾਬੀ, Tagalog (demo translations).
Installable PWA; works offline after the first load.

Stack: Vite + React + TypeScript + Tailwind v4 + React Router (hash routing) + vite-plugin-pwa + lucide-react.

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build in dist/
```

## QA

```bash
node scripts/qa.mjs            # click-through at 390x844 and 360x800, all languages, offline; 2x screenshots to ../screenshots
node scripts/qa.mjs --no-shots # same checks, no screenshots
node scripts/lighthouse.mjs    # Lighthouse mobile on the local build (or pass a URL)
node scripts/icons.mjs         # regenerate PWA icons from public/icon.svg
```

## Redeploy

Push to `main`. The GitHub Action in `.github/workflows/deploy.yml` builds and publishes to GitHub Pages.
After a URL change, regenerate the QR code: `node scripts/qr.mjs <url>`.
