# Xmasgames

A free 3D Christmas village built with React, Three.js and Vite. Walk around the village and play five
mini-games: Decorate the Tree, Deliver the Presents, Snowball Toss, Gift Match and Build a Snowman.
A portal leads to a second world, Candy Cane Grove.

## Run locally

```bash
npm install
npm run dev
```

The dev server runs on http://localhost:3000.

## Deploy to GitHub Pages

GitHub Pages must serve the **built** site, not the source files — opening the raw `index.html` from the
repository shows a blank page because the browser cannot run `.jsx` files.

1. Push to `main`.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The `Deploy to GitHub Pages` workflow (`.github/workflows/deploy.yml`) builds the app with
   `npm run build` and publishes `dist/`.

Asset URLs are relative (`base: './'` in `vite.config.js`), so the site works from
`https://<user>.github.io/<repo>/` as well as from a custom domain.

To check the production build locally:

```bash
npm run build
npm run preview
```
