# Movie Matchup — Swipe to Vote

A mobile-first web app where you swipe yes/no on whether movies are worth watching, with live global results stored in SQLite.

**Team / author:** Mohit Reddy Amanaganti  
**Course:** 285 Exam 9,10 question

---

## Grader quick start (fresh clone)

```bash
npm run setup          # install root + server + client dependencies
npm run seed           # required: creates 100 movies (clears all votes)
npm run test           # SQLite + HTTP integration tests
npm run dev            # http://localhost:5173 + API :3001
```

Open DevTools → mobile width (~390px). Swipe a few movies, then check **Results** and **My Votes**.

---

## Prerequisites

- **Node.js 18+**
- **npm**

---

## Install and run

### Option A — one command setup

```bash
npm run setup
npm run seed
npm run dev
```

### Option B — manual install

From the project root:

```bash
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..
npm run seed
npm run dev
```

- **Client:** http://localhost:5173  
- **API:** http://localhost:3001  

Use a narrow browser window (~390px) or mobile devtools for the intended layout.

### Other useful commands

| Command | Description |
|---------|-------------|
| `npm run setup` | Install all dependencies (root, server, client) |
| `npm run dev` | Run API + Vite dev client |
| `npm run server` | API only |
| `npm run seed` | Seed 100 movies (clears all votes) |
| `npm run reset` | Clear votes only |
| `npm run build` | Production build of the client |
| `npm run test` | Run SQLite + HTTP tests |
| `npm run test:api` | SQLite upsert smoke test |
| `npm run test:http` | Express route integration test |

### Production-style check (optional)

```bash
npm run build
VITE_API_URL=http://localhost:3001 npm run build --prefix client
npm run server
# Serve client/dist; set CLIENT_ORIGIN to your static host URL
```

---

## Architecture

The project is a **monorepo** with two packages:

| Package | Role |
|---------|------|
| **`/client`** | React 18 + Vite + Tailwind. Tab UI: Swipe, Results, My Votes. Calls the API via `fetch` (dev proxy: `/api` → port 3001). |
| **`/server`** | Express REST API on port 3001. Persists data in **SQLite** (`server/db/votes.db`) using `better-sqlite3`. |

**Why SQLite?** Zero extra setup for a course demo—single file on disk, no separate database server. WAL mode is enabled for safer concurrent reads/writes.

**Sessions:** Each browser gets an anonymous UUID (`swipe_session_id` in `localStorage`). Votes are stored in SQLite with `UNIQUE(item_id, session_id)` so one vote per movie per session; `POST /vote` upserts on conflict.

**Source of truth:** Movies and all votes live on the **server**. The swipe deck only advances after `POST /vote` succeeds. My Votes loads from `GET /votes?sessionId=…` (localStorage is only a cache).

**Trust model:** There are no user accounts. Anyone who knows a `sessionId` could post votes for that session—acceptable for this assignment; not suitable for adversarial production.

```
Browser (React)  --HTTP-->  Express  --SQL-->  SQLite (items, votes)
```

---

## Requirements completed

### Core requirements

| # | Requirement | Status |
|---|-------------|--------|
| 1 | Monorepo: `/client` + `/server` | Done |
| 2 | Express on port 3001, CORS, JSON body parser | Done |
| 3 | SQLite schema (`items`, `votes`) with constraints | Done |
| 4 | `GET /items` | Done |
| 5 | `POST /vote` with upsert (no double-count per session+item) | Done |
| 6 | `GET /results` with aggregated counts | Done |
| 7 | Input validation (400 + error message) | Done |
| 8 | Seed script: 100 real movies | Done |
| 9 | React + Vite + Tailwind client | Done |
| 10 | Session ID in `localStorage` (`uuid`) | Done |
| 11 | Swipe view: 3-card stack, drag gestures, YES/NO overlays | Done |
| 12 | Swipe buttons (✗ / ✓) + progress (`N / 100`) | Done |
| 13 | `POST /vote` on swipe; advance only after server accepts vote | Done |
| 14 | End-of-deck screen + link to Results | Done |
| 15 | Loading skeleton while fetching items | Done |
| 16 | Results: sort (Most Loved / Divisive / Most Skipped) | Done |
| 17 | Results: yes/no bars and vote counts | Done |
| 18 | Results: poll every 15 seconds | Done |
| 19 | Dark theme styling per spec | Done |
| 20 | Mobile-first layout (~430px max width, 44px+ tap targets) | Done |
| 21 | Root scripts: `seed`, `server`, `client`, `dev` | Done |

### Stretch requirements

| # | Requirement | Status |
|---|-------------|--------|
| 1 | **My Votes** tab — current session’s votes | Done (`GET /votes`, server-backed) |
| 2 | Tap result item for full details modal | Done (`MovieDetailModal.jsx`) |

### Extra (beyond spec, not required)

- `DELETE /session` + **Start over** (reset session votes)
- `GET /votes` API for My Votes
- TMDB poster URLs (replacing placeholder images)
- Results **Refresh** button
- Vote failure banner (card does not advance if API fails)
- `npm run test:http` — Express integration tests

---

## API summary

Base URL: `http://localhost:3001` (dev: client proxies `/api` → server).

| Method | Path | Description |
|--------|------|-------------|
| GET | `/items` | All movies. Query `?sessionId=` excludes already-voted items for that session. |
| GET | `/votes?sessionId=` | This session’s votes (newest first). |
| POST | `/vote` | Body: `{ itemId, choice: "yes"\|"no", sessionId }` — upsert. |
| DELETE | `/session` | Body: `{ sessionId }` — clear session votes. |
| GET | `/results` | Global aggregates: `yes_count`, `no_count`, `total` per movie. |

---

## Known issues

1. **`npm run seed` clears all votes** — Use `npm run reset` or Swipe → **Start over** for a narrower reset.
2. **No user accounts** — Session is an anonymous UUID (see trust model above).
3. **Finger-swipe animation** — On drag release the card may animate before the API responds; the deck does not advance until the vote succeeds. On failure the card remounts with an error banner. Button votes submit first, then animate.
4. **Production deploy** — Not configured out of the box; set `VITE_API_URL` and `CLIENT_ORIGIN`.
5. **Port 3001 in use** — `lsof -ti :3001 | xargs kill`, then `npm run dev`.

---

## Brief AI usage reflection (required)

AI (Cursor) scaffolded the monorepo, SQLite API, React client, and seed data. I directed feature work, ran manual tests at **390×844**, and fixed issues AI missed: React 18 pin, TMDB posters, server-backed My Votes, vote-before-advance, HTTP integration tests, results detail modal, and mobile flex layout for swipe buttons.

**Graders — full Section 6 write-up:** **[AI_NOTES.md](./AI_NOTES.md)** (workflow, pushback table, manual tests, lessons, integrity statement).

---

## Environment variables (optional)

Copy `server/.env.example` to `server/.env`:

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | `3001` | API port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS allowed origin |
| `TMDB_API_KEY` | — | Only for regenerating posters |

Client build (optional): `VITE_API_URL` — API base when not using the Vite dev proxy.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `vite: command not found` | Run `npm run dev` from the **project root**. |
| Blank swipe / no movies | Run `npm run seed`. |
| Posters missing | Run `npm run update-posters`. |
| Start fresh (your session only) | Swipe tab → **Start over**. |
| API errors on swipe | Ensure `npm run dev` is running (server on :3001). |
| Tests fail “No items” | Run `npm run seed` first. |
