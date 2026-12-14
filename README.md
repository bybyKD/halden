# Halden — All-in-One CRM

A full-stack CRM for sales teams. The marketing landing page, the authentication screens, and the
authenticated workspace all share one design system derived from the original Halden landing page
(Inter Tight + Newsreader, sharp corners, blue `#2b8bf2`, hairline borders, and the WebGL
torn-paper signature).

- **Frontend:** React 19 + TypeScript + Vite 8 + Tailwind CSS 4 + React Router + TanStack Query
- **Backend:** Java 21 + Spring Boot 3.3 (Web, Data JPA, Security, Validation) + Flyway
- **Database:** PostgreSQL 16

## Features (Core CRM MVP)

- Email/password authentication with JWT and role-based access (Admin / Manager / Rep).
- Dashboard with KPIs (open pipeline, won this month, open deals, tasks due today), a pipeline
  chart, and a recent-activity feed.
- **Companies** — searchable, paginated list and create/edit/delete side sheet.
- **Contacts** — search + status filter + pagination, linked to companies, with a side-sheet form.
- **Deals** — drag-and-drop Kanban pipeline across Lead → Qualified → Proposal → Negotiation →
  Won → Lost, with per-stage count and total value, plus create/edit/delete.
- **Activities** — calls, emails, meetings, tasks and notes with due dates, completion toggle, and
  All / Due today / Overdue / Completed tabs.
- **Settings** — profile and team management (invite members, change roles) for admins.
- Seed data so the app is populated on first run.

## Repository layout

```
.
├── index.html                 # Vite entry (fonts + #root)
├── vite.config.ts             # /api proxy -> backend, asset copy plugin
├── src/
│   ├── index.css              # Tailwind theme tokens (colors, fonts, easing)
│   ├── styles/landing.css     # Landing-page styles extracted from the template
│   ├── main.tsx / App.tsx     # Router, QueryClient, AuthProvider, routes
│   ├── lib/                   # api (axios + JWT), auth, formatting, cn
│   ├── components/
│   │   ├── ui/                # Button, Field, Card, Badge, Tabs, Sheet, Table, Toast, ...
│   │   └── brand/             # TearCanvas (WebGL), tearShader, Logo
│   ├── features/
│   │   ├── marketing/         # LandingPage
│   │   ├── auth/              # LoginPage, SignupPage
│   │   ├── app/               # AppShell, ProtectedRoute
│   │   ├── dashboard/ contacts/ companies/ deals/ activities/ settings/
│   └── hooks/                 # React Query hooks per resource
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/halden/crm/
│       ├── config/ security/ auth/ user/
│       ├── company/ contact/ deal/ activity/ dashboard/
│       ├── common/ seed/
│   └── src/main/resources/    # application.yml + Flyway migration
└── docker-compose.yml         # Postgres 16
```

## Getting started

### Prerequisites

- Node.js 20+ and npm
- Java 21 and Maven 3.9+
- PostgreSQL 16 (local, or via Docker)

### 1. Database

With Docker:

```bash
docker compose up -d db
```

Or with a local PostgreSQL installation:

```bash
psql -d postgres -c "CREATE ROLE halden LOGIN PASSWORD 'halden';"
psql -d postgres -c "CREATE DATABASE halden OWNER halden;"
```

The backend reads `DB_URL` (default `jdbc:postgresql://localhost:5432/halden`), `DB_USER`
(`halden`) and `DB_PASSWORD` (`halden`). Flyway applies the schema automatically.

### 2. Backend

```bash
cd backend
mvn spring-boot:run
```

Runs on **http://localhost:8081** (override with `PORT`). The dev server defaults avoid clashing
with common ports; adjust `server.port` / the Vite proxy if you prefer 8080.

- Health: `GET /actuator/health`
- API docs: `http://localhost:8081/swagger-ui.html`

### 3. Frontend

```bash
npm install
npm run dev
```

Runs on **http://localhost:3001** and proxies `/api` to `http://localhost:8081`.

### Demo account

```
admin@halden.dev / halden123
```

New accounts can also be created from `/signup` (they default to the `REP` role).

## API overview

All routes are under `/api` and require `Authorization: Bearer <token>` except `auth/login` and
`auth/register`.

| Resource | Endpoints |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/register`, `GET /auth/me` |
| Users | `GET /users`, `POST /users` (admin), `PATCH /users/{id}/role` (admin) |
| Companies | `GET /companies?q=&page=&size=`, `GET/POST/PUT/DELETE /companies/{id}` |
| Contacts | `GET /contacts?q=&status=&companyId=&page=&size=`, `GET/POST/PUT/DELETE /contacts/{id}` |
| Deals | `GET /deals?q=&stage=&ownerId=&page=&size=`, `GET/POST/PUT/DELETE /deals/{id}`, `PATCH /deals/{id}/stage` |
| Activities | `GET /activities?completed=&due=today\|overdue&page=&size=`, `GET/POST/PUT/DELETE /activities/{id}`, `PATCH /activities/{id}/complete` |
| Dashboard | `GET /dashboard/summary` |

## Development checks

```bash
npm run lint      # TypeScript typecheck
npm run build     # production build
cd backend && mvn test
```

## Design system

Tokens live in `src/index.css` (`@theme`): `--color-blue`, `--color-ink`, `--color-muted`,
`--color-hairline`, `--color-paper`, `--color-night`, Inter Tight / Newsreader, and the shared
`--ease-halden` cubic-bezier. UI primitives in `src/components/ui` reuse these so every screen stays
consistent: sharp corners, hairline borders, blue primary actions, serif headings, and the same
drawer (0.38s) / modal (0.28s) / tab-slab (0.55s) motion as the landing page. The WebGL torn-paper
`TearCanvas` is reused on the landing hero, the login split panel, and the night band.

## Roadmap (next phases)

Lead conversion, reports (win rate, velocity, rep performance), email integration, automation and
sequences, in-app notifications, CSV import/export, custom fields, integrations/webhooks, quotes and
documents, audit log, multi-currency, and multi-tenant SaaS.
