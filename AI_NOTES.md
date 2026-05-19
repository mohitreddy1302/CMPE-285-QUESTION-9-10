# Section 6 — AI Usage Reflection

**Project:** Movie Matchup (Cmpe 285)  
**Author:** Mohit Reddy Amanaganti  
**Tool:** Cursor (AI-assisted coding)

This document explains how I used AI on this project, what I accepted vs. changed, and what I learned. It matches the actual codebase: React client, Express API, SQLite, 100 movies, three tabs (Swipe / Results / My Votes), and mobile-first layout at **390×844**.

---

## 1. How I used AI (workflow)

I did **not** paste the whole spec once and submit the output. My workflow was:

1. **Scaffold** — Ask AI for monorepo structure, SQLite schema, REST routes, and a Vite + React client skeleton.
2. **Implement by feature** — Swipe deck, results aggregation, My Votes, detail modal, each in separate passes.
3. **Run and break things** — `npm run dev`, DevTools mobile viewport, `npm run test`, manual swipe tests.
4. **Fix with AI + my own edits** — When something failed (build errors, posters not loading, votes skipping on API failure), I described the bug and asked for a targeted fix, then re-tested.

AI was a **pair programmer**, not the sole author. I chose architecture tradeoffs (SQLite file DB, anonymous session UUID, server as vote source of truth) and verified behavior before considering a feature “done.”

---

## 2. What AI generated vs. what I wrote or decided

### Mostly AI-generated (with my review)

| Area | Files / scope |
|------|----------------|
| **Backend** | `server/db.js`, `server/app.js`, `server/index.js`, `server/seed.js` (100 movies), poster URL maps |
| **API routes** | `GET /items`, `POST /vote`, `GET /results`, `GET /votes`, `DELETE /session` |
| **Client shell** | Vite + Tailwind setup, `App.jsx` tabs, `api.js`, `session.js` |
| **UI components** | `SwipeView`, `ResultsView`, `MyVotesView`, `MovieCard`, `MovieDetailModal`, `SortChips`, etc. |
| **Docs / scripts** | Initial `README.md`, `package.json` scripts (`dev`, `seed`, `setup`, `test`) |

### I directed or wrote myself

- **Product behavior** — Vote must persist on server before the deck advances; already-voted movies hidden via `GET /items?sessionId=`.
- **Grading alignment** — Grader quick-start in README, `AI_NOTES.md`, `DEMO_SCRIPT.md`, HTTP tests in `server/test-http.js`.
- **UI fixes after testing** — Flex layout for Swipe so ✓/✗ buttons are not clipped at 390×844; sharper posters (TMDB `w780`); removed blur filters that made cards look soft.
- **Course metadata** — Author name, course label, honest “known issues” in README.

---

## 3. Where I pushed back on AI (real fixes)

These were not cosmetic — they affected correctness or the rubric.

| Problem | What AI did wrong | What I did |
|---------|-------------------|------------|
| **React version** | Defaulted to React 19 | Pinned **React 18** for `react-tinder-card` compatibility |
| **Build failures** | Invalid JSX (`<motion>` instead of `<div>`) | Fixed tags and re-ran `npm run build` until clean |
| **Posters** | Wikimedia / placeholder URLs often failed in browser | Switched to committed **TMDB CDN** URLs in `poster-tmdb-urls.js` |
| **My Votes** | Client-only `localStorage` list | Server-backed **`GET /votes?sessionId=`**; localStorage is cache only |
| **Vote integrity** | Card advanced even when `POST /vote` failed | Await vote in `onCardLeftScreen`; button path votes **before** `ref.swipe()` |
| **Results stretch** | List only, no detail view | Added **`MovieDetailModal`** on row tap |
| **Tests** | DB-only smoke test | Added **`test-http.js`** hitting real Express routes |
| **Mobile layout** | Fixed `100dvh - 268px` card height cut off buttons | **Flex layout** (`.swipe-view` / `.swipe-actions`) so footer stays visible |

---

## 4. Example prompts that worked well

Short, specific prompts worked better than “build the whole app”:

- *“Add Express POST /vote with SQLite upsert on (item_id, session_id) and return 400 for invalid choice.”*
- *“Filter GET /items so sessionId query excludes movies this session already voted on.”*
- *“SwipeView should not increment the deck until postVote resolves; show an error if the API fails.”*
- *“Results sort divisive = closest to 50/50 yes/no split, not most total votes.”*
- *“Fix Swipe layout at 390×844 so Skip and Yes buttons are never clipped.”*

Vague prompts (“make UI better”) produced generic changes I had to revert.

---

## 5. What I tested manually

| Test | Expected result | Pass? |
|------|-----------------|-------|
| `npm run setup` → `seed` → `test` | All tests pass, 100 items in DB | Yes |
| Swipe yes/no on 2 movies | Progress updates; movies leave deck | Yes |
| Same movie: yes then no | My Votes shows **no**; Results shows **1** total vote | Yes |
| Open Results | Bars, counts, sort modes (Loved / Divisive / Skipped) | Yes |
| Tap result row | Detail modal with description + breakdown | Yes |
| Stop API mid-swipe | Error banner; same card returns | Yes |
| DevTools **390×844** | Header, card, buttons, tabs visible without clipping | Yes (after flex fix) |
| Start over | Session votes cleared; deck reloads | Yes |

Automated: `npm run test` = `test-api.js` (SQLite) + `test-http.js` (HTTP).

---

## 6. Technical lessons (tied to this project)

**Swipe + API timing** — `react-tinder-card` calls `onSwipe` while the card is already animating. I store the vote promise and only advance in `onCardLeftScreen` after the server responds. Button taps call `postVote` first, then programmatic `swipe()`.

**Server as source of truth** — The spec allows `localStorage` for session ID, but votes belong in SQLite. Otherwise My Votes and Results disagree across tabs or after refresh.

**SQLite upserts** — `ON CONFLICT(item_id, session_id) DO UPDATE` lets a user change yes → no without double-counting in aggregates.

**Monorepo dev** — Vite proxies `/api` → `localhost:3001` in dev; production would need `VITE_API_URL` and `CLIENT_ORIGIN` (documented in README, not fully deployed).

**Mobile-first CSS** — `dvh`-based fixed heights fought the header + nav + buttons. Flex columns with `min-height: 0` on the card region fixed real iPhone-class viewports.

---

## 7. What AI did well

- **Backend shape** — Routes, validation, and `GET /results` aggregation matched the assignment with little rework.
- **Seed data** — 100 real movies with genres, years, descriptions in one pass.
- **Boilerplate speed** — Monorepo scripts, CORS, JSON body parser, and component structure saved hours.

---

## 8. What AI did poorly

- **JSX mistakes** — Repeated wrong tag names broke builds until I grep’d and fixed them.
- **Overconfidence** — Marked features “done” without running `npm run dev` on mobile width.
- **UI side effects** — `filter` and `backdrop-blur` on cards looked fine in AI’s description but made posters blurry on device.
- **Large files** — `SwipeView.jsx` is hard to maintain; I should have split handlers earlier.

---

## 9. What I would do differently

1. **Test mobile viewport after every UI change**, not only at the end.
2. **Write HTTP tests earlier** alongside each route, not after grading prep.
3. **Smaller components** — Extract vote logic from `SwipeView` into a hook for clarity.
4. **One README only** — Remove the default Vite `client/README.md` (unused; root README is canonical).

---

## 10. Integrity statement

AI helped write much of the initial code and documentation. I **ran the app**, **fixed bugs**, **verified rubric items**, and **understand** how votes flow from Swipe → `POST /vote` → SQLite → Results / My Votes. I can explain the project in a demo or interview without reading AI output line by line.

For setup and architecture overview, see **[README.md](./README.md)**.  
