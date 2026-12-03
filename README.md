# Local Heroes – Frontend

React 19 + Vite + TypeScript + Tailwind CSS v4. It talks to the REST API in the sibling repo
`../Backend` (see its `CLAUDE.md` and `docs/api-overview.md`).

The pages are a **functional skeleton**: every step of the agreed flow (BPMN v3) works against
the Backend, with plain HTML and **no styling on purpose**. The design team adds the look later;
the landing sections in `src/components/` are theirs and are shown on the home page.

## Getting started

```bash
# 1. Start the Backend (MySQL in Docker + the API on port 3000), see ../Backend/README.md
cd ../Backend && docker compose up -d && npm run dev

# 2. Start the Frontend
cd ../Frontend && npm install && npm run dev   # http://localhost:5173
```

`VITE_API_BASE_URL` in `.env` is the Backend's address (e.g. `http://localhost:3000`, without
`/api`; see `.env.example`). Left unset, the app calls `/api` on its own origin and Vite proxies
that to `http://localhost:3000`. `.env` is git-ignored: never commit it.

Demo accounts come from the Backend seed (`npm run db:seed` there): the administrator
`beheerder@localheroes.nl` with the seed's demo password. Club accounts are created by the
administrator under **Clubs**; parents sign up themselves. There is one login form for every role:
the Backend knows from the email which account it is.

| Script            | What it does                               |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Dev server with hot reload                 |
| `npm run build`   | Type check (`tsc -b`) and production build |
| `npm run lint`    | oxlint                                     |
| `npm run preview` | Serve the production build                 |

Before a PR: `npm run build && npm run lint`.

## Structure

```text
src/
  app/            paths.ts (every URL), router.tsx (routes + role guards), layout/AppLayout.tsx
  features/<x>/   One folder per feature, mirroring the Backend's features:
    api.ts          The feature's requests and DTO types ("Mirrors Backend ..." comments)
    pages/          One component per route
    components/     Parts used by the pages
  shared/
    api/            httpClient (the only place that calls fetch), ApiError, tokenStore
    hooks/          useAsync (load data), useSubmit (forms and buttons)
    ui/             Unstyled building blocks: form fields, AsyncContent, ErrorMessage, pagination
    lib/            Dutch labels for API enums, form helpers
  components/     The design team's landing sections
```

Features: `auth` (login per role, parent sign-up, password change, `RequireRole`), `activities`
(list with preview and filters, details), `children`, `savedActivities`, `interests`, `profile`,
`eligibility` (Jeugdfonds questionnaire), `funds`, `club` (dashboard, own activities), `admin`
(review, clubs, parents, funds), `sports`, `home`.

## Conventions

- **Layers:** page → feature `api.ts` → `shared/api/httpClient`. Pages never call `fetch`.
- **Types mirror the Backend DTOs.** When an endpoint changes in the Backend, update the feature's
  types in the same PR.
- **The Backend decides.** `RequireRole` only chooses what to show; the API checks every request.
  A 401 clears the stored token, so the app returns to the logged-out state.
- **Errors:** `useSubmit` / `useAsync` keep the error; `ErrorMessage` shows it, and
  `fieldError(error, 'field')` puts a validation message next to its field (paths like
  `schedules.0.startTime` or `club.name`).
- **Money stays a string** (`"12.50"`). Cost items are shown one by one, never added up.
- **Children:** only what the Backend stores (birth year and month, optional name and sports).
- **UI text is Dutch, code is English.** Enum labels live in `shared/lib/labels.ts`.
- **Filters live in the URL** (`?sportId=1&page=2`), so a filtered list survives a reload.
- **Component files export only components** (fast refresh); helpers go in a `.ts` file next to
  them, e.g. `club/clubForm.ts`.
- **No styling in the skeleton.** Leave classes out of new pages; the design team styles the
  shared `ui/` components and the pages in one pass.

## The flow (BPMN v3) and where it lives

| BPMN step                                                  | Route                                    |
| ---------------------------------------------------------- | ---------------------------------------- |
| Start: explore activities / Jeugdfonds info                | `/`                                      |
| Browse; visitors see a preview of 2                        | `/activiteiten`                          |
| Details (login needed, else "Please sign up first")        | `/activiteiten/:id`                      |
| Sign up, optionally add a child, return to the page        | `/aanmelden`, `/aanmelden/kind`          |
| Filter for a child, save per child, show interest          | `/activiteiten?childId=`, details page   |
| Children, saved activities, interests, profile             | `/mijn/...`                              |
| Jeugdfonds info and questionnaire                          | `/jeugdfonds`, `/jeugdfonds/vragenlijst` |
| Club: temporary password, dashboard, activities, interests | `/wachtwoord`, `/club/...`               |
| Admin: review (approve / needs changes / reject)           | `/beheer/activiteiten`                   |
| Admin: create clubs, representatives, block clubs/parents  | `/beheer/clubs`, `/beheer/ouders`        |
| Admin: sports (used by activities and children's favourites) | `/beheer/sporten`                      |
| Admin: funds                                               | `/beheer/fondsen`                        |

Not built (missing in the Backend too): notifications, the privacy statement at sign-up, keeping
the old version of an edited activity, forgotten password.
