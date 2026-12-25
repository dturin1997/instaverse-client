# Instaverse client

React single-page application for reading, sharing and editing photo stories. Use Node 22.12+ or 24 and npm. Start the Instaverse API first.

```sh
npm ci
cp .env.example .env.local
npm start
```

Open http://localhost:3000. Set VITE_API_URL to the API origin without a trailing path. With no override, https://instaverse.djturin.dev uses https://instaverse-server-production.up.railway.app. Other origins use same-origin routing. Vite also accepts the previous REACT_APP_BASE_URL setting and embeds this value during the build. Keep secrets out of client configuration.

## Development

App manages the session and routes. Home owns the feed and edit selection. Forms own draft state. The API module handles requests, errors and session expiration. CSS switches the grid to one column below 768px without remounting forms.

Run `npm test` and `npm run build`. Serve the build directory with navigation fallback to index.html for /authform. Route /user and /stories to the API first when sharing an origin.

Before release, test / and /authform on iOS in portrait and landscape. Check widths 320, 430, 431, 440, 767 and 768. Rotate with a draft open. Try an offline save, retry, like, edit and delete. Confirm a second account cannot edit the first account's posts.
