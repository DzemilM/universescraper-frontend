# UniverseScrape — Frontend

Paste a link and get the page back as structured JSON or as the full HTML.

**Live:** https://www.universescrape.com

![Front page](docs/screenshots/front-page.png)

![Sign in](docs/screenshots/sign-in.png)

![Scraper, JSON view](docs/screenshots/scraper-json.png)

![Scraper, Preview view](docs/screenshots/scraper-preview.png)

This is the frontend, built with Svelte 5 + Vite. The backend (FastAPI) lives in a
separate repository; how the two talk is described in [BACKEND_API.md](BACKEND_API.md).

## Run it locally

1. Install the packages:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env` and fill it in:
   ```
   VITE_API_URL=https://api.universescrape.com
   VITE_GOOGLE_CLIENT_ID=<the Google Client ID>
   ```
   - `VITE_API_URL` is required: without it the app stops with an error.
     Use `http://localhost:8000` to work against a backend running on your own machine.
   - `VITE_GOOGLE_CLIENT_ID` is optional: leave it empty to hide the Google button.
   - Both values end up in the public website code, so never put a secret in a `VITE_` setting.
3. Start the dev server:
   ```
   npm run dev
   ```
   Then open http://localhost:5173 (the backend only accepts this address locally).

Restart `npm run dev` after changing `.env`.

## Scripts

- `npm run dev` — dev server with hot reload
- `npm run build` — production build into `dist/`
- `npm run preview` — serve the production build locally
- `npm run check` — check the Svelte code for problems (accessibility, unused CSS, etc.)

## Pages

| Address | Page |
|---|---|
| `/` | Front page (signed-in visitors go straight to the scraper) |
| `/signup` | Create an account (username, email, password) |
| `/verify-email` | Opened from the sign-up email; confirms the email |
| `/login` | Sign in, or continue with Google |
| `/forgot-password`, `/reset-password` | Ask for a reset link, then choose a new password |
| `/scraper` | The scraper (needs a valid login) |
| `/terms`, `/privacy` | Legal pages |
| anything else | "This page doesn't exist" |

Routing is a simple switch on the address in `src/App.svelte`.

## Folders

- `src/pages/` — one folder per page
- `src/lib/api/` — everything that talks to the backend (`auth.js`, `scraper.js`),
  the backend address (`config.js`) and turning failed replies into messages (`errors.js`)
- `src/lib/components/` — shared pieces: logo, theme switch, Google button, resend-email box
- `src/lib/` — form checks (`validation.js`), login-token expiry check (`token.js`),
  owner name and contact email for the legal pages (`site.js`)
- `public/` — files served as they are: icons, link-preview image, `robots.txt`, sitemap
- `legacy/` — the original HTML/CSS/JS sign-in page, kept for reference

Style files are plain `.css` imported by each page and load globally, so start every rule of a
page with its own root class (for example `.landing …`) to keep it from affecting other pages.

## Deploy

The site is on **Vercel**, connected to this repository: every push to `main` goes live in
about 15 seconds. Vercel needs the same two settings as `.env` under
**Settings → Environment Variables**. `vercel.json` sends every address to the app, so
pages like `/login` also work when opened directly.

The domain `universescrape.com` is managed by the backend developer. A new frontend address
must be added to the backend's allowed origins (CORS), or the browser blocks its requests.
