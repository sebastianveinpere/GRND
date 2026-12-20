# GRND

A personal health app: calories and macros, weight, workouts, daily plan, history, goals, wishlist and a vision board.

- Works offline and installs to your phone's home screen (PWA).
- No account and no server: all data is stored on the phone, in the browser's local storage. Use **Settings → Back up now** to save a backup file.
- Plain HTML, CSS and JavaScript. No build step.

## Install on your phone

1. Open the GitHub Pages link in **Safari** (iPhone) or **Chrome** (Android).
2. iPhone: tap **Share → Add to Home Screen**. Android: tap **⋮ → Install app**.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Updating

Phones load the newest version whenever they are online. If you change the list of files, update `FILES` in `sw.js` and bump `VERSION`.
