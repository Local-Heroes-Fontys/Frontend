# CLAUDE.md

Context for Claude Code (and new team members) working in this repository. Read this first; the
`docs/` folder has the detail. Keep the **Status** section up to date when a feature is merged.

## What Local Heroes is

Local Heroes helps **parents in Eindhoven find a sports activity for their child**: discover sports
and clubs nearby, see what an activity really costs, and find financial help when the costs are a
barrier (_"Sport ontdekken. Kosten bekijken. Hulp vinden."_). Browsing works without an account.

Three kinds of users have accounts:

- **Parents** sign up themselves, add their children (birth year and month, optional name and
  favourite sports), save activities per child, show interest in activities and do the Jeugdfonds
  questionnaire. A visitor without an account sees a preview of two activities.
- **Club representatives** get an account from an administrator and manage their club's details,
  activities and costs, and follow up on interests.
- **Administrators** create clubs, review activities, block parents or clubs, and manage sports and
  funds.

This repo is the **React frontend**. The REST API lives in the sibling repo **`../Backend`**
(organisation `Local-Heroes-Fontys` on GitHub). The Backend decides everything that matters
(who may do what, validation, what a parent may see); this app shows it. The agreed user flow is
the **BPMN v3** diagram; [docs/flow.md](docs/flow.md) maps every BPMN step to a route and its files.

It is a Fontys group project, so several developers work here, some new to the stack:
**consistency with the existing features matters more than clever code.**

## Status

Last updated: 31 Dec 2026. `dev` is the stable branch; feature branches are compared against it.

- **Done:** the functional skeleton of the whole BPMN v3 flow against the Backend:
  - Home page in the brand design (hero with the two ways in: activities and Jeugdfonds info;
    how it works, financial help, sports from the API), and the brand header and footer on every
    page. Activity list (visitor preview of 2 + sign-up pop-up, filters
    in the URL, "for this child" filter), activity details with costs.
  - Sign-up (email + password, then optionally a child), one login for every role, password change
    (forced for a temporary password).
  - Parent: profile (optional name/phone) with children, saved activities per child, interests,
    Jeugdfonds info and questionnaire.
  - Club: dashboard with club details, own activities with review status, interests from parents.
  - Admin: activity review (approve / needs changes / reject), clubs and representatives,
    blocking parents and clubs, sports, funds.
  - The parent journey in the brand design (`app/layout/brand.css`, routes marked `BRAND` in
    `router.tsx`): activity list and details, showing interest, the account pop-up, sign up, log in,
    the child in two steps after sign-up, Jeugdfonds info and the check (one question per screen).
  - The activity review in the brand design: the admin's review queue as cards and the decision
    as three choice buttons (`/beheer/activiteiten`, `/:id`), and the club's own activities with
    their review result and the activity editor (`/club/activiteiten`, `/nieuw`, `/:id`). The
    editor works in four steps: about the activity, where and when, costs, then a check of
    everything before it goes to the administrator.
  - The other admin pages in the brand design: clubs as cards of one size (blocking in the card
    footer; the review queue and the clubs show 12 per page), parents and sports as tables
    (`table` in brand.css; a block per row on a phone), a club's details and a new club or
    representative with a note on the temporary password, funds as cards as parents see them.
    The filters and page of the clubs and parents lists live in the URL, like the review queue.
  - Card lists whose cards have the same parts (review queue, clubs, the club's own activities)
    keep every card the same size (`even-cards` in brand.css). The page buttons under every list
    (`PaginationControls`) start the new page at the top.
  - The parent's account pages in the brand design: profile and children, adding and editing a
    child, saved activities, my interests (same cards as the activity list), and the password page
    (shared with every role).
  - The texts of the parent pages reviewed: one name per place (see docs/architecture.md, "Labels
    and text"), and every link and button goes where its text says.
  - The club dashboard and the interests from parents in the brand design: the three ways in as
    cards, with a badge for what waits (activities to change, new interests); the interests as
    cards with the contact details and the status, filter and page in the URL.
  - Every page now has the brand design (`BRAND` on every route but the home page, whose
    sections style themselves). `skeleton.css` and the grey looks in `shared/ui` are left for a
    page that is added without the mark; they can go once the team agrees.
- **In review (`Admin-Statistics`):** the admin statistics dashboard from the business plan
  (Nov 2026) under `/beheer/statistieken`, with a side navigation (`StatisticsShell`): overview,
  demand, clubs (and one club, as a funnel from shown to opened to "Toon interesse"), financial
  help with the impact indicators L1-L9, today's offer, and four reports to print (or save as PDF)
  and download as CSV. Tiles say what they count ("Uitleg" with the definition, source and
  period; the plan's metric ids such as R1 stay in the code only), "Niet gemeten" is never shown
  as 0, charts are SVG without a library (`WeeklyChart`, `BarList`).
  The activity list, details, Jeugdfonds page and fund links send anonymous events
  (`useRecordStatistic.ts`). Parents see no phone or email of a club: "Toon interesse" is the
  only contact, and the statistics count that. Locally the numbers can be demo data (Backend
  `npm run statistics:demo`); the pages don't mark them. See
  `docs/flow.md#administrators-statistics-not-in-the-bpmn`.
- **Not built yet / known gaps:**
  - **No automated tests** (no Vitest yet). Verify by hand in the browser; see
    [docs/contributing.md](docs/contributing.md#testing-your-change).
  - Backend error messages are in English (e.g. "Invalid email or password"); they are shown as
    they come.
  - Footer links from the design that have no page yet (sports clubs, FAQ, about, contact, privacy
    statement, accessibility) are left out until those pages exist.
  - Texts still marked `TODO`: the Jeugdfonds information and the privacy statement at sign-up.
  - Missing in the Backend too: notifications, forgotten password, keeping the old version of an
    edited activity, a postcode at sign-up (to check that a family lives in Eindhoven).

## Tech stack (decided)

| Layer    | Choice                                                                         |
| -------- | ------------------------------------------------------------------------------ |
| UI       | React 19, function components and hooks only                                   |
| Build    | Vite 8 (dev server proxies `/api` to the Backend on port 3000)                 |
| Language | TypeScript 7, `strict` (`tsc -b` type checks), no `any`                        |
| Routing  | React Router 7 (`react-router`, data router: `createBrowserRouter`)            |
| Styling  | Tailwind CSS v4 (`@import "tailwindcss"` in `index.css`, theme in `@theme`)    |
| HTTP     | Native `fetch`, only inside `src/shared/api/httpClient.ts`                     |
| State    | React state + one context (`AuthProvider`); no Redux, no React Query (decided) |
| Quality  | oxlint, Prettier (single quotes, width 100, same as the Backend)               |
| Node     | Node.js 24, npm                                                                |

**Do not add a dependency** (UI kit, form library, state library, date library, axios, ...)
without the team agreeing first. The existing helpers cover what the app needs.

## Repository layout

```text
src/
  main.tsx              Entry point: renders <App /> into index.html
  index.css             Tailwind import, theme colours and type sizes, font, and the shared
                        utilities `focus-ring`, `page-container` and `brand-shape`
  app/                  Wiring the app together (no feature logic)
    App.tsx             AuthProvider + RouterProvider
    router.tsx          Every route, and which role may open it
    paths.ts            Every URL of the app (never type a path by hand)
    layout/             AppLayout, SiteHeader (brand top bar, role links), SiteFooter,
                        RouteErrorPage, skeleton.css, brand.css
  features/<feature>/   One folder per feature, named like the Backend's feature (camelCase)
    api.ts              The feature's requests and the DTO types (mirror the Backend)
    types.ts            Only when the types are large or used by many features (activities, auth)
    pages/              One component per route, named <Something>Page.tsx
    components/         Parts of this feature's pages
    <helper>.ts         Non-component logic of the feature (e.g. useActivityFilters.ts, clubForm.ts)
  shared/               Used by several features; knows nothing about any one feature
    api/                httpClient (the only fetch), ApiError/NetworkError, tokenStore, shared types
    config/env.ts       The only place that reads import.meta.env
    hooks/              useAsync (load data), useSubmit (forms and buttons), useDebouncedValue
                        (a search field that loads once typing pauses)
    lib/                labels.ts (Dutch labels for API enums), forms.ts (form helpers),
                        format.ts (formatDate, formatEuro, formatCount, formatPercent)
    ui/                 Building blocks: FormFields, Card, StatusBadge, AsyncContent, ErrorMessage,
                        PaginationControls, ArrowLink (brand button link), ArrowTextLink (text
                        link with an arrow), BrandCard (card with the orange tab), Wordmark (logo),
                        Panel (block in the brand shape), Eyebrow (small label above a title),
                        Actions (row of buttons and links), ProgressBar, WithAside (form + side info),
                        LeaveFormDialog (asks before leaving a form with unsaved changes)
docs/                   Architecture, the BPMN flow, how to add a feature, contributing
```

Features: `activities`, `admin`, `auth`, `children`, `club`, `eligibility` (Jeugdfonds
questionnaire), `funds`, `home` (incl. the design team's landing sections), `interests`, `profile`,
`savedActivities`, `sports`.

## Rules that matter

1. **Layers.** page → component → feature `api.ts` → `shared/api/httpClient`. Only `httpClient.ts`
   calls `fetch`. Pages and components never build URLs to the API or read the token.
2. **The Backend is the source of truth.** Every type in an `api.ts` mirrors a Backend DTO (say
   which: `// Mirrors Backend src/types/children.types.ts.`). Never invent a field, an endpoint or a
   rule the Backend doesn't have; read `../Backend/docs/api-overview.md` and the Backend's
   `src/types/`. If something is missing in the Backend, stop and say so: don't fake it in the
   frontend.
3. **No hardcoded data.** Sports, clubs, activities, funds, questions, statuses: everything comes
   from the API. What may be fixed in the code: UI text, Dutch labels for API enum values
   (`shared/lib/labels.ts`, one place), and URLs (`app/paths.ts`, one place).
4. **Loading data:** `useAsync(load, key)` + `<AsyncContent state={...}>`. Put everything the
   request depends on in the `key`. Never `useEffect` + `fetch` + `useState` by hand.
5. **Changing data:** `useSubmit(action)` gives `submit`, `submitting`, `error` and `reset` (clears
   the error, e.g. on another step of a form). Show the error with `<ErrorMessage error={error} />`
   and put field messages next to their field with `fieldError(error, 'fieldName')`. Disable the
   button while `submitting`.
6. **Forms use the shared fields** from `shared/ui/FormFields.tsx` (`TextField`, `TextAreaField`,
   `SelectField`, `CheckboxField`). A field the user may leave empty gets `optional` (the label then
   says "(optioneel)"); every other field gets `required`. Match what the Backend requires. A value
   that is shown but can't be changed is a `readOnly` field.
7. **Access is decided by the Backend.** `RequireRole` in `router.tsx` only decides what to show;
   every route that needs a login is wrapped (`parent(...)`, `club(...)`, `admin(...)`,
   `only(ANY_ACCOUNT, ...)`). The logged-in account comes from `useAuth()` /
   `useAccountOfRole(role)`, never from the URL.
8. **Privacy, as in the Backend.** Ask only what the Backend stores; children: birth year and month
   (never the day), optional name and favourite sports. Blank optional text becomes `null`
   (`blankToNull`). Tell the user who will see their data (e.g. what a club receives on "Toon
   interesse"). Never log personal data with `console.log`.
9. **Money is a string** (`"12.50"`): show it as is, never `Number()` it, never add cost items up.
10. **Navigation:** links use `<Link to={paths.x}>` and `navigate(paths.x)`; new URLs are added to
    `paths.ts` first. List filters and page numbers live in the URL (see `useActivityFilters`).
11. **Text:** everything the user sees is **Dutch**; code, identifiers, comments, commits and docs
    are **English**. Enum values from the API (`PENDING`, `MONTHLY`) are shown through
    `shared/lib/labels.ts`, never printed raw.
12. **Styling:** pages use plain, semantic HTML (`section`, `h1`, `form`, `ul/li`, `button`) and
    get their look from `skeleton.css` or `brand.css` and the parts in `shared/ui` (`Card`, `Panel`,
    `Eyebrow`, `Actions`, the badges). Don't add colours or one-off Tailwind classes to pages;
    layout classes (grid, gap) only when really needed. A style needed in two places gets one home
    in `shared/ui` or the CSS files, so it applies everywhere. Never `!important` (`m-0!`) on a
    page: if a page has to undo a rule, make the rule narrower instead.
13. **Copy the closest existing feature.** `children` is the reference for a list + add/edit form;
    `activities` for a public list with filters and pagination; `admin/AdminSportsPage` for inline
    create/rename/delete. If you do something differently, say why in the PR.

## Naming and code style

- **Files:** components and pages in PascalCase, named after their main export
  (`ChildForm.tsx` exports `ChildForm`); pages end in `Page`; hooks start with `use`
  (`useActivityFilters.ts`); other modules in camelCase (`api.ts`, `clubForm.ts`).
- **Exports:** named exports only (`export function ChildForm`), no `export default`. A component
  file exports only components (fast refresh; oxlint warns): helpers go in a `.ts` file next to it.
- **API objects:** `<feature>Api` with verbs `list`, `get`, `create`, `update`, `remove`
  (`childrenApi.update(id, input)`). Request bodies are `<Thing>Input`, responses the plain noun
  (`Child`), filters `<Thing>Filters`.
- **Props:** an `interface Props` above an exported component (a small private component may type
  its props inline); callbacks are `onSomething` (`onSubmit`, `onDone`).
- **Imports:** external packages first, a blank line, then relative imports sorted by path;
  `import type` for types. Import from the file itself, there are no `index.ts` barrels.
- **Comments explain why**, not what. Link a component to its BPMN step in its doc comment
  (`BPMN process 4: "Edit an existing activity"`). Bilingual `// EN:` / `// NL:` comments are allowed.
- No `any`, no `!` non-null assertions in feature code, no commented-out code, no `console.log`.

## Before opening a PR

```bash
npm run check   # typecheck + lint + format:check
npm run build   # must succeed too
```

Then click through what you changed in the browser with the Backend running (see `README.md`),
as each role it affects. Branch from `dev` as `feature/<short-name>`, open the PR into `dev`, fill
in the PR template. See [docs/contributing.md](docs/contributing.md) for the review checklist.

## Working conventions for AI agents

- **Read before you write:** this file, then the doc for the task ([docs/adding-a-feature.md](docs/adding-a-feature.md)
  for new pages), then the closest existing feature. Reuse what exists in `shared/` before writing
  something new; if a helper is missing, add it to `shared/` instead of copying code.
- **Check the Backend** for every endpoint you call: `../Backend/docs/api-overview.md`, the
  feature doc in `../Backend/docs/`, and the DTO in `../Backend/src/types/`. The request, the
  response type and the error messages must match exactly.
- **Stay in scope:** change only what the task needs. No drive-by renames, reformatting of other
  files, or new dependencies.
- **Never commit** `.env`, and never put real personal data, passwords or tokens in code or docs.
  Test data is fictional and in Dutch.
- **Finish with** `npm run check && npm run build`, and say what you checked in the browser (or
  that you couldn't). Update `docs/flow.md` and the **Status** above when the flow changes.
- **Reviewing a branch or PR:** follow `.claude/skills/review-branch/SKILL.md` (`/review-branch`).
- **When unsure** what the flow should do, look at the BPMN mapping in [docs/flow.md](docs/flow.md)
  and ask; don't guess a business rule.

## Docs index

- [docs/architecture.md](docs/architecture.md) – how the app fits together: request flow, auth,
  routing, loading and errors, styling
- [docs/flow.md](docs/flow.md) – the BPMN v3 flow: every step, its route, its files, who may open it
- [docs/adding-a-feature.md](docs/adding-a-feature.md) – step by step, with code to copy; also what
  to do when a Backend endpoint changes
- [docs/contributing.md](docs/contributing.md) – branches, commits, PRs, review checklist, testing
  by hand, mistakes to avoid
- `README.md` – getting started, scripts, demo accounts
- `../Backend/CLAUDE.md` and `../Backend/docs/api-overview.md` – the API this app uses
