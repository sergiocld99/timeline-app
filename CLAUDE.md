# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Timeline App: a full-stack app for tracking travels, visits, and locations with interactive maps and statistics. It's a polyglot monorepo with three runtime services plus an E2E test package:

- `backend/` — Node.js + Express 5 API (ESM, port 3000). Writes to MongoDB; owns all business logic and data mutation.
- `statistics-service/` — Java 21 + Quarkus 3 microservice (port 8081). Read-only MongoDB access; computes travel/visit stats and map geometry.
- `frontend-v2/` — Next.js 16 (App Router, Turbopack) + React 19 + TypeScript (port 3002).
- `e2e/` — Playwright test suite against the running stack.

The stats service is being incrementally strangler-figged out of the Node backend (see `docs/ADR.md` and `.agent/IMPLEMENTATION_NOTES.md`): Quarkus only reads from MongoDB, Node.js still owns all writes. Frontend calls the stats service first with fallback to the monolith where applicable.

## Commands

### Full stack (Docker)
```bash
docker compose up --build -d
```
**Always pass `--build` after touching `frontend-v2/` or `backend/` source** — Next.js/node_modules are cached in the container and stale code will silently keep running otherwise.

**For frontend-only changes, prefer `cd frontend-v2 && npm run dev` over rebuilding the Docker container** when running Playwright MCP verification — it's much faster than a full `docker compose up --build`. Only rebuild the container when the change needs the full stack (backend/stats-service interaction) or before a final end-to-end check.

After a backend dependency bump add `-V` (`docker compose up --build -d -V`): the anonymous `node_modules` volume otherwise keeps the old packages.

### Full stack without Docker (preferred on Windows)
Use the `run-local` skill (`.claude/skills/run-local/SKILL.md`).

### Backend (Node/Express)
```bash
cd backend
npm install
npm start          # node --watch index.js
npm test           # node --test (runs backend/test/*.test.js)
node --test backend/test/travelRules.test.js   # run a single test file
```

### Manual API calls
`curl-examples/` has known-good curl one-liners against the running backend (start the stack first, with or without Docker). Check there before hand-writing a curl against `/api/*` — a request missing `userId` silently returns empty/guest data instead of erroring, which is the most common reason a manual check looks broken when it isn't.

### Frontend (Next.js)
```bash
cd frontend-v2
npm install
npm run dev -- -p 3002   # Turbopack dev server, http://localhost:3002
npm test            # vitest (tests live in frontend-v2/tests/)
npm run build
npm run lint         # MANDATORY before finishing any frontend task
```

### Statistics service (Quarkus)
```bash
cd statistics-service
./mvnw quarkus:dev          # hot-reload dev mode, http://localhost:8081
./mvnw clean package        # build
./mvnw test                 # run tests
```

### E2E (Playwright)
```bash
cd e2e
npm install
npm test          # playwright test
npm run test:ui   # interactive UI mode
npm run codegen   # record new tests
```

## Architecture

### Backend (`backend/`)
Layered Express app, ESM modules throughout:
- `routes/` → `controller/` → `services/` → `models/` (Mongoose schemas)
- `domain/` — pure business rules independent of persistence (`travelRules.js`) and value objects (`domain/value-objects/Distance.js`, `Money.js`)
- `events/` — a small in-process EventEmitter (`travelEvents.js`) with `publisher.js`/`subscriber.js`; e.g. updating a Travel emits `TRAVEL_UPDATED`, which `subscriber.js` uses to keep the related Visit in sync (`visitService.updateVisitFromTravel`). Check `events/subscriber.js` when tracing side effects that aren't obvious from the controller alone.
- `error/businessRuleError.js` — custom error type for domain rule violations
- Entities: Travel, Visit, Location, Cross, User, KnownCenter — see `backend/API_DOCUMENTATION.md` for the full endpoint reference (query params, request/response shapes) before adding or changing routes.
- Tests live in `backend/test/*.test.js` using the built-in `node:test` runner (no Jest/Mocha).

### Statistics service (`statistics-service/`)
Quarkus 3, package `com.timeline.stats`, MongoDB via Panache (read-only), reactive (Mutiny `Uni`/`Multi`). Consolidated endpoint `POST /api/v2/stats/travels/from-ids` returns totals + map geometry (center of gravity, zoom viewpoint) in one round trip so the frontend avoids duplicate Mongo queries and keeps the map/stat totals atomically consistent — see `docs/ADR.md` ADR 001 before changing this contract.

### Frontend (`frontend-v2/`)
Next.js App Router, i18n via `next-intl` (locales `en`/`es`, default `en`; routing config in `src/i18n/routing.ts`). **All routes live under `src/app/[locale]/`** — there is no `src/pages/`; don't look for one.

Page pattern: `src/app/[locale]/<route>/page.tsx` (Server Component entry) pairs with a Client Component in `src/components/pages/<Route>PageClient.tsx` for interactivity.

- `src/services/` — API client wrappers per entity (`TravelService.ts`, `VisitService.ts`, etc.), calling the Node backend and/or the stats service.
- `src/hooks/`, `src/contexts/` (`DateRangeContext`, `UserContext`), `src/providers/` (incl. `QueryProvider.tsx`) — data/state layer.
- `src/components/buttons/` — icon/action buttons are extracted here as their own components (e.g. `BarViewBtn`), sharing a `ButtonProps` type from `src/types/props.d.ts`. Follow this pattern for new action buttons rather than inlining them in pages.
- Server state: **TanStack Query** is standard for everything server-derived. Global `staleTime` is 60s (`QueryProvider.tsx`) — don't override locally without a specific reason. Use consistent, sorted-ID `queryKey`s so identical requests (e.g. map + table both needing the same travel stats) dedupe automatically instead of double-fetching.
- Styling: Tailwind CSS v4 + shadcn/ui (`Input`, `Button`, `Card`, `Table`, etc.), mobile-first.
- Maps: Leaflet / react-leaflet. Charts: Recharts.

Hook/component conventions:
- Declare all hooks and state at the top of a component/custom hook, before handlers or other logic.
- Prefer triggering side effects (e.g. auto-filling a distance when a destination changes) inside event handlers via imperative calls (`queryClient.fetchQuery`) rather than `useEffect`, so users can override auto-filled values without the effect fighting back.
- Check readiness flags (e.g. `areStatsReady`) before rendering components that depend on backend-calculated stats, to avoid inconsistent UI states.
- If a chunk of inline JSX computes several derived variables before its `return`, extract it — but only if the resulting component/function stays at **5 props or fewer**. If extracting would need more props than that, keep it inline (or as a local closure function inside the parent) instead of prop-drilling; a component that needs its own derived data (e.g. counts from a `cells` array) should compute it internally from a raw prop rather than receiving it pre-computed.
- Shared/domain types (data shapes used across more than one component) belong in `src/types/*.d.ts`, not declared inline in a component or builder file — see the existing per-entity files there (`chart.d.ts`, `travel.d.ts`, etc.) for where a given shape belongs.
- **Always use `type`, never `interface`, for every type declaration** (props, context values, domain shapes, etc.) — this is the repo-wide golden rule. `type` composes with unions/intersections/utility types and avoids `interface` declaration merging; the whole `frontend-v2/` codebase is standardized on it. Local component props follow the `type Props = { ... }` convention (see `TravelTableFooter.tsx`); shared props use named `type ...Props` in `src/types/props.d.ts`.

ESLint enforces `import/order` (type → builtin → external → internal → parent → sibling → index, with blank lines between groups) and `consistent-type-imports`. Run `npm run lint` after any frontend change — it's required for CI (GitHub Actions) to pass.

## Release branches

`main` only holds published versions. Work for the next one goes to `release/X.Y.Z`, created from `main`.

- Branch from the open release branch and point the PR to it, with the milestone of that version. Merge these PRs with **squash**.
- Keep a single release branch open. The next one starts from `main` once the previous one is merged.
- Urgent fixes for the published version go to `main`; then merge `main` into the open release branch.
- Once the highest COD of the version in `CHANGELOG.md` reaches about 18, close the release:
  1. Add the date to its changelog heading.
  2. Open a PR from `release/X.Y.Z` to `main` and merge it with **a merge commit, never squash**: squashing loses the commit of each PR and makes both branches diverge.
  3. Publish the GitHub release from `main`, with the tag `vX.Y.Z`.
- Creating or closing a release is the user's decision: never do it without being asked.

## Cross-cutting rules

- **When you find a pre-existing bug** (not introduced by the current change) while working on something else, don't fix it inline and don't open a GitHub issue silently — tell the user what you found and ask for confirmation before filing the issue.
- **Validate the running app before `git commit`.** On Windows, Docker is not required: running the affected services locally (`run-local` skill) is enough, and for UI changes the user's confirmation that it looks right there is the gate. On other systems, run `docker compose up --build -d` first in that session, as the final check that the full stack builds and runs.
- **Never commit UI changes without explicit user confirmation that the rendered UI is correct.** After making a UI change, rebuild/restart the stack, tell the user how to check it, and wait for them to verify and say it looks right before committing — don't commit on lint/build/typecheck alone. (For non-UI changes, the validation rule above remains the final gate.)
- **Every hook change ships with unit tests.** Whenever you add or modify a hook (anything under `frontend-v2/src/hooks/` or a custom hook anywhere in the frontend), add or extend the matching vitest spec under `frontend-v2/tests/` — hook logic is deterministic and unit-testable, so a behavioral hook change without a test is incomplete, and `npm test` must pass before finishing the task.
- **Software Design Documents**: non-trivial features or architectural changes should get a doc in `docs/sdd/` (copy `template.md`) before implementation.
- **Comment length (max 3 lines)**: never write a comment longer than 3 consecutive lines, including `//` blocks and JSDoc. Keep the rationale short; move longer explanations to `docs/sdd/` or the PR description instead. See `.agent/WORKFLOW_RULES.md` for details.
- **Change distribution table when editing**: when a response includes file edits, end it with a two-column table showing the share of changed lines in `backend`, `frontend-v2` and `statistics-service`. Omit the table on read-only or conversational replies. Compute it from `git diff origin/<base> --numstat`, where `<base>` is the open release branch (or `main` if there is none), plus untracked files (`git ls-files --others --exclude-standard`), count additions + deletions grouped by the first path segment, ignore other folders and binaries, and round to one decimal. See `.agent/WORKFLOW_RULES.md` for the exact format. This is distinct from the PR-size/COD calculation and never authorizes editing `CHANGELOG.md`.
- **CHANGELOG.md is manually curated** — never edit it directly; the team fills it in by PR number/subject. The one exception is the `changelog-cod` skill, which computes the PR size using the same formula as `.github/workflows/pr-compliance.yml` and appends the resulting `CODn-XXX` entry — only invoke it explicitly (e.g. via `/changelog-cod`), never edit the file ad hoc.
- **When a PR fixes/touches E2E tests** (`e2e/tests/*.spec.ts`), add the `e2e` label to the PR.
- **MongoDB is shared** across backend (writes, via Mongoose) and statistics-service (reads only, via Panache) — Mongoose schemas are app-level validation only and don't constrain what Quarkus can read. Don't add write paths to the stats service.
- Architectural decisions belong in `docs/ADR.md`; check it before changing the stats/map consolidation contract.
- **Travel/Visit timestamps are not true UTC instants.** `startTime`/`endTime` (and similar date fields) are written straight through with no timezone conversion anywhere in the backend write path (`controller/travelController.js`) — the client bakes Argentina wall-clock digits into the ISO string before sending it (see `frontend-v2/src/utils/index.ts`'s `getArgentineCurrentTime`/`convertToArgentineTime`, which does `date.setHours(date.getHours() - 3)` before serializing). So a stored value like `2026-07-04T11:55:00.000Z` means "11:55 Argentina time," not 11:55 UTC. Any consumer (frontend, statistics-service, external clients like the Android app) must read these fields as literal Argentina wall-clock digits — format/display in UTC (offset 0), not with a real `America/Argentina/Buenos_Aires` (UTC-3) conversion, or the result will be off by 3 hours.
