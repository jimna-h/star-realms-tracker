# Star Realms Tracker

A touch-first two-player Authority, Trade, and Combat tracker for Star Realms.

## Run locally

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Do not open `index.html` directly; the React modules need to be served by Vite.

## GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and deploys `main`. Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The tracker will be at `https://jimna-h.github.io/star-realms-tracker/` after deployment.

The manifest has its own app ID and path scope, Authority icons, and standalone display mode. The service worker caches the app shell and same-origin assets for offline play after a visit.
