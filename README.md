# C4 Advent Calendar - mock site

Static site, no build step.

## Put it on GitHub Pages
1. Create a repo, upload everything in this folder to the root (index.html must be at the top level).
2. Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Your URL will be https://<username>.github.io/<repo>/
4. Open https://<username>.github.io/<repo>/qr.html to download the QR code (PNG or SVG). It encodes the site's own address automatically.

## Edit
- Flavors: `DOORS` array at the top of js/main.js
- Buy button links: search index.html for c4energy.com
- Colors: CSS variables at the top of css/style.css
