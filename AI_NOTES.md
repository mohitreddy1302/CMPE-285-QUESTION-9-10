# Section 6 — AI Usage Reflection

> Required AI usage write-up for 285 Exam Project (Movie Matchup).

---

## Which parts did AI write end-to-end?

- **Server:** `server/db.js`, `server/app.js`, `server/seed.js`, poster tooling, and API routes (`/items`, `/vote`, `/votes`, `/results`, `/session`).
- **Client:** Vite + React + Tailwind setup, `api.js`, `session.js`, `App.jsx`, and components (`SwipeView`, `ResultsView`, `MyVotesView`, `MovieDetailModal`, etc.).
- **Root tooling:** `package.json` scripts, `README.md`, `.gitignore`.

I used AI as a coding assistant and then tested, fixed, and extended the result myself.

---

## Where did I push back or fix AI’s output?

- **React version** — Pinned **React 18** in `client/package.json` for `react-tinder-card`.
- **Invalid JSX** — Fixed repeated `<motion>` typos that broke `npm run build`.
- **Posters** — Committed **TMDB CDN** URLs so posters load reliably in the browser.
- **Data integrity** — My Votes loads from **`GET /votes`**; deck advances only after **`POST /vote`** succeeds.
- **Rubric gaps** — Added HTTP integration tests (`server/test-http.js`), results **detail modal**, `npm run setup`, and grader quick-start docs.

---

## Manual verification I performed

1. **Fresh clone path:** `npm run setup` → `npm run seed` → `npm run test` → all passed.
2. **Vote upsert:** Voted yes on a movie, then no on the same movie — My Votes showed **no**; Results showed 1 total vote (not 2).
3. **Session filter:** After voting, that movie no longer appeared in the swipe deck (`GET /items?sessionId=`).
4. **Results modal:** Tapped a result row — full poster, description, and vote breakdown appeared; Escape closed it.
5. **Failed vote handling:** Stopped the server mid-swipe — error banner appeared and the same movie returned (deck did not skip ahead).

---

## Challenges and learnings

- **`react-tinder-card` timing** — `onSwipe` fires while the card animates; I await the vote in `onCardLeftScreen` and remount the card on failure. Button taps vote **before** calling `ref.swipe()`.
- **Session without login** — UUID + `UNIQUE(item_id, session_id)` upserts are enough for a class demo; server is source of truth.
- **SQLite** — `ON CONFLICT DO UPDATE` prevents duplicate rows when changing yes → no.
- **Testing** — Split DB tests (`test-api.js`) from HTTP tests (`test-http.js`) so graders can verify Express without manual curl.

---

## One thing AI did better than expected

Fast, correct **backend** scaffolding: validation, upserts, and aggregated `GET /results` matched the spec on first curl tests.

---

## One thing AI did worse than expected

**Sloppy JSX** during UI passes (`<motion>` instead of `<motion>`) caused extra fix cycles. Large files like `SwipeView.jsx` need careful review after AI edits.
