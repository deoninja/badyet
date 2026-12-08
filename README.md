# Badyet

An offline-first budget and expense tracker. Everything is stored locally on the device — no
accounts and no backend. Data leaves the device only if you turn on **optional Google Drive
backup**, which writes to your own Drive.

Developed by **Deo Trinidad** · **v1.1.0**

- Store-ready legal pages: [`/terms`](public/terms.html) and [`/privacy`](public/privacy.html)

## Features

- **Setup** — set take-home pay per paycheck, pay frequency (weekly, every 2 weeks, twice a month,
  or monthly), currency, and budget method.
- **Dashboard** — see income, spending, remaining balance, allocation split, and recent activity
  for the current pay period.
- **Budget breakdown** — group categories by needs, wants, savings, donations, and other, with
  optional per-category caps that reset every pay period.
- **Add expense** — pick a category, enter an amount, choose a date with the themed calendar, and
  add an optional note.
- **Savings goals** — track targets, deadlines, and contributions with progress bars.
- **History** — filter expenses by category and date range, then delete entries.
- **Installable PWA** — works offline after the first load, can be added to the home screen, and
  shows a one-time install prompt on the first visit.
- **Optional Google Drive backup** — save a single `badyet-backup.json` file to your own Drive app
  data folder and restore it on another device. Off by default; the browser talks to Google
  directly, with no Badyet server.

## Budget methods

| Method              | Allocation                                    |
| ------------------- | --------------------------------------------- |
| 50/30/20 (default)  | 50% needs, 30% wants, 20% savings             |
| Zero-Based          | Allocate every peso until the plan equals income |
| Envelope            | Category caps drive the plan                  |
| Pay Yourself First  | Save a percentage first, then split the rest  |
| 70/20/10            | 70% spending, 20% savings, 10% donations      |
| 60/20/20            | 60% spending, 20% savings, 20% other          |

## Legal pages for app stores

Terms & Conditions and the Privacy Policy exist in two forms:

| Where          | How to reach it                                                     |
| -------------- | ------------------------------------------------------------------- |
| Inside the app | Sidebar footer **Terms & Privacy**, or Setup → Privacy              |
| Public URL     | `/terms` and `/privacy` (also `/terms.html`, `/privacy.html`)        |

`public/terms.html` and `public/privacy.html` are self-contained, zero-JavaScript pages so they
render on any static host and can be pasted straight into the App Store and Play Store listing
fields. `vercel.json` serves them at the clean URLs too, and the service worker never intercepts
them. After deploying, use:

```text
https://<your-domain>/terms
https://<your-domain>/privacy
```

The pages are dated and versioned (`Effective December 8, 2026 · Badyet v1.1.0`) — bumped in
`package.json`, `src/screens/Legal.tsx`, `src/screens/Setup.tsx`, `src/components/Layout.tsx` and
both HTML files. The copyright year is generated at runtime, so it never goes stale.

## Tech stack

- React 19 + TypeScript
- Vite 8
- `vite-plugin-pwa` (Workbox service worker)
- IndexedDB with a localStorage fallback
- Google Identity Services token client + Drive REST API v3 (optional backup)
- Fraunces and Instrument Sans variable fonts
- Vitest for unit tests

## Getting started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Scripts

| Command             | Description                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the development server         |
| `npm run build`     | Typecheck and build for production   |
| `npm run preview`   | Preview the production build         |
| `npm test`          | Run the unit tests                   |
| `npm run typecheck` | Run TypeScript without emitting      |
| `npm run icons`     | Regenerate PWA icons                 |

## Project structure

```text
src/
  components/   Shared UI: layout, selects, date picker, icons, Drive card
  db/           IndexedDB/localStorage adapter and seed data
  hooks/        App data loading, Drive sync controller, PWA helpers
  lib/          Budget math, dates, money formatting, summaries, Drive client
  screens/      Dashboard, Budget, AddExpense, Goals, History, Setup, Legal
  App.tsx       Route state and data wiring
  styles.css    Global theme and responsive styles
public/
  terms.html    Standalone Terms & Conditions page
  privacy.html  Standalone Privacy Policy page
```

## Data and privacy

All records live in the browser on the device. Clearing site data or using **Reset all data** in
Setup removes them permanently. There is no Badyet server and no account, and no analytics or
advertising SDK reads your budget.

The hosted build loads Vercel Analytics (aggregated page views only, no cookies) and offers optional
Google Drive backup. When Drive backup is on, the browser writes `badyet-backup.json` to the hidden
`appDataFolder` in the user's own Drive — no Badyet server is involved and the OAuth token is held
in memory only. See `/privacy` and `/terms`.

## Google Drive backup setup

The card stays inactive (showing *Not configured yet*) until a Google OAuth client ID is
configured:

1. In Google Cloud Console, create (or pick) a project and enable the **Google Drive API**.
2. Configure the OAuth consent screen and add the scope
   `https://www.googleapis.com/auth/drive.appdata`.
3. Create an **OAuth 2.0 Client ID → Web application** and add your origins under *Authorized
   JavaScript origins* (for example `http://localhost:5173` and `https://your-domain`).
4. Copy `.env.example` to `.env` and set `VITE_GOOGLE_CLIENT_ID` to that client ID, then rebuild.

There is no client secret — this is a public browser client. Users press **Connect Google Drive** in
Setup → Privacy and approve access. Sync is last-write-wins on the whole snapshot: Drive's copy wins
when it is newer than this device's last change.

> The app-data folder only works for the same Google account and the same OAuth client ID, so use one
> client ID for every build you want to share backups between (for example web + store wrappers).

### Troubleshooting: “Error 403: access_denied”

```text
Access blocked: badyet has not completed the Google verification process.
The app is currently being tested, and can only be accessed by developer-approved testers.
Error 403: access_denied
```

This is not a code bug and not a broken client ID — the OAuth consent screen is in **Testing** and
the Google account that pressed **Connect Google Drive** is not on its test-user list. While the
publishing status is *Testing*, only listed accounts can consent (up to 100 test users).

Fix it in the Google Cloud Console, either way:

1. **Add the account as a test user** (fastest, right for beta testing) — Google Auth Platform →
   **Audience** → **Test users** → **Add users**, enter the exact Google account you sign in with,
   **Save**, then retry. With multiple accounts in the browser it is easy to authorize one and pick
   another in the account chooser.
2. **Publish the app** (needed before store release) — Audience → **Publish app** sets the status to
   *In production*. Badyet only requests `drive.appdata`, which Google lists as a **non-sensitive
   scope**, so it needs only basic verification — no sensitive/restricted-scope review, demo video,
   or security assessment. The published app can then be used by any Google account.

Other things to check if sign-in still fails:

- The account you pick in the chooser is the one you added as a tester.
- **Google Drive API** is enabled for the project, and the origin you opened Badyet on
  (`http://localhost:5173` or the deployed domain) is listed under the client's *Authorized
  JavaScript origins*.
- In Testing mode the consent screen also shows an “unverified app” warning and test grants expire
  after 7 days — reconnecting is expected.

The app now names this cause directly: a refused connect shows *“Google blocked this account. If
Google showed "Error 403: access_denied", this Google account is not on your OAuth app's test-user
list…”* instead of a generic failure.

## Deployment

The project is ready for static hosting. `vercel.json` rewrites all routes to `index.html`, and the
service worker is generated during `npm run build`.

```bash
npm run build
```

Deploy the generated `dist` directory to Vercel, Netlify, or any static host with HTTPS (required
for PWA installation). `dist/terms.html` and `dist/privacy.html` are copied through by Vite — check
both URLs respond with HTML (not the SPA shell) before submitting to an app store.

## Version history

The current version lives in `package.json` and is shown in the app footer.

| Version | Summary                                                    |
| ------- | ---------------------------------------------------------- |
| 1.1.0   | Terms & Privacy pages, store URLs, optional Drive backup   |
| 1.0.2   | Guided tour, install prompt, Vercel Analytics, a11y pass   |
| 1.0.0   | First release: dashboard, budget, expenses, goals, history  |
