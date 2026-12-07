# RCM Music Quest

An iPad-friendly web app for **RCM Level 6 Theory** (24-week project plan + checklist + quiz arcade) and **Level 7 Sight-Reading & Playback** (*Four Star* 12-month track).

## Live App (GitHub Pages)

- **Live URL:** `https://edwinyu2005.github.io/rcm-theory-prep/`
- **Deploy workflow:** Pushing to `main` runs `.github/workflows/deploy.yml` (runs `node tests/verify.mjs` and publishes static assets to GitHub Pages via GitHub Actions).
- In your GitHub repo **Settings → Pages**, make sure **Source** is set to **GitHub Actions**.
- Open the live URL in **iPad Safari** and tap **Share → Add to Home Screen**.

> **Note:** On GitHub Pages, progress saves automatically in the iPad's browser (`localStorage`). Use **Export / Import JSON** in the **Status** tab to back up or transfer progress between devices.

## Run Locally on Mac + Home Wi-Fi Sync

1. Double-click `start.command` (or run `node server.mjs`).
2. Open `http://localhost:8787` on your Mac, or the printed `http://192.168.x.x:8787` URL on iPad Safari.
3. Progress automatically syncs between Mac and iPad via `progress.json`.
