# Architecture

How the frontend fits together. Read [CLAUDE.md](../CLAUDE.md) first for the rules; this page
explains the parts behind them.

## The big picture

```text
Browser
  └─ main.tsx → app/App.tsx
       ├─ AuthProvider            who is logged in (features/auth)
       └─ RouterProvider          app/router.tsx: every route, wrapped in AppLayout
            └─ <SomethingPage>    features/<feature>/pages
                 ├─ components    features/<feature>/components, shared/ui
                 ├─ hooks         useAsync (load), useSubmit (change)
                 └─ <feature>Api  features/<feature>/api.ts
                      └─ http     shared/api/httpClient.ts ── fetch ──▶ Backend /api/...
```

Each layer only talks to the one below it. A page never calls `fetch`, never reads the token and
never builds an API URL; an `api.ts` never touches React state.

## Talking to the Backend

**`shared/api/httpClient.ts`** is the only place that calls `fetch`. It:

- prefixes every path with `API_BASE_URL` (from `shared/config/env.ts`: `VITE_API_BASE_URL` + `/api`,
  or just `/api`, which the Vite dev server proxies to `http://localhost:3000`);
- adds `Authorization: Bearer <token>` when someone is logged in;
- sends the body as JSON and leaves empty query values out (`?sportId=` never reaches the API);
- turns a non-2xx response into an **`ApiError`** (`status`, `message`, `details` = the invalid
  fields of a 400), and "no response at all" into a **`NetworkError`**;
- clears the token on a 401, which logs the user out everywhere (see below);
- returns `undefined` for a 204 (deletes).

**A feature's `api.ts`** wraps those calls in one object with clear verbs, plus the DTO types:

```ts
// Mirrors Backend src/types/children.types.ts.
export interface Child {
  id: number;
  name: string | null;
  birthYear: number; /* ... */
}

export const childrenApi = {
  list: () => http.get<ListResponse<Child>>('/me/children').then((response) => response.data),
  create: (input: ChildInput) => http.post<Child>('/me/children', input),
  remove: (id: number) => http.delete(`/me/children/${id}`),
};
```

Response shapes follow the Backend: simple lists are `ListResponse<T>` (`{ data }`), paginated lists
`PaginatedResponse<T>` (`{ data, pagination }`), errors `{ error: { message, details? } }`
(`shared/api/types.ts`).

## Login and roles

- **One login for every role** (`POST /api/auth/login`): an email belongs to one account, and the
  response says its role. Parents sign up themselves; club and admin accounts are created by an
  administrator.
- The **token** is kept in `localStorage` by `shared/api/tokenStore.ts` (the Backend sends it in the
  response body). That means any script on the page could read it: never add untrusted scripts.
- **`AuthProvider`** holds the logged-in `account`. At startup it checks a stored token with
  `GET /api/auth/me`; while that runs `initializing` is true. `login`, `signupParent`, `logout`
  and `refresh` (read the account again, e.g. after a profile change) are on the context.
- Components read it with **`useAuth()`**, or **`useAccountOfRole('parent')`**, which also narrows
  the type (`ParentAccount` has `name` and `phone`).
- `tokenStore` notifies listeners when the token changes, so a 401 from any request logs the user
  out in the whole app at once.
- A club representative with a **temporary password** must change it first: `LoginPage` and
  `RequireRole` send them to `/wachtwoord`.

## Routing and access

- **`app/paths.ts`** has every URL. Links and redirects always use it (`paths.editChild(3)`), so a
  URL only changes in one place. `withRedirect(path, back)` / `readRedirect(...)` carry "where to
  return after logging in" in `?terug=`, and only accept paths inside this app.
- **`app/router.tsx`** has every route. A route that needs a login is wrapped in `RequireRole`
  through the helpers `parent(...)`, `club(...)`, `admin(...)` and `only(ANY_ACCOUNT, ...)`:
  - a visitor sees `SignupPrompt` ("Meld je eerst aan"), with links that come back here;
  - another role sees "Deze pagina is niet voor jouw account".
- **This is only about what to show.** The Backend checks every request itself; never rely on the
  frontend to protect data.
- **`AppLayout`** is the frame of every page: `SiteHeader`, the page, and `SiteFooter`.
  - **`SiteHeader`** has the public links, the links of the logged-in role (`ROLE_LINKS`), the
    account and logout. A new page for a role usually gets a link there.
  - **`SiteFooter`** links only to pages that exist and that the account may open; add a link
    there when a new public page is built.
- **`RouteErrorPage`** replaces a crashed page with a plain message (and recognises the crash that
  browser translation causes).

## Loading data: `useAsync` + `AsyncContent`

```tsx
const child = useAsync(() => childrenApi.get(id), String(id));

return (
  <AsyncContent state={child}>{(loaded) => <ChildForm initial={loaded} /* ... */ />}</AsyncContent>
);
```

- `useAsync(load, key)` loads on mount and again whenever `key` changes. **Everything the request
  depends on goes in the key** (`JSON.stringify(filters)` for an object). An answer for an old key
  is ignored, so a slow request never overwrites a newer one.
- `state.reload()` loads again, e.g. after a delete.
- `AsyncContent` shows "Laden...", the error, or calls its child function with the data. Every page
  handles loading and errors the same way because of it.

## Changing data: `useSubmit`

```tsx
const { submit, submitting, error } = useSubmit(async (input: ChildInput) => {
  await childrenApi.create(input);
  navigate(paths.profile);
});
```

- `submit(...)` runs the action, sets `submitting`, and catches the error into `error`. It returns
  the action's result, or `undefined` when it failed. **Return `true` (or a value) from the action
  when the caller needs to know it worked**: a 204 delete also gives `undefined`.
- Show `<ErrorMessage error={error} />` once in the form, and `fieldError(error, 'birthYear')` next
  to each field. Field names are the Backend's paths: `schedules.0.startTime`, `club.name`.
- Disable the submit button while `submitting`.

## Forms

The fields in `shared/ui/FormFields.tsx` connect a `<label>` to its control, show "(optioneel)" for
`optional` fields and show the field's error:

| Component       | Use for                                            |
| --------------- | -------------------------------------------------- |
| `TextField`     | Any `<input>` (text, email, password, number, ...) |
| `TextAreaField` | Longer text                                        |
| `SelectField`   | A choice; options from `toOptions(LABELS)` or data |
| `CheckboxField` | Yes/no                                             |

Helpers in `shared/lib/forms.ts`: `blankToNull` (optional text → `null`), `toOptionalNumber`
(empty input → `undefined`), `fieldError`. Inputs keep their value as a **string** in state and are
converted once when the form is submitted.

## Labels and text

- The API sends English constants (`NEEDS_CHANGES`, `MONTHLY`); the user sees Dutch through
  `shared/lib/labels.ts` (`APPROVAL_STATUS_LABELS[status]`). The types are derived from those
  objects (`type CostFrequency = keyof typeof COST_FREQUENCY_LABELS`), so a missing label is a
  type error.
- Status badges: `ApprovalBadge`, `InterestBadge`, `BlockedBadge` in `shared/ui/StatusBadge.tsx`.
- One name per place, so a parent always knows where a link goes. Use these words in menus,
  buttons and texts, and don't add a new word for a place that already has one:

  | Place                     | In a menu        | On a button             |
  | ------------------------- | ---------------- | ----------------------- |
  | `/activiteiten`           | Activiteiten     | Bekijk activiteiten     |
  | `/jeugdfonds`             | Financiële hulp  | Bekijk financiële hulp  |
  | `/jeugdfonds/vragenlijst` | Jeugdfonds-check | Doe de check            |
  | `/aanmelden`              | –                | Maak een gratis account |
  | `/inloggen`               | Inloggen         | Ik heb al een account   |
  | `/mijn/profiel`           | Mijn profiel     | Terug naar mijn profiel |
  | `/mijn/interesses`        | Mijn interesses  | Bekijk mijn interesses  |

- A button goes where its text says. A visitor never gets a link to a page that only asks them
  to sign up (such as the check); show the sign-up pop-up from the button instead.

## Styling, in layers

| Layer                                 | Who owns it            | What it is                                                                                                |
| ------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------- |
| `app/layout/skeleton.css`             | Developers (temporary) | Greys-only look for plain elements inside `.skeleton`: cards, forms, buttons, lists, errors               |
| `app/layout/brand.css`                | Design team            | The same elements in the brand look, inside `.brand`: the pages whose route has `handle: BRAND`           |
| `shared/ui` (`Card`, badges, fields)  | Developers → design    | The building blocks; the design team restyles them here once                                              |
| `features/home/components/landing/`   | Design team            | The landing sections, with the brand colours from `index.css`; `.landing` keeps the skeleton CSS off them |
| `app/layout/SiteHeader`, `SiteFooter` | Design team            | The brand header and footer on every page; also marked `.landing`                                         |

The brand parts share their look through `index.css` (the colours, the type sizes `text-label`,
`text-link` and `text-card-title`, and the utilities `focus-ring`, `page-container` and
`brand-shape`, the two big rounded corners) and through `shared/ui` (`ArrowLink`, `ArrowTextLink`,
`BrandCard`, `Wordmark`, `Panel`, `Eyebrow`, `Actions`, `ProgressBar`, `WithAside`). Use those
instead of copying classes: a style that is needed in two places gets one home there.

**How `brand.css` spaces a page.** Text gets margins only in the flow of a `section`, `aside`,
`Panel` or pop-up (headings, paragraphs, lists, forms and `Actions` there get space; the first and
last touch the box). Inside a card (`li`), a `form` or a `fieldset` the box's gap spaces its parts,
so nothing there has a margin. Text on a blue `Panel` or `BrandCard` is white (`.on-brand`). So a
page never has to undo a rule: no `!important` (`m-0!`, `text-white!`) on a page. If a page seems
to need one, the rule in `brand.css` is too broad; make it narrower there. (A plain utility class
already beats `brand.css`, because Tailwind's utilities layer comes after the components layer.)

**Which look a page gets** is decided in one place: a route with `handle: BRAND` in `router.tsx`
gets the brand look (`AppLayout` puts `.brand` around it). Every page has the mark, except the home
page (its sections style themselves); a route without it falls back to `.skeleton`.
`Card`, `Badge` and the form fields read the same mark with `useBrandLook()`. Both CSS files are
imported from `index.css`, right after Tailwind: imported from a component, the production build
put them before Tailwind's reset, which then removed their borders and margins.

Pages therefore need almost no classes: write semantic HTML and use the shared components. A list
of records is a `<ul>` with one `<li>` per record (each becomes a card); a form is a `<form>` with
fields and one `<button type="submit">` (the primary button). Within that:

- A card's small actions go in its `<footer>` (text links). An `ArrowLink` in the footer keeps
  its button look and sits on the right: then every card has its main button in the same place.
- `even-cards` on a `<ul>`: from tablet width, every card keeps two lines for its title and one
  for the label above it, so the cards in a row are the same size (review queue, clubs, own
  activities, interests). Give the `h3` a `title`, as a longer name is cut off.
- A `<table>` for short records that are scanned and acted on (the admin's parents and sports):
  one block in the brand shape, the actions in the last cell on the right. On a phone every row
  becomes a block; `data-label` on a cell names it there, as the header row is hidden.

## Configuration

- `.env` (git-ignored; copy `.env.example`): `VITE_API_BASE_URL`, the Backend's origin **without**
  `/api`. Leave it unset in development to use the Vite proxy.
- Only `shared/config/env.ts` reads `import.meta.env`. A new variable starts with `VITE_` (only
  those reach the browser, so **never put a secret in one**), is added to `.env.example` with a
  comment, and is read in `env.ts`.
