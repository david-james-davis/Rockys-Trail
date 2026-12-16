# Rocky's Trail

A public, mobile-friendly puppy training planner. Records are saved in the current browser's local storage, without an account or server. Data does not sync between devices, can be cleared with browser storage, and is visible to anyone with access to the browser. The site needs an internet connection to load.

Use `npm ci` and `npm run build:pages` to build the static site. The included GitHub Actions workflow publishes `dist` to GitHub Pages when pushed to main. Configure the Pages publishing source as GitHub Actions in repository settings. For Android, open the site in Chrome and choose Add to Home screen from its menu.

This project is independent of the earlier private ChatGPT Site. Existing records from that Site are not migrated automatically.
