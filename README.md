# GoPass — Task Manager

A full-stack task management application organized around projects and a Kanban board. Built as a portfolio project to demonstrate production-grade architecture decisions.

**Demo credentials:** `demo@test.com` / `password123`

---

## Stack

| Layer      | Technology                                                      |
| ---------- | --------------------------------------------------------------- |
| Frontend   | React 18, TypeScript (strict), Vite                             |
| State      | TanStack Query v5 (server), Zustand (auth only)                 |
| Forms      | React Hook Form + Zod                                           |
| Charts     | Recharts                                                        |
| Styles     | SASS/SCSS with BEM                                              |
| Routing    | React Router v6                                                 |
| Backend    | Node.js, Express, TypeScript                                    |
| ORM        | Prisma 5                                                        |
| Database   | PostgreSQL 16                                                   |
| Auth       | JWT + bcryptjs                                                  |
| Validation | Zod (backend DTOs + frontend forms)                             |
| API Docs   | Swagger UI (OpenAPI 3.0) via swagger-ui-express               |
| Testing    | Vitest + Testing Library (frontend), Jest + Supertest (backend) |
| Infra      | Docker Compose                                                  |

---

## Quick start (Docker)

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Start all services (Postgres + backend + frontend)
docker compose up --build

# 3. In another terminal, run the seed script
docker compose exec backend npm run seed

# 4. Open the app
open http://localhost:5173
```

Services started by Docker Compose:

- **Frontend** → http://localhost:5173
- **Backend API** → http://localhost:4000/api
- **Postgres** → localhost:5433 (mapped from container's 5432)

---

## Local development (without Docker)

### Prerequisites

- Node.js 20+
- PostgreSQL 16 running locally

### Backend

```bash
cd backend
npm install
cp ../.env.example .env          # edit DATABASE_URL to point to your local Postgres
npx prisma migrate deploy
npm run seed
npm run dev
```

### Frontend

```bash
cd frontend
npm install
# Create frontend/.env.local with:
# VITE_API_URL=http://localhost:4000/api
npm run dev
```

---

## API documentation (Swagger UI)

Available at **http://localhost:4000/api/docs** when the backend is running in development mode (`NODE_ENV !== production`).

The spec covers all endpoints grouped by feature:

| Tag | Endpoints |
| --- | --- |
| Health | `GET /health` |
| Auth | `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me` |
| Projects | `GET/POST /api/projects` · `GET/PATCH/DELETE /api/projects/:id` |
| Tasks | `GET/POST /api/projects/:projectId/tasks` · `PATCH/DELETE /api/tasks/:id` · `PATCH /api/tasks/:id/reorder` |
| Dashboard | `GET /api/dashboard/metrics` |

To authenticate in Swagger UI, click **Authorize** (top right), paste the JWT returned by `/api/auth/login`, and all protected routes will include the `Authorization: Bearer <token>` header automatically.

---

## Running tests

```bash
# Frontend (Vitest)
cd frontend
npm test              # watch mode
npm run test:run      # single run
npm run coverage      # coverage report

# Backend (Jest)
cd backend
npm test              # all tests
npm run test:unit     # unit tests only (use cases — no DB required)
npm run test:integration  # integration tests (requires running Postgres)
npm run test:coverage # coverage report (target: 80% on use-case files)
```

> **Integration tests** need a running Postgres instance. The easiest way is to start only the database service:
>
> ```bash
> docker compose up -d postgres
> ```
>
> Then run `npm run test:integration` from the `backend/` directory.

---

## Environment variables

Copy `.env.example` to `.env` at the repo root. All variables are documented there.

| Variable            | Description                       |
| ------------------- | --------------------------------- |
| `POSTGRES_USER`     | PostgreSQL username               |
| `POSTGRES_PASSWORD` | PostgreSQL password               |
| `POSTGRES_DB`       | Database name                     |
| `DATABASE_URL`      | Full Prisma connection URL        |
| `JWT_SECRET`        | Secret for signing access tokens  |
| `JWT_EXPIRES_IN`    | Access token TTL (e.g. `7d`)      |
| `BCRYPT_ROUNDS`     | bcrypt work factor (default `10`) |
| `CORS_ORIGIN`       | Allowed frontend origin           |
| `VITE_API_URL`      | Backend base URL for the frontend |

---

## Architecture

### Overview

```
gopass/
├── backend/          Node/Express API — Clean Architecture
│   ├── src/
│   │   ├── domain/           # Pure domain: entities, ports, use cases
│   │   ├── infrastructure/   # Prisma repos, JWT, bcrypt
│   │   └── interfaces/       # Express routes, controllers, DTOs
│   └── prisma/               # Schema + migrations + seed
│
├── frontend/         React SPA — Screaming Architecture
│   └── src/
│       ├── auth/             # Login, register, auth hooks
│       ├── projects/         # Projects CRUD + detail view
│       ├── tasks/            # Kanban board + task forms
│       ├── dashboard/        # Metrics + charts
│       ├── shared/           # Reusable components, stores, hooks
│       └── router/           # Route definitions
│
└── docker-compose.yml
```

### Backend — Clean Architecture

```
Request → Controller → Use Case → Repository (port) → Repository (impl) → Postgres
              ↑            ↑              ↑
          interfaces     domain      infrastructure
```

The dependency rule is strictly inward. The domain layer has **zero** framework imports — only plain TypeScript classes and interfaces. Infrastructure implements the domain ports; interfaces (HTTP layer) call use cases.

```
domain/
├── entities/          User, Project, Task
├── errors/            DomainError subclasses (typed errors)
├── repositories/      IUserRepository, IProjectRepository, ITaskRepository
└── use-cases/
    ├── auth/          RegisterUserUseCase, LoginUserUseCase, GetCurrentUserUseCase
    ├── projects/      CreateProjectUseCase, GetProjectsUseCase, ...
    ├── tasks/         CreateTaskUseCase, UpdateTaskUseCase, ...
    └── dashboard/     GetDashboardMetricsUseCase
```

### Frontend — Screaming Architecture

Each feature owns its own `components/`, `hooks/`, `services/`, and `types/`. Features import only from `shared/`. No cross-feature imports.

```
auth/
├── components/   LoginForm, RegisterForm, AuthLayout
├── hooks/        useLogin, useRegister
├── services/     authService (calls /api/auth/*)
└── types/        LoginPayload, AuthResponse

projects/
├── components/   ProjectList, ProjectDetail, ProjectCard, ProjectForm
├── hooks/        useProjects, useProject, useCreateProject, useUpdateProject, useDeleteProject
└── services/     projectsService + projectKeys

tasks/
├── components/   KanbanBoard, KanbanColumn, TaskCard, TaskForm, TaskDetail, TaskFilters
├── hooks/        useTasks, useCreateTask, useUpdateTask (optimistic), useDeleteTask
└── services/     tasksService + taskKeys

dashboard/
├── components/   DashboardPage, StatsCard, StatusChart, PriorityChart, RecentProjects, OverdueTasks
├── hooks/        useDashboardMetrics
└── services/     dashboardService

shared/
├── components/   Modal, Spinner, Button, Input, Badge, Navbar, PageLayout, Toast, ConfirmDialog
├── hooks/        useDebounce, useLocalStorage, usePageTitle
├── store/        authStore (Zustand + persist), toastStore (Zustand)
└── services/     apiClient (Axios + JWT interceptor)
```

---

## Technical decisions

### Screaming Architecture (frontend)

Features are top-level folders, not layer folders (`components/`, `pages/`, `hooks/` at the root). The folder name tells you what the app _does_, not how it's built. Adding a feature means adding one folder; deleting one means deleting one folder without touching others.

### Clean Architecture (backend)

Domain entities and use cases have no knowledge of Express, Prisma, or any framework. This makes use cases unit-testable by swapping repository implementations with mocks. It also future-proofs the codebase: switching from Prisma to raw SQL, or from Express to Fastify, is an infrastructure concern that doesn't touch the domain.

### React Query for server state, Zustand for client state

Server data (projects, tasks, metrics) lives in TanStack Query's cache — it handles loading, error, stale, and refetch logic automatically. Zustand is used _only_ for auth state that must persist to `localStorage`. This keeps global state minimal and avoids the "put everything in Redux" anti-pattern.

### Prisma ORM

Prisma's generated types flow end-to-end: the schema is the single source of truth. `TaskStatus` and `TaskPriority` enums are defined once in `schema.prisma` and typed everywhere they appear. No hand-maintained TypeScript interfaces that drift from the DB.

### SASS with BEM

No CSS-in-JS runtime cost and no component-library lock-in. BEM provides a consistent naming discipline that scales without collisions. SCSS modules (`@use` / `@forward`) keep the abstracts (variables, mixins) encapsulated.

### Optimistic updates (useUpdateTask)

Moving a task between Kanban columns updates the UI immediately before the server confirms. On error, the cache rolls back to the snapshot taken before the mutation. This is transparent to users on good connections and gracefully recovers on bad ones.
