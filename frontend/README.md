# ZONE APP — Frontend

ZONE APP is the client-facing photography portal for Power Zone Studio.

## Files
- `index.html` — responsive client portal interface
- `style.css` — desktop, Android and iOS responsive styling
- `script.js` — navigation, gallery search/sort and photo lightbox
- `manifest.webmanifest` — installable PWA metadata
- `service-worker.js` — basic offline caching for the frontend shell
- `assets/` — supplied reference image assets and app icon

## Run locally
Serve this folder with a local HTTP server (for example, `python -m http.server 8000`) and open `http://localhost:8000`. Service workers and PWA installation require HTTPS or localhost.

## Current stage
The frontend preview is responsive and installable as a PWA where supported. Gallery images are supplied design-reference assets, not authenticated client delivery files. Login, client-specific galleries, server storage, payments, order records and support submission require the backend/API integration stage. No real payments are collected in this preview.
