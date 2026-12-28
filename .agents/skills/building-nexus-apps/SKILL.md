---
name: building-nexus-apps
description:
  Build, run and check this Indent app, from the outcome a person asks for to a page that works.
  Use when you change its server code, migrations or UI, or test it with indent app dev.
---

# Building Nexus apps

The app has three parts:

- `server/`: queries, mutations, `onSchedule` cron handlers, `onSession` callbacks, and the
  functions they call. Queries and mutations answer at `/api/<file>/<export>`; schedule handlers
  can be triggered locally at `POST /_schedules/<file>/<export>`.
- `migrations/`: the SQLite schema, as numbered SQL files.
- `ui/`: a React app with `@indent-com/ui` components and Tailwind. It imports queries and mutations from `server/`.

The API reference is the SDK's declarations in `node_modules/@indent-com/nexus-sdk/dist/`:
`index.d.ts` for server code, `react.d.ts` and `client.d.ts` for the UI. Run `indent app types`
before writing server code so `integrations.d.ts` is on disk: it declares every connected
integration (such as `MCP_Linear["acme"]`) and every `indent.*` operation (including
`indent.sessions.start`).

- [local-testing.md](local-testing.md): start `indent app dev`, call entrypoints, read the
  database, time calls, check the UI. Read it before running anything.
- [gotchas.md](gotchas.md): known problems and their workarounds. Read it before debugging.

## The loop

1. **Outcome.** Restate what the person wants in one sentence. Ask only if two readings lead to
   different apps.
2. **Source of truth.** Find the existing definition of every number before writing code, such as
   a query, a report or a number someone already trusts. Copy it; don't reinvent a metric.
3. **Build a page in a loop.** Write a query and call it with curl to see its JSON. Write the
   component that shows it. Open the page and take a screenshot.
4. **Check.** Call every entrypoint with curl, read the database, and time each call against the
   30 s limit ([local-testing.md](local-testing.md)).
5. **Reconcile.** Reproduce a number someone already trusts, exactly, from an independent source.
   If it doesn't match, find out why before you show it.
6. **Screenshots.** Light and dark. Look at them, and fix what looks off.

## Rules

- **Explicit caching.** Either `cache.get` with a stated `freshFor`, or a `refresh` mutation that
  writes rows to the app's database and queries that read them. The UI shows when the data was
  loaded. Never serve stale data silently.
- **Schedules and agent sessions.** Never a browser loop that polls or calls a mutation until it's
  done. Every entrypoint and handler has a 30 s limit. For recurring work, export
  `onSchedule("<5-field cron>", fn)` (optionally prefixed with `CRON_TZ=<IANA zone>`). For work
  that needs an agent or LLM, call `indent.sessions.start` (with an `output` JSON schema and an
  `onSession` handler as `then`); those sessions inherit organization connections only, and deliver
  structured results as `event.type === "output"` (`event.data`).
- **No text-packing.** Don't pack rows into strings to get past an integration's size limit.
  Treat integration results as typed data.
- **No personal installations.** Never point the app at one person's installation: every viewer
  would read that person's data. Use `.me` for the viewer's own account, or an organization
  installation.
- **Say the basis of every number**: which days and time zone, and what is excluded. Label
  estimates.
- **A finished UI.** Stat tiles for headline numbers, real charts, loading, empty and error
  states for every read, and dark mode. Build it from the components in `@indent-com/ui`,
  which include charts, and Tailwind.
- **Test writes on your own objects.** Read freely; write only to something you created for the
  test, then clean it up.

## Done means

- Every entrypoint and `onSchedule` handler called with curl, inputs and outputs as expected,
  each under 30 s cold.
- The database holds what you expect (`indent app db`).
- Every number's basis stated, and at least one reconciled against an independent source.
- Light and dark screenshots that you looked at.
- `npm run typecheck` passes, after `indent app dev` wrote `integrations.d.ts`.
