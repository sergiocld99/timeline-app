---
name: run-local
description: Use this skill to run, restart or stop the full stack (backend, statistics-service, frontend-v2) without Docker, or when the user says things like "levantar la app", "correr en local", "sin docker". Preferred over Docker on Windows, where memory is limited.
user-invocable: true
---

# run-local

Runs the three services directly on the host. Docker is not needed for validation on Windows
(see the commit rule in the root `CLAUDE.md`).

## Preconditions

- Node 24 and Java 21.
- A root `.env` whose MongoDB URIs are reachable from the host (`mongodb://mongo:27017` only
  resolves inside Docker). Never print its values: they contain credentials.
- Ports 3000, 8081 and 3002 free. If the containers hold them, run `docker compose stop`.
- Dependencies installed (`npm install` in `backend/` and `frontend-v2/`).

## Start

Run each one **from the repo root**, as a separate background task, so they pick up the root `.env`:

```bash
node backend/index.js
java -Xmx256m -jar statistics-service/target/quarkus-app/quarkus-run.jar
npm --prefix frontend-v2 run dev -- -p 3002
```

- Build the jar first if it is missing or `statistics-service/` changed:
  `cd statistics-service && ./mvnw package -DskipTests`
- `-p 3002` is required: `next dev` defaults to 3000, which is the backend's port.
- Restart the backend after changing it; the frontend hot-reloads.

## Check

```bash
curl -s -o /dev/null -w '%{http_code}\n' 'localhost:3000/api/travels?limit=1&skipStats=true&userId=1'
curl -s -o /dev/null -w '%{http_code}\n' localhost:3002/en
```

The first load of each page takes about 20 seconds while it compiles. Then give the user the URL
(http://localhost:3002/en) and the list of things to look at.

## Notes

- `next dev` generates `frontend-v2/AGENTS.md`. Leave it out of commits unless the user wants it.
- The E2E suite is safe to run against the real database: `creator` and `crosses-delete` only touch
  travels dated August/September 2099 and crosses named "E2E Cross Delete...", and clean up before
  and after each test. Use `cd e2e && npx playwright test --workers=2` to avoid running out of memory.
- Stop only the tasks you started, by task id.
