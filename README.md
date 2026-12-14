# NexServe

Intelligent real-time service management and issue resolution platform for a
campus — React + TypeScript frontend, Java + Spring Boot backend, PostgreSQL
database, live updates over WebSocket, and a realistic ~1,150-row seeded
dataset so every dashboard has real data the moment it starts.

This repository is the frontend you provided, wired end-to-end to a backend
built specifically to match its API contract field-for-field, plus everything
needed to run the whole thing with one command.

---

## 1. Prerequisites

- **Docker** and **Docker Compose** (the only requirement for the quick start)
- For local (non-Docker) development: **Java 21**, **Maven**, **Node.js 20+**,
  and a local **PostgreSQL 16**

---

## 2. Quick start (Docker Compose)

```bash
cp .env.example .env
# Open .env and set a real JWT_SECRET — see "Generating a JWT secret" below.

docker compose up --build
```

First boot takes a minute or two: Postgres initializes, Maven builds the
backend jar, Flyway applies three migrations (schema → reference data →
~1,150 rows of realistic seed data), and Vite builds the frontend into the
Nginx image.

Once it's up:

| Service | URL |
|---|---|
| Web app | http://localhost:3000 |
| API | http://localhost:8080/api |
| Swagger UI | http://localhost:8080/swagger-ui.html |
| Postgres | localhost:5432 (user/pass `nexserve` / value of `DB_PASSWORD`) |

Log in with any account below — all share the password `Password@123`.

| Email | Role |
|---|---|
| `admin@nexserve.edu` | ADMIN — sees everything |
| `ritu.sharma@nexserve.edu` | HEAD — IT Services |
| `desk.it@nexserve.edu` | DEPARTMENT — IT Services queue |
| `arjun.agarwal@nexserve.edu` | STAFF (sample — see §5 for more) |
| `aarav.ghosh@nexserve.edu` | STUDENT (sample — see §5 for more) |

Shut everything down with `docker compose down` (add `-v` to also drop the
database volume and start fresh next time).

### Generating a JWT secret

```bash
openssl rand -base64 48
```

Paste the result into `.env` as `JWT_SECRET`. Never reuse the default value
outside your own machine.

---

## 3. How the pieces fit together

```
┌─────────────────────┐      /api/*  (REST, JWT)      ┌──────────────────────┐
│  React + TypeScript  │ ───────────────────────────▶ │   Spring Boot API     │
│  (Nginx, port 3000)  │ ◀─────────────────────────── │   (port 8080)         │
│                       │      /ws    (STOMP/SockJS)   │                       │
└─────────────────────┘ ◀───────────────────────────▶ └──────────┬────────────┘
                                                                   │
                                                                   ▼
                                                        ┌──────────────────────┐
                                                        │   PostgreSQL 16       │
                                                        │   (Flyway-managed)    │
                                                        └──────────────────────┘
```

In Docker, Nginx reverse-proxies `/api/*` and `/ws/*` to the backend container
so the browser only ever talks to one origin (no CORS involved in production).
In local dev (`npm run dev`), the frontend calls the backend directly on
`localhost:8080`, so the backend's CORS allow-list includes `localhost:5173`.

---

## 4. What was built / changed to make this work

You supplied the frontend. Here's what was added on top of it:

**Backend** — a complete Spring Boot 3 application (58 Java files) built by
reverse-engineering every file under `frontend/src/services/` and
`frontend/src/types/` so each endpoint's path, request shape and response
shape matches what the frontend already calls. Full details in
`backend/README.md`.

**Real-time wiring** — the frontend shipped with `@stomp/stompjs` and
`sockjs-client` as dependencies and a comment referencing "WebSocket pushes
updates live," but no client code actually opened a connection. Added:
- `frontend/src/services/wsClient.ts` — opens one STOMP-over-SockJS connection,
  authenticates via the STOMP CONNECT header (a browser can't set an
  `Authorization` header on a WebSocket handshake), and subscribes to
  `/topic/tickets`, `/topic/departments/{id}` and `/user/queue/notifications`.
- `frontend/src/hooks/useRealtimeSync.ts` — opens the connection on login,
  closes it on logout.
- `frontend/src/app/queryClient.ts` — the React Query client, extracted into
  its own module so `wsClient.ts` can invalidate the same caches the UI reads
  from when a ticket or notification event arrives.

**Two pre-existing frontend bugs fixed** (found while running a real
production build, not guessed at):
- `tsconfig.json` had `"ignoreDeprecations": "6.0"`, an invalid value for the
  TypeScript version actually installed (`npm install` resolves 5.9.3) — this
  made `npm run build` fail outright. Removed; nothing in the config needs it.
- `src/vite-env.d.ts` (the file that types `import.meta.env`) was missing
  entirely, so `VITE_API_BASE_URL` and `VITE_WS_URL` didn't type-check. Added.
- A leftover duplicate `pages/student/TicketDetailsPage.tsx` was imported in
  the router but never used in a route (the app actually shares one
  `/tickets/:id` route for every role, rendering the same role-aware
  `<TicketDetails />` component) — under `noUnusedLocals: true` this also
  failed the build. Removed the dead import and the now-unused file.

After these fixes, `npm run build` (`tsc -b && vite build`) completes with
zero errors — verified directly, not assumed.

**Data** — see §5.

**Deployability** — `docker-compose.yml`, a multi-stage `backend/Dockerfile`
(Maven build → JRE runtime), a multi-stage `frontend/Dockerfile` (Vite build →
Nginx), `frontend/nginx.conf` (reverse proxy + SockJS-aware WebSocket
upgrade), and `.env.example` files.

---

## 5. The dataset

You provided `NexServe_test_dataset.zip` — a 190-row dataset against a
different, simpler schema (singular `ticket`/`student`/`staff` tables,
auto-increment IDs — no `users` table, no auth, no SLA/priority-weight
columns). It doesn't match this backend's schema, so it couldn't be loaded
directly. It's kept for reference under `docs/reference-dataset/`.

Instead, `scripts/generate_seed.py` generates a dataset against the **actual**
schema, in the same realistic style (Indian names, the same six ticket
categories, comparable ticket phrasing) but scaled toward the ~1,000-row
target your dataset's own README described as the next phase. It's seeded
(`random.seed(42)`) for reproducibility and writes directly to
`backend/src/main/resources/db/migration/V3__realistic_bulk_data.sql` — a
plain Flyway migration, so the data loads automatically on first start with no
app-level seeding code and no extra moving parts.

**Verified row counts** (checked by actually applying all three migrations to
a real Postgres 16 instance, not estimated):

| Table | Rows |
|---|---|
| departments | 4 |
| category_routes | 6 |
| users | 153 (1 admin, 4 heads, 4 department desks, 24 staff, 120 students) |
| tickets | 220 |
| ticket_history | 475 |
| ticket_comments | 148 |
| notifications | 137 |
| **Total** | **1,143** |

Every foreign key was checked for orphans (zero found), every `resolved_at`
is after its ticket's `created_at` and not in the future, emails are unique,
and `priority`/`priority_weight` stay consistent — see
`scripts/generate_seed.py` for the generation logic, including the realistic
status/priority distributions (e.g. ~42% resolved, a deliberate slice of
already-overdue tickets so the SLA escalation job has real work to do on
first boot).

To regenerate with different numbers (e.g. more tickets), edit the constants
near the top of `scripts/generate_seed.py` (`TICKET_COUNT`, the per-role
counts) and rerun it — it overwrites `V3__realistic_bulk_data.sql` in place.

---

## 6. Local development (without Docker)

**Backend:**
```bash
createdb nexserve
psql -c "CREATE USER nexserve WITH PASSWORD 'nexserve'; GRANT ALL ON DATABASE nexserve TO nexserve;"

cd backend
export JWT_SECRET="$(openssl rand -base64 48)"
mvn spring-boot:run
```

**Frontend** (separate terminal):
```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

The committed `frontend/.env` already points at `http://localhost:8080` for
both API and WebSocket, so no changes are needed for this mode.

---

## 7. Environment variables

**`backend/.env.example`** (or set directly in `.env` at the repo root — both
are read by `docker-compose.yml`):

| Variable | Default | Notes |
|---|---|---|
| `DB_URL` / `DB_USERNAME` / `DB_PASSWORD` | `nexserve` | Postgres connection |
| `JWT_SECRET` | dev placeholder | **Change this.** ≥32 chars for HS256 |
| `JWT_ACCESS_MINUTES` | 30 | Access token lifetime |
| `JWT_REFRESH_DAYS` | 7 | Refresh token lifetime, rotates on use |
| `CORS_ORIGINS` | `localhost:5173,localhost:3000` | Comma-separated allow-list |

**`frontend/.env`** (local dev only — Docker overrides these at build time,
see `docker-compose.yml`'s `args:`):

| Variable | Default |
|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8080/api` |
| `VITE_WS_URL` | `http://localhost:8080/ws` |

---

## 8. Troubleshooting

- **`docker compose up` fails on the backend with a Flyway checksum error** —
  you likely have a stale Postgres volume from an earlier version of this
  project. Run `docker compose down -v` and start again.
- **Login fails with 401 for every account** — confirm the backend container
  actually started (`docker compose logs backend`) and that migrations
  applied; check for `Flyway` lines in the startup log.
- **WebSocket doesn't seem to update anything live** — open the browser
  console; a failed SockJS handshake logs there. Confirm `CORS_ORIGINS`
  includes the origin you're browsing from, and that `/ws/` is reachable
  through Nginx (`curl -i http://localhost:3000/ws/info` should return JSON).
- **`mvn` can't resolve dependencies** — this backend was developed and
  verified without access to a private Maven mirror; it only needs Maven
  Central, which `docker compose` reaches automatically through the
  `maven:3.9-eclipse-temurin-21` build image.

---

## 9. Repository layout

```
.
├── docker-compose.yml
├── .env.example
├── backend/                  Spring Boot API (see backend/README.md)
│   ├── Dockerfile
│   └── src/main/resources/db/migration/
│       ├── V1__init_schema.sql
│       ├── V2__reference_data.sql
│       └── V3__realistic_bulk_data.sql   ← the ~1,150-row dataset
├── frontend/                 React + TypeScript app (yours, now wired up)
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/services/wsClient.ts          ← the realtime client that was missing
├── scripts/
│   └── generate_seed.py      Regenerates V3__realistic_bulk_data.sql
└── docs/reference-dataset/   Your original test dataset, kept for reference
```
