# Adding a feature

A step-by-step recipe for a new page or feature, using the **children** feature as the worked
example: it has a list, a form for adding and editing, and a delete. All code below is real code
from `src/features/children/`, so you can open the files next to this page.

Follow the steps in order. Each step names the rule from [CLAUDE.md](../CLAUDE.md) it is about.

## 0. Before you write code

1. **Find the BPMN step** in [flow.md](flow.md). If the step isn't there, ask what it should do;
   don't invent a business rule.
2. **Find the endpoint in the Backend.** Read `../Backend/docs/api-overview.md` (who may call it,
   status codes) and the feature doc in `../Backend/docs/`. Open the response DTO in
   `../Backend/src/types/<feature>.types.ts` and the Zod validator in
   `../Backend/src/validators/<feature>.validator.ts` (which fields are required, their limits).
   **No endpoint? Stop**: the Backend needs it first. Don't fake data in the frontend (rule 2, 3).
3. **Find the closest existing feature** and open it (rule 13):

   | You are building...                         | Copy                                                           |
   | ------------------------------------------- | -------------------------------------------------------------- |
   | A list with add / edit / delete             | `children` (`ChildrenSection`, `ChildEditorPage`, `ChildForm`) |
   | A public list with filters and pages        | `activities` (`ActivityListPage`, `useActivityFilters`)        |
   | Inline create / rename / delete in one page | `admin/pages/AdminSportsPage.tsx`                              |
   | A list with a status the user changes       | `interests/pages/ClubInterestsPage.tsx`                        |
   | Something a visitor may not open            | Any route wrapped in `parent(...)` in `app/router.tsx`         |

## 1. The API: `features/<feature>/api.ts` (rules 1, 2)

Types first, copied from the Backend DTO, then one object with the requests.

```ts
import { http } from '../../shared/api/httpClient';
import type { ListResponse } from '../../shared/api/types';
import type { Sport } from '../sports/api';

// Mirrors Backend src/types/children.types.ts.

export interface Child {
  id: number;
  name: string | null; // null = not shared
  birthYear: number;
  birthMonth: number | null;
  age: number;
  favouriteSports: Sport[];
}

/** POST and PUT body. PUT replaces everything, also the favourite sports. */
export interface ChildInput {
  name: string | null;
  birthYear: number;
  birthMonth: number;
  favouriteSportIds: number[];
}

export const childrenApi = {
  list: () => http.get<ListResponse<Child>>('/me/children').then((response) => response.data),
  get: (id: number) => http.get<Child>(`/me/children/${id}`),
  create: (input: ChildInput) => http.post<Child>('/me/children', input),
  update: (id: number, input: ChildInput) => http.put<Child>(`/me/children/${id}`, input),
  remove: (id: number) => http.delete(`/me/children/${id}`),
};
```

- Paths start after `/api` (the client adds it): `'/me/children'`.
- Nullable in the Backend → `| null` here. Don't make a field optional (`?`) when the Backend always
  sends it.
- A paginated endpoint returns `PaginatedResponse<T>`; pass the filters as the query:
  `http.get<PaginatedResponse<Activity>>('/me/club/activities', query)`.
- Enum fields get their type from the labels (step 6): `type InterestStatus = keyof typeof INTEREST_STATUS_LABELS`.

## 2. The URL: `app/paths.ts` (rule 10)

```ts
  newChild: '/mijn/kinderen/nieuw',
  editChild: (id: number | string) => `/mijn/kinderen/${id}`,
```

URLs are Dutch (the user sees them), keys are English. Put the new paths next to the others of
the same role.

## 3. Loading and showing data (rule 4)

```tsx
export function ChildrenSection() {
  const children = useAsync(childrenApi.list, 'children');
  const remove = useSubmit(async (id: number) => {
    await childrenApi.remove(id);
    children.reload();
  });

  return (
    <section>
      <h2>Mijn kinderen</h2>
      <ErrorMessage error={remove.error} />
      <AsyncContent state={children}>
        {(list) =>
          list.length === 0 ? (
            <p>Nog geen kinderen toegevoegd.</p>
          ) : (
            <ul>
              {list.map((child) => (
                <li key={child.id}>
                  {childLabel(child, list)} <Link to={paths.editChild(child.id)}>Wijzigen</Link>{' '}
                  <button
                    type="button"
                    disabled={remove.submitting}
                    onClick={() => {
                      if (confirm('Dit kind verwijderen?')) void remove.submit(child.id);
                    }}
                  >
                    Verwijderen
                  </button>
                </li>
              ))}
            </ul>
          )
        }
      </AsyncContent>
    </section>
  );
}
```

- **Every value the request uses goes in the key**: `useAsync(() => childrenApi.get(id), String(id))`,
  `useAsync(() => api.list(filters), JSON.stringify(filters))`.
- Always handle the empty list with a sentence ("Nog geen ...").
- A list of records is `<ul>` / `<li>`: the layout turns each item into a card. Small actions
  (change, delete) go in the card's `<footer>`; a card's main button (`ArrowLink`) may go there
  too and then sits on the right. Cards with the same parts get `even-cards` on the `<ul>`, so
  they are the same size.
- Short records that are scanned and acted on rather than read (the admin's parents and sports)
  can be a `<table>` instead: the layout gives it the brand look, and on a phone each row becomes
  a block (name the cells with `data-label`).
- A search field: load with `useDebouncedValue(...)`, so the list loads once typing pauses.
- Ask before deleting (`confirm(...)`), and say what else disappears.

## 4. A form (rules 5, 6)

```tsx
interface Props {
  /** The child to edit; empty for a new child. */
  initial?: Child;
  submitLabel: string;
  onSubmit: (input: ChildInput) => Promise<unknown>;
}

export function ChildForm({ initial, submitLabel, onSubmit }: Props) {
  // Inputs are strings in state; convert once, on submit.
  const [name, setName] = useState(initial?.name ?? '');
  const [birthYear, setBirthYear] = useState(String(initial?.birthYear ?? ''));
  const { submit, submitting, error } = useSubmit(onSubmit);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void submit({ name: blankToNull(name), birthYear: Number(birthYear) /* ... */ });
  }

  return (
    <form onSubmit={handleSubmit}>
      <TextField
        label="Geboortejaar (bijv. 2017)"
        type="number"
        value={birthYear}
        onChange={(e) => setBirthYear(e.target.value)}
        error={fieldError(error, 'birthYear')}
        required
      />
      <TextField
        label="Naam of bijnaam"
        optional
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={fieldError(error, 'name')}
      />
      <ErrorMessage error={error} />
      <button type="submit" disabled={submitting}>
        {submitLabel}
      </button>
    </form>
  );
}
```

- **One form for create and edit**, with `initial` for edit. The page decides what happens after
  saving (`onSubmit`), so the form doesn't navigate itself.
- **`required` or `optional` on every field**, matching the Backend's validator. Optional text is
  sent through `blankToNull`.
- The `fieldError` name is the Backend's field path (`birthYear`, `schedules.0.startTime`).
- Explain in the form why you ask for personal data and who will see it (rule 8).

## 5. The page and the route (rule 7)

The page is thin: it loads what the form needs and decides where to go afterwards.

```tsx
/** `/mijn/kinderen/nieuw` adds a child; `/mijn/kinderen/:id` edits one. Both return to the profile. */
export function ChildEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const goBack = () => navigate(paths.profile);

  if (!id) {
    return (
      <section>
        <h1>Kind toevoegen</h1>
        <ChildForm
          submitLabel="Toevoegen"
          onSubmit={async (input) => {
            await childrenApi.create(input);
            goBack();
          }}
        />
      </section>
    );
  }
  return <EditChild id={Number(id)} onDone={goBack} />;
}
```

Then register it in `app/router.tsx`, wrapped for the role that may open it, with
`handle: BRAND` so it gets the brand look like every other page (without it, the page falls back
to the grey skeleton look):

```tsx
{ path: paths.newChild, element: parent(<ChildEditorPage />), handle: BRAND },
{ path: paths.editChild(':id'), element: parent(<ChildEditorPage />), handle: BRAND },
```

- Every page starts with one `<h1>`.
- A page the role opens often gets a link in `ROLE_LINKS` in `app/layout/SiteHeader.tsx`.
- Public routes (no wrapper) only when the Backend endpoint is public too.

## 6. Labels for enum values (rule 11)

A new enum from the Backend gets a Dutch label object in `shared/lib/labels.ts`, and the type is
derived from it, so a missing label is a type error:

```ts
export const INTEREST_STATUS_LABELS = {
  NEW: 'Nieuw',
  CONTACTED: 'Contact opgenomen',
  // ...
} as const;

// in the feature's api.ts
export type InterestStatus = keyof typeof INTEREST_STATUS_LABELS;

// in a form
<SelectField label="Status" options={toOptions(INTEREST_STATUS_LABELS)} /* ... */ />
```

## 7. Check and document

1. `npm run check && npm run build`.
2. Start the Backend and the app, and click through the feature as each role it affects: the happy
   path, a validation error (leave a required field empty, enter a wrong value), and opening the
   URL as a visitor and as another role. See
   [contributing.md](contributing.md#testing-your-change).
3. Update [flow.md](flow.md) (new route) and **Status** in [CLAUDE.md](../CLAUDE.md).

## When a Backend endpoint changes

The Backend PR that changes an endpoint should come with a Frontend PR (or the same person updates
both). In the Frontend:

1. Update the types in the feature's `api.ts` to the new DTO (fields, `null`, enum values).
2. Run `npm run typecheck`: every place that uses a changed field is now an error. Fix them all.
3. New enum value → add its label in `shared/lib/labels.ts` (the type error tells you where).
4. New or changed validation → update `required` / `optional` and the hints on the form.
5. Removed data (e.g. clubs no longer get a child's favourite sports) → remove it from the type
   **and** from every text that promised it to the user.

## Adding something shared

Put code in `shared/` only when **two or more features** use it, and keep it free of feature
knowledge (no `childrenApi` inside `shared/`). Components go in `shared/ui/`, hooks in
`shared/hooks/`, plain functions in `shared/lib/`. Something only one feature uses stays in that
feature's folder.
