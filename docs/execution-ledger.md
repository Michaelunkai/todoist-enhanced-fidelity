# Execution Ledger

## 2026-04-21

### Phase 1: Product forensics

- Confirmed the workspace was empty and needed a standalone repo bootstrap.
- Reached the authenticated Todoist web app through the Playwright extension bridge.
- Captured desktop screenshots of:
  - Today view
  - Keyboard shortcuts modal
  - Task detail view
- Recorded observable layout, density, keyboard shortcuts, metadata fields, and network route families.
- Wrote the first parity checklist in `docs/product-forensics.md`.

### Phase 2: Bootstrap

- Initialized a dedicated git repository in this folder.
- Added the initial README before major scaffolding.
- Added a persistent execution ledger for final reporting.

## 2026-04-22

### Phase 3: Foundation and architecture

- Replaced the scaffold identity with the real `todoist-enhanced-fidelity` package contract.
- Removed `scaffold-temp/` and moved the Todoist screenshot artifacts into `docs/forensics-assets/`.
- Added the full root script contract for dev, build, typecheck, lint, tests, Prisma, and studio commands.
- Added `docker-compose.yml`, `.env.example`, a production Dockerfile, and the parity matrix document.
- Added the Prisma 7 configuration layer with `prisma.config.ts`.

### Phase 4: Data, auth, and server layers

- Implemented the Prisma schema for auth, workspace, project, section, task, recurrence, label, comment, reminder, and view-preference domains.
- Added a realistic seed script with starter workspace data, projects, sections, labels, tasks, comments, reminders, and recurrence examples.
- Implemented Auth.js/NextAuth v4 integration with GitHub OAuth, Prisma-backed sessions, and personal-workspace bootstrap helpers.
- Added server-side workspace/session helpers, serializers, view queries, and a typed `/api/sync` command layer.

### Phase 5: App shell and Todoist-style UI

- Implemented the `/login` route, authenticated `/app/*` shell, sidebar, quick add, quick find, shortcuts modal, and route-backed task detail surface.
- Added Inbox, Today, Upcoming, Filters & Labels, Reporting, project, and task routes.
- Implemented task editing, comment creation, subtask creation, reminder creation, and completion/reopen flows through the sync route.

### Phase 6: Verification

- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm run test` passed.
- `npm run test:e2e` passed after installing Playwright Chromium.
- A clean production build passed from a copied `C:` workspace.

### Remaining blockers

- Local Docker-backed Postgres verification is blocked because Docker Desktop's Linux engine pipe is unavailable on this machine.
- Production build execution from the live workspace path on `F:\` is blocked by filesystem behavior specific to that drive (`Ventoy`), even though the same repo builds successfully from a copied `C:` path.
- Real OAuth and deployment verification remain blocked until valid GitHub OAuth, database, and hosting credentials are provided.

## 2026-04-22 Continued

### Database and browser verification

- Verified Docker Desktop was available and brought up local Postgres with `docker-compose up -d postgres`.
- Created and applied the first migration at `prisma/migrations/20260421225311_init/migration.sql`.
- Updated the Prisma 7 seed path to use the Postgres adapter and verified `npm run db:seed`.
- Made `npm run test:e2e` self-contained by starting Docker Postgres, deploying migrations, reseeding, and then running Playwright.
- Added and passed browser checks for:
  - login page
  - seeded Inbox shell
  - quick add mutation
  - seeded task detail route and metadata controls

### Follow-up fixes discovered during verification

- Fixed a hydration mismatch in reminder rendering by replacing locale-dependent output with stable formatting.
- Added a real `role="dialog"` to the overlay dialog so quick add is accessible and testable.
- Removed brittle `.next/dev/types` includes from `tsconfig.json`.
- Expanded ESLint ignores to skip transient Playwright artifact folders.

### Current hard blockers after verification

- `npm run build` still fails only from the live `F:\study\projects\Web_Development\Fullstack\todoist-enhanced` workspace with `EISDIR ... readlink ... route.ts`, indicating a drive/filesystem issue outside the app code.
- A clean copied workspace on `C:` still builds successfully, so the repo itself is buildable when the underlying filesystem supports Next's path handling.
- Real GitHub OAuth, Vercel deployment, and Neon verification remain blocked by missing credentials/access.
