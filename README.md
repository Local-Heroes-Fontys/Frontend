# Local Heroes – Frontend

Helps parents in Eindhoven find a sports activity for their child: discover sports and clubs, see
what an activity costs, and find financial help. React 19 + Vite + TypeScript + Tailwind CSS v4,
talking to the REST API in the sibling repo `../Backend`.

**New here? Read [CLAUDE.md](CLAUDE.md) first**: what the system is, the rules, and where
everything lives. Working with Claude Code? It reads that file automatically.

## Getting started

You need Node.js 24 and Docker (for the Backend's database).

```bash
# 1. Start the Backend: MySQL in Docker + the API on http://localhost:3000 (see ../Backend/README.md)
cd ../Backend && docker compose up -d && npm install && npm run db:deploy && npm run db:seed && npm run dev

# 2. Start the Frontend (in another terminal)
cd ../Frontend && npm install && npm run dev   # http://localhost:5173
```

### Configuration

Copy `.env.example` to `.env` if you need to change something. `VITE_API_BASE_URL` is the
Backend's address **without** `/api` (e.g. `http://localhost:3001` when port 3000 is taken; the
Backend's `CORS_ORIGIN` must then allow `http://localhost:5173`). Left unset, the app calls `/api`
on its own origin and Vite forwards that to `http://localhost:3000`. `.env` is git-ignored: never
commit it.

### Accounts for testing

- **Administrator** and a **club representative** come from the Backend seed (`npm run db:seed`);
  their emails and the demo password are in `../Backend/database/seed.ts`.
- **Parents** sign up themselves at `/aanmelden`.
- **More clubs:** log in as the administrator, **Clubs → Nieuwe club**. The new representative gets
  a temporary password and must change it at the first login.

There is one login form for every role: the Backend knows the role from the email.

## Scripts

| Script                 | What it does                                          |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Dev server with hot reload on http://localhost:5173   |
| `npm run check`        | Type check + lint + format check: run before every PR |
| `npm run build`        | Type check and production build into `dist/`          |
| `npm run typecheck`    | TypeScript only (`tsc -b`)                            |
| `npm run lint`         | oxlint                                                |
| `npm run format`       | Format every file with Prettier                       |
| `npm run format:check` | Check formatting without changing files               |
| `npm run preview`      | Serve the production build                            |

VS Code suggests the recommended extensions (oxlint, Prettier, Tailwind) when you open the folder.

## Documentation

- [CLAUDE.md](CLAUDE.md) – overview, status, rules, layout, naming
- [docs/architecture.md](docs/architecture.md) – how the app fits together
- [docs/flow.md](docs/flow.md) – the BPMN v3 flow: every step, its route and its files
- [docs/adding-a-feature.md](docs/adding-a-feature.md) – step by step, with code to copy
- [docs/contributing.md](docs/contributing.md) – branches, PRs, testing by hand, review checklist

## Troubleshooting

| Problem                                            | Cause and fix                                                                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| "De server is niet bereikbaar"                     | The Backend isn't running, or `VITE_API_BASE_URL` points to the wrong port. Restart `npm run dev` after changing `.env`. |
| Every request gives 404                            | `VITE_API_BASE_URL` ends in `/api`; leave that off.                                                                      |
| Another app answers on http://localhost:3000       | Port 3000 is taken: run the Backend with `PORT=3001` and set `VITE_API_BASE_URL=http://localhost:3001`.                  |
| "Er ging iets mis" with "removeChild" in details   | The browser translates the page. Turn translation off for this site and reload.                                          |
| Login works but pages say "niet voor jouw account" | You're logged in as another role. Log out and log in with the right account.                                             |
