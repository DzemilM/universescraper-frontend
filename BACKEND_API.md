# UniverseScrape – backend API contract (for the frontend)
This file describes the **backend** this frontend talks to. The backend lives in a
separate repository and is maintained by another developer — do not try to change it
from here. If something in this contract seems wrong or missing, ask the backend
developer instead of working around it.
## Where the API is
| Environment | Base URL |
|---|---|
| Production | `https://api.universescrape.com` |
| Interactive docs (Swagger) | `https://api.universescrape.com/docs` |
| OpenAPI schema | `https://api.universescrape.com/openapi.json` |
| Local backend (optional) | `http://localhost:8000` |
**Never hardcode the base URL.** Read it from an environment variable:
```
VITE_API_URL=https://api.universescrape.com
```
Use `import.meta.env.VITE_API_URL` in code, and add `VITE_API_URL=` to the
frontend's `.env.example`.
## CORS
The backend only accepts browser requests from origins on its allow-list. Allowed today:
- `http://localhost:5173` (Vite dev server, default port)
When the frontend gets a deployed address (e.g. `https://<project>.vercel.app` or
`https://universescrape.com`), the backend developer must add it to the allow-list.
A `CORS error` in the browser console almost always means the origin is not on the list
yet — it is not a bug in the frontend code.
## Authentication flow
1. **Sign up** – `POST /signup` (JSON). The account is created **unverified**.
2. **Verify email** – the user gets an email with a link to `GET /verify?token=...`.
   Until then, login returns **403**.
3. **Log in** – `POST /login` (**form data**, not JSON). Returns a JWT access token.
4. **Call protected endpoints** with the header
   `Authorization: Bearer <access_token>`.
5. The access token **expires after 30 minutes** and there is **no refresh token**.
   On any **401** from a protected endpoint, clear the stored token and send the user
   to the login page.
## Endpoints
All error responses have the shape `{"detail": "<message>"}`. Validation errors (422)
from FastAPI have `detail` as a list of field errors.
### `POST /signup`
JSON body:
```json
{ "username": "jane_doe", "email": "jane@example.com", "password": "at-least-8-chars" }
```
- `username`: 3–30 characters, only letters, digits and `_`
- `email`: valid email address
- `password`: 8–128 characters
| Status | Meaning |
|---|---|
| 200 | `{"message": "Check your email to verify your account"}` — show a "check your inbox" screen |
| 400 | `Username already exists` |
| 422 | validation error (bad username/email/password format) |
The same 200 message is returned when the **email** is already registered (on purpose,
so the API does not reveal which emails exist). Show the same "check your inbox" screen.
### `GET /verify?token=<token>`
Opened from the email link. Returns `{"message": "Email verified"}` (200) or
`400 Invalid or expired verification link`. Opening the same link twice is fine (200).
The link currently points straight at the API, so the user sees JSON. A future change
may redirect it to a frontend page — coordinate with the backend developer if you want
a `/verified` page.
### `POST /resend-verification`
JSON body: `{ "email": "jane@example.com" }`.
Always returns 200 `{"message": "If that account needs verification, a new link was sent"}`.
Offer this as a "Resend email" button on the "check your inbox" and 403 screens.
### `POST /login`
**Form data** (`application/x-www-form-urlencoded`), OAuth2 password flow:
```
username=jane_doe&password=at-least-8-chars
```
| Status | Meaning |
|---|---|
| 200 | `{"access_token": "<jwt>", "token_type": "bearer"}` |
| 401 | `Invalid username or password` |
| 403 | `Email is not verified` — show "verify your email" + resend button |
### `POST /auth/google`
JSON body: `{ "token": "<Google ID token>" }` — the ID token from Google Sign-In
(Google Identity Services). Returns the same `{"access_token", "token_type"}` as login.
Errors: `401 Invalid Google token`, `400 Google email is not verified`,
`500 Google login is not configured`.
**Status: not enabled in production yet** (needs a Google OAuth client ID on both sides).
Agree on the client ID with the backend developer before building this.
### `GET /scrape?url=<url>&output=json|html` (protected)
Header: `Authorization: Bearer <access_token>`.
- `url`: must start with `http://` or `https://`
- `output`: `json` (default) or `html`
Responses:
- `output=json` → `200` with **JSON whose shape depends on the site**: an object for
  supported sites (for example a book: `title`, `UPC`, `price`, `tax`, `in_stock`), or a
  list of JSON-LD objects for other sites. Render it generically (e.g. a key/value view
  or formatted JSON), do not assume fixed fields.
- `output=html`, or a site with nothing structured → `200` with `text/html`
  (the raw page). Check the `Content-Type` header before parsing.
| Status | Meaning |
|---|---|
| 400 | URL must start with http(s), or the URL is not allowed (internal/private addresses are blocked) |
| 401 | missing/expired token → go to login |
| 404 | `No data found.` |
| 422 | `Page structure not recognised.` |
| 429 | rate limit (see below) |
| 502 | `Failed to fetch the page.` (target site down or blocking) |
Scraping can take several seconds — show a loading state and disable the submit button
while a request is running.
## Rate limits (per IP address)
| Endpoint | Limit |
|---|---|
| `POST /login` | 5 per minute |
| `POST /signup` | 5 per hour |
| `POST /resend-verification` | 3 per hour |
| `GET /verify` | 10 per minute |
| `POST /auth/google` | 10 per minute |
| `GET /scrape` | 30 per minute |
Exceeding a limit returns **429**. Show a friendly "Too many attempts, try again in a
minute" message instead of a generic error.
## Deployment (frontend)
- The frontend is deployed separately from the backend, e.g. on **Vercel** or
  **Netlify**, connected to the frontend's own GitHub repository.
- Set `VITE_API_URL=https://api.universescrape.com` in the hosting provider's
  environment variables (Production).
- Target domain: `https://universescrape.com` (and `www`). The domain is managed by the
  backend developer: send them the DNS records the hosting provider asks for, and the
  final frontend origin so it can be added to CORS.
## Current limitations to keep in mind
- Verification emails may still be printed to the server log instead of being sent
  while the email provider is being set up — ask the backend developer for the link if
  you are testing sign-up on production.
- There is no "forgot password" endpoint yet.
- There is no logout endpoint: logging out = deleting the stored token on the client.

---
# Changes on 2026-12-06 (from the backend developer)
## 1. Email verification moved to the frontend
- The verification email links to `https://www.universescrape.com/verify-email?token=<token>`.
- The `/verify-email` page calls `POST /verify` with JSON `{ "token": "<token>" }`.
  - 200 `{"message": "Email verified"}` → show "Email verified, please sign in" + link to `/login`
  - 400 `Invalid or expired verification link` → offer the resend-verification form
- `GET /verify?token=...` no longer exists (405). Calling `POST /verify` twice is fine (200).
- It does not log the user in, on purpose: a forwarded link must not give access to the account.
## 2. Forgot / reset password
- `POST /forgot-password` `{ "email": "..." }` → always 200 `{"message": "If that email is registered, a reset link was sent"}`.
  The email links to `https://www.universescrape.com/reset-password?token=<token>`.
- `POST /reset-password` `{ "token": "...", "new_password": "8–128 chars" }`
  - 200 `{"message": "Password has been reset"}` → success + link to `/login`
  - 400 `Invalid or expired reset link` → offer a new link (`/forgot-password`)
  - 422 `new_password` too short/long
- The link is valid for 30 minutes and works once. A successful reset also marks the email as verified.
## 3. Rate limits for the new endpoints (per IP)
| Endpoint | Limit |
|---|---|
| `POST /forgot-password` | 3 per hour |
| `POST /reset-password` | 5 per minute |
Exceeding a limit returns 429 → "Too many attempts, try again later".
