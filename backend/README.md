# NexServe — Backend

Java 21 + Spring Boot 3.3 + PostgreSQL 16 API for NexServe, an intelligent real-time
service management and issue resolution platform for a campus.

Every endpoint, field name and enum value here was verified against the actual
NexServe React + TypeScript frontend's `services/*.ts` and `types/*.ts` files, so
the two sides integrate with no adapter layer.

---

## Running it

See the repository root `README.md` for the full Docker Compose quick start. The
short version:

```bash
cp .env.example .env      # edit JWT_SECRET before anything real
docker compose up --build
```

### Running the backend alone (local Postgres)

```bash
createdb nexserve
psql -c "CREATE USER nexserve WITH PASSWORD 'nexserve'; GRANT ALL ON DATABASE nexserve TO nexserve;"

cd backend
export JWT_SECRET="$(openssl rand -base64 48)"
mvn spring-boot:run
```

Flyway creates the schema and loads the full realistic dataset on first start
(see `src/main/resources/db/migration`). There is no separate app-level seeder —
the data lives entirely in versioned SQL migrations, so a fresh `docker compose up`
always produces the same dataset.

### Demo accounts

Every account (1 admin, 4 heads, 4 department desks, 24 staff, 120 students) shares
the password `Password@123`.

| Email | Role | Department |
|---|---|---|
| `admin@nexserve.edu` | ADMIN | — |
| `ritu.sharma@nexserve.edu` | HEAD | IT Services |
| `alok.verma@nexserve.edu` | HEAD | Facilities |
| `sunita.nair@nexserve.edu` | HEAD | Hostel Management |
| `devendra.joshi@nexserve.edu` | HEAD | Library |
| `desk.it@nexserve.edu` | DEPARTMENT | IT Services |
| `desk.fac@nexserve.edu` | DEPARTMENT | Facilities |
| `desk.hostel@nexserve.edu` | DEPARTMENT | Hostel Management |
| `desk.lib@nexserve.edu` | DEPARTMENT | Library |

Staff and student accounts use generated `firstname.lastname@nexserve.edu`
addresses (e.g. `arjun.agarwal@nexserve.edu` is a STAFF account). Run this to
pick any real one to log in as:

```sql
SELECT email, role FROM users WHERE role = 'STUDENT' LIMIT 5;
SELECT email, role FROM users WHERE role = 'STAFF' LIMIT 5;
```

---

## What makes it "intelligent"

Three things happen automatically the moment a student submits a ticket, with no
human triage step:

1. **Routing** — `TriageService` looks up the category in `category_routes` and
   assigns the owning department. Categories match the `CATEGORIES` array in the
   frontend's `CreateTicketForm`.
2. **Priority** — the category supplies a baseline, then keyword signals in the
   title and description can raise it. A student can flag urgency, but the signals
   can override a too-low choice: a ticket saying "gas leak" becomes CRITICAL even
   if it was submitted as Low. Priority is never silently lowered.
3. **Assignment** — the ticket goes to the least-loaded active staff member in
   that department, counted by their current open tickets.

`SlaEscalationJob` runs every five minutes, flags tickets past their deadline as
breached, moves them to ESCALATED, and notifies the assignee, the department
coordinators and the department head over WebSocket.

---

## Architecture

```
controller  →  service  →  repository  →  entity
     ↓            ↓
   DTOs      RealtimePublisher  →  STOMP  →  browser
```

| Package | Holds |
|---|---|
| `security` | JWT issue/validate, refresh-token rotation, auth endpoints, `UserPrincipal` |
| `user` | User entity, role model, user management |
| `department` | Departments, category routing rules |
| `ticket` | Ticket lifecycle, comments, history, triage, SLA escalation job |
| `notification` | Persisted notifications + push |
| `analytics` | Dashboard aggregates |
| `realtime` | STOMP publishing |
| `config` | Security, CORS, WebSocket, OpenAPI, SLA properties |
| `common` | Error handling, pagination envelope |

Entities are never returned from a controller — everything crosses the boundary
as a DTO record in `*Dtos.java`.

---

## API

All paths are prefixed `/api`. Everything except the four auth endpoints needs
`Authorization: Bearer <token>`. Full interactive docs at `/swagger-ui.html` once
the backend is running.

### Auth
`POST /auth/register` · `POST /auth/login` · `POST /auth/refresh` · `GET /auth/me`
· `POST /auth/logout` · `POST /auth/forgot-password`

### Tickets
`GET /tickets` (filters: `status`, `priority`, `department`, `dateFrom`, `dateTo`,
`search`, `page`, `pageSize`, `sortBy`, `scope`) · `GET /tickets/{id}` ·
`POST /tickets` · `PATCH /tickets/{id}/status` · `PATCH /tickets/{id}/assign` ·
`GET`/`POST /tickets/{id}/comments` · `GET /tickets/{id}/history`

### Users, departments, notifications, analytics
`GET /users`, `/users/assignable`, `PATCH /users/{id}`, `POST /users/{id}/deactivate`
· `GET /departments`, `/departments/{id}`, `/departments/performance`
· `GET /notifications`, `/notifications/unread-count`,
`PATCH /notifications/{id}/read`, `/notifications/read-all`
· `GET /analytics/summary`, `/status-breakdown`, `/trend?days=14`, `/department-load`

List endpoints return `{ items, total, page, pageSize }` with a 1-based `page`,
matching the frontend's `Paginated<T>` type exactly.

---

## Real-time

STOMP over SockJS at `/ws`.

| Destination | Carries |
|---|---|
| `/topic/tickets` | Every ticket event — admin and head dashboards |
| `/topic/departments/{departmentId}` | One department's queue |
| `/user/queue/notifications` | The connected user's own notifications |

Every message is `{ type, payload, at }`. A browser can't set an `Authorization`
header on a WebSocket handshake, so the JWT goes in the STOMP CONNECT frame
instead — this is exactly what the frontend's `services/wsClient.ts` does.

---

## Access control

Enforced in two places: `@PreAuthorize` on the coarse endpoints, and row-level
filtering in `TicketSpecifications.visibleTo`, so a filter can never widen what
someone sees.

| Role | Ticket visibility |
|---|---|
| STUDENT | Only tickets they raised. Can cancel their own, nothing else. |
| STAFF | Their own queue, plus unassigned tickets in their department |
| DEPARTMENT | Their whole department |
| HEAD | Their whole department, plus performance reporting |
| ADMIN | Everything |

Passwords are BCrypt (strength 10); refresh tokens are stored as SHA-256 hashes
and rotate on every use; internal comments are filtered out for students at the
query level rather than in the UI.

---

## Schema & data

`users`, `departments`, `category_routes`, `tickets`, `ticket_comments`,
`ticket_history`, `notifications`, `refresh_tokens`. Flyway owns the schema
(`src/main/resources/db/migration`); `ddl-auto` is `validate`, so Hibernate
refuses to start if an entity and the schema drift apart. Never edit an applied
migration — add a new `V4__*.sql`.

`V3__realistic_bulk_data.sql` loads the full dataset (see root README for exact
counts and how it was generated).

`tickets.priority_weight` is a denormalised copy of the priority's urgency. The
enum is stored as a string, so ordering by the priority column alone would sort
alphabetically (CRITICAL, HIGH, LOW, MEDIUM) instead of by urgency.

---

## Tests

```bash
cd backend && mvn test
```

`TriageServiceTest` covers the triage rules, including the case where a user
understates an emergency. `TicketStatusTest` covers the lifecycle state machine.

---

## Before you deploy this anywhere real

- Generate a fresh `JWT_SECRET` per environment
- Narrow `CORS_ORIGINS` to your actual domain
- Wire `AuthService.forgotPassword` to a real mail sender — it currently just logs
- Add file attachments (the schema does not have an attachments table yet)
