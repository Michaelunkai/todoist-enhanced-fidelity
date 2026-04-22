# Todoist Enhanced Fidelity

Todoist Enhanced Fidelity is a production-oriented Todoist-style task application focused on observable parity with the Todoist web app: dense productivity UI, a restrained visual system, a persistent sidebar shell, task-detail modal flows, and a sync-style backend.

## Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Prisma ORM
- PostgreSQL
- Auth.js with GitHub OAuth and Prisma-backed sessions
- Vitest and Playwright

## Current Scope

This repository now contains the application foundation required by the fidelity master plan:

- Prisma schema for auth, workspace, project, section, task, recurrence, labels, comments, reminders, and view preferences
- Todoist-style route map under `/app/*`
- Query and sync API surfaces
- Protected shell architecture with login and workspace bootstrap helpers
- Local Postgres development contract through Docker Compose
- Unit, integration, and E2E test harnesses

## Routes

- `/login`
- `/app/inbox`
- `/app/today`
- `/app/upcoming`
- `/app/filters-labels`
- `/app/reporting`
- `/app/project/[projectIdOrSlug]`
- `/app/task/[taskId]`

## Local Setup

1. Copy `.env.example` to `.env`.
2. Start Postgres with `docker-compose up -d postgres`.
3. Install dependencies with `npm install`.
4. Generate the Prisma client with `npm run db:generate`.
5. Run migrations with `npm run db:migrate` during development or `npm run db:deploy` for an existing migration set.
6. Seed demo data with `npm run db:seed`.
7. Start the app with `npm run dev`.

## One-Liner Local Launch

Run this from the repo root:

```powershell
npm run local:open
```

That one command now does the whole local launch plan for you:

- starts Docker Desktop if it is not already ready
- starts the local Postgres container
- waits for Postgres readiness
- installs dependencies if `node_modules` is missing
- regenerates Prisma client
- applies migrations
- reseeds the demo workspace
- kills stale local dev listeners on `3000` and `3001`
- starts Next.js with `DEV_AUTH_BYPASS=1`
- waits for `/app/inbox` to return successfully
- opens Chrome to `http://127.0.0.1:3000/app/inbox`

Implementation file: [scripts/Open-LocalApp.ps1](./scripts/Open-LocalApp.ps1)

## Production URL

Live deployment:

- https://todoist-enhanced-fidelity.netlify.app

## Script Contract

- `npm run dev`
- `npm run local:open`
- `npm run build`
- `npm run start`
- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run test:unit`
- `npm run test:integration`
- `npm run test:e2e`
- `npm run db:generate`
- `npm run db:deploy`
- `npm run db:migrate`
- `npm run db:seed`
- `npm run db:reset`
- `npm run db:studio`

`npm run test:e2e` now starts Docker Postgres, applies migrations, reseeds the database, and then runs Playwright.

## Auth Configuration

Production auth is GitHub OAuth through Auth.js.

Required variables:

- `AUTH_SECRET`
- `AUTH_GITHUB_ID`
- `AUTH_GITHUB_SECRET`
- `DATABASE_URL`

For local implementation and test verification without a configured OAuth app, `DEV_AUTH_BYPASS=1` allows the repo to resolve the seeded demo user without enabling an anonymous production path.

## Product Fidelity References

- [Product Forensics](./docs/product-forensics.md)
- [Parity Matrix](./docs/parity-matrix.md)
- [Execution Ledger](./docs/execution-ledger.md)

## Known Remaining Gaps

The repository foundation now targets the full fidelity plan, but true production completion still depends on:

- configured GitHub OAuth credentials
- authenticated production sign-in verification against the live Netlify deployment
- a final parity walkthrough against the live Todoist product after the full interaction layer is finished
