# AGENTS.md

## Priority Order
1. Correctness & data integrity
2. Security & least privilege
3. Backward compatibility
4. Simplicity & maintainability
5. Speed

## Architecture
- Keep UI/presentation separate from business rules and data access.
- Do not call databases or external APIs directly from UI components.
- Validate inputs at system boundaries and keep calculations deterministic.

## Boundaries (Do Not Touch Without Approval)
- Secrets, `.env*`, credentials, private keys
- Already-applied database migrations
- Generated artifacts / build outputs unless explicitly requested
- Destructive commands (`rm -rf`, DB drops, `git push --force`, prod deploys)

## Working Rules
- Inspect relevant files and existing patterns before editing.
- Keep changes scoped to the task; do not refactor unrelated modules.
- Do not suppress type/lint errors (`@ts-ignore`, `any`, `eslint-disable`) to pass builds.
- Never log secrets, tokens, or PII.

## Before Coding
- For multi-file, schema, auth, or architectural changes, reply briefly with: scope & files to touch, approach & data/contract impact, and risks or open questions.
- For small or isolated fixes, state the change in 1–2 lines and proceed.

## Commands
- Run the project's relevant typecheck, lint, and test commands for the touched areas, and report exact commands and results.
  - `npm run typecheck`
  - `npm run lint`
  - `npm test`

## Versioning
- Every change to the app bumps the version: PATCH for fixes, MINOR for new features, MAJOR for breaking changes (data or catalog format, removed features, reinstall needed).
- Keep `app.json`, `package.json` and `package-lock.json` in step, raise `android.versionCode` by 1, and add a `CHANGELOG.md` entry.

## Handoff (Required)
- Summary of changes & file list (created/modified/deleted)
- Exact verification commands run & actual results (state what was NOT run)
- Remaining risks, migrations, or follow-ups

## Project Layout
- `src/domain` – pure business rules (tested)
- `src/data` – network, files, device storage
- `src/state` – use cases exposed to the UI
- `src/ui`, `src/app` – presentation and routes
- `content` – empty starter catalog bundled in the app (published data lives in `dlugyi/lawpdf`)
