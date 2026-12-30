# Star Realms Tracker

A small two-player Authority, Trade, and Combat tracker designed for a phone between players.

## Run locally

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Opening `index.html` directly will show a blank page because the React app needs Vite to serve its modules.

## Publish on GitHub Pages

The included GitHub Actions workflow builds and deploys the site on every push to `main`. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. After the first successful workflow, the tracker will be available at `https://jimna-h.github.io/star-realms-tracker/`.

The Vite base path is configured for this repository, and the image assets are bundled with the app for Pages.
