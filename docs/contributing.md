# Contributing

## Branches and pull requests

```text
main   ← releases, only from dev
dev    ← the stable integration branch; every PR goes here
feature/<short-name>  ← your work, branched from dev
```

1. Pick or create an issue (description, acceptance criteria).
2. `git switch dev && git pull`, then `git switch -c feature/<short-name>`.
3. Build it by following [adding-a-feature.md](adding-a-feature.md) and copying the closest feature.
4. Before you push, run all checks:
   ```bash
   npm run check && npm run build
   ```
5. Test it by hand (below).
6. Merge the latest `dev` into your branch if it moved, and run the checks again.
7. Open a PR into **`dev`**, fill in the PR template, link the issue (`Closes #12`), add a
   screenshot of each changed page.
8. At least one other team member reviews. Process the feedback in new commits on the same branch.

Keep a PR to one feature or fix. Unrelated changes (formatting other files, another feature, local
config) go in their own PR. A change that needs a Backend change links the Backend PR.

## Commit messages

Imperative and specific, in English:

- Good: `Add the saved activities page`, `Show the review note on own activities`
- Not: `I added the page`, `fixes`, `update`, `wip`

## Testing your change

There are no automated tests yet, so every PR is tested by hand. Start the Backend and the app
(see `README.md`), then:

- **Happy path:** do what the feature is for, as the role it is for. Reload the page halfway: does
  it still work (filters in the URL, still logged in)?
- **Validation:** leave each required field empty, enter a wrong value (a year in the future, a
  too-short password). The Backend's message must appear next to the field.
- **Access:** open the URL as a visitor (log out) and as another role. A visitor gets "Meld je
  eerst aan", another role "Deze pagina is niet voor jouw account".
- **Empty state:** what does the page show with no data?
- **Errors:** stop the Backend and reload: "De server is niet bereikbaar" must appear, not a blank
  page.
- **Browser console:** no errors or warnings (F12).

Demo accounts and how to create test data are in `README.md`. Use fictional, Dutch test data; never
real people's details.

## Review checklist

Use this when you review a PR, and on your own code before you ask for a review. Compare against
`dev`: `git diff origin/dev...HEAD`.

**Scope**

- [ ] Only files that belong to this change are in the diff; no leftover `console.log`, commented-out
      code or local config (`.env`).

**Consistency with the existing features**

- [ ] Files are in the right place and named as in [CLAUDE.md](../CLAUDE.md#naming-and-code-style):
      `pages/<Something>Page.tsx`, named exports, `<feature>Api` with `list/get/create/update/remove`.
- [ ] Existing helpers are reused: `useAsync` + `AsyncContent`, `useSubmit`, `ErrorMessage`,
      `fieldError`, the fields from `FormFields.tsx`, `Card`, the badges, `toOptions`, `paths`.
- [ ] No `fetch` outside `httpClient.ts`, no hand-typed URLs, no `import.meta.env` outside `env.ts`.
- [ ] New routes are in `router.tsx` with the right role wrapper, and in `paths.ts`.

**Correct against the Backend**

- [ ] The types match the Backend DTO (`../Backend/src/types/`), including `null`.
- [ ] Every field is `required` or `optional` exactly as the Backend's validator says.
- [ ] Nothing is hardcoded that the API provides (sports, clubs, statuses, questions).
- [ ] Enum values are shown through `shared/lib/labels.ts`, never raw.
- [ ] Money stays a string and is never added up.

**User and privacy**

- [ ] All text the user sees is Dutch, and clear for a parent who is not technical.
- [ ] Links and buttons use the names in [architecture.md](architecture.md#labels-and-text), and
      each one goes where its text says. No text that only repeats the text next to it.
- [ ] The form says why it asks for personal data and who will see it.
- [ ] Loading, empty and error states are handled.

**Docs**

- [ ] [flow.md](flow.md) and **Status** in `CLAUDE.md` are updated when the flow changed.

## Mistakes to avoid

| Mistake                                                              | Instead                                                                       |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `useEffect` + `fetch` + `useState` in a page                         | `useAsync(() => featureApi.list(), key)` + `<AsyncContent>`                   |
| `useAsync(() => api.get(id))` without `id` in the key                | `useAsync(() => api.get(id), String(id))`, or the page shows the old record   |
| A hardcoded list of sports or statuses                               | Load it (`useSports()`), or use the labels in `shared/lib/labels.ts`          |
| Showing `PENDING` or `MONTHLY` to the user                           | `APPROVAL_STATUS_LABELS[status]`, `COST_FREQUENCY_LABELS[frequency]`          |
| `Number(amount)` or adding cost items up                             | Show the string as it comes; one line per cost item                           |
| A field that the Backend rejects when empty, without `required`      | `required` (and `optional` on the fields that may be empty)                   |
| Sending `""` for an optional text                                    | `blankToNull(value)`                                                          |
| `navigate('/mijn/profiel')`                                          | `navigate(paths.profile)`                                                     |
| Checking the role in a page to hide data that the API returns anyway | The Backend must not send it; change the Backend                              |
| Colours and one-off Tailwind classes on a page                       | Semantic HTML; style changes go in `shared/ui`, `skeleton.css` or `brand.css` |
| The same classes copied into two pages (a panel, a label)            | One home: a part in `shared/ui` (`Panel`, `Eyebrow`, `Actions`) or a CSS rule |
| `m-0!` or `text-white!` to undo a rule of `brand.css`                | Make the rule in `brand.css` narrower; a page never needs `!important`        |
| A helper function exported from a component file (oxlint warning)    | Move it to a `.ts` file next to the component                                 |
| Treating a 204 delete's `undefined` from `submit()` as "failed"      | Return `true` from the action when the caller needs to know it worked         |
