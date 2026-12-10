---
name: review-branch
description: Review a feature branch or PR of the Local Heroes frontend against dev before it is merged. Use when asked to review a PR, a branch, or "is this ready to merge".
---

# Reviewing a branch or PR

The goal is one answer: **can this merge into `dev`, and if not, what exactly is missing?** The
human checklist is in `docs/contributing.md` ("Review checklist", "Mistakes to avoid"); this file is
the order in which Claude works through it, plus what Claude must check that a human usually skips.

Do not commit, push, merge or post comments on GitHub unless the user asks. Report; the author fixes.

## 1. Know what is being reviewed

```bash
git fetch origin
git log --format='%h %an %ad %s' --date=short origin/dev..HEAD
git diff --stat origin/dev...HEAD
```

- Always compare against `origin/dev` with three dots (`origin/dev...HEAD`), so changes that came in
  through a merge of `dev` are not reviewed as the author's work.
- Note whether the branch is behind `dev` (`git log HEAD..origin/dev`). Behind means: merge `dev` and
  run the checks again before merging.
- Read `CLAUDE.md` and, for a new page, `docs/adding-a-feature.md`. They are the standard.

## 2. Find the earlier review

A PR that was reviewed before must show that every comment was handled.

1. `gh pr view --comments` and `gh api repos/{owner}/{repo}/pulls/<n>/comments` (inline comments).
2. If `gh` is not logged in: the commit messages (`Fix review comments: ...`) list what was done,
   but not what was asked. Say so in the report and ask the user for the comments they left.
3. Check every comment against the code, one by one: **done**, **partly done** or **not done**.

## 3. Run the gates

```bash
npm run check   # typecheck + lint + format:check
npm run build
```

A failure here alone means "not ready". Quote the error.

## 4. Read the whole diff, file by file

Read every changed file completely, not only the hunks: a hunk can look right and break the rest of
the file. For each file go through the CLAUDE.md rules:

- **Layers and reuse:** no `fetch` outside `httpClient.ts`, no hand-typed URLs (`paths.ts`), data via
  `useAsync` + `AsyncContent`, changes via `useSubmit` + `ErrorMessage` + `fieldError`, fields from
  `FormFields.tsx`. Is there an existing helper or `shared/ui` part that the new code copies?
- **Styling:** no colours or one-off Tailwind classes on pages, no `!important`. New CSS in
  `brand.css`: is the selector scoped like its neighbours (`.brand :is(...):not(.landing *)`), and
  does it win over the general rule without being so broad that it changes other pages? Name every
  other page a new rule touches.
- **Naming and style:** named exports, `interface Props` above an exported component, `import type`,
  import order, comments that explain why, BPMN step in the doc comment, no `any`, no `!`, no
  `console.log`, no commented-out code.
- **Text:** Dutch for users, English for code and docs; enum values through `labels.ts`.
- **Scope:** every change belongs to the PR's goal. A shared component that changed (e.g. in
  `shared/ui`) affects every page using it: list those pages (`grep -rn`).

## 5. Check against the Backend

For every endpoint the diff calls or every DTO it uses (in `../Backend`):

- `docs/api-overview.md`: the endpoint exists, the method and the role are right.
- `src/types/*.types.ts`: the frontend type matches, including `null`; a component that needs a full
  object (e.g. `ActivityCard` needs an `Activity`) really gets one from that endpoint.
- `src/validators/`: `required`/`optional`, `minLength`/`maxLength` match the schema.
- The feature doc (`docs/<feature>.md`): what the action does (e.g. "the club no longer sees a
  withdrawn interest") matches what the UI tells the user.

Never accept a field, endpoint or rule the Backend does not have.

## 6. Look for bugs and performance problems

Think through each changed page as each role it is for:

- Loading, empty, error state; an invalid URL parameter (`/mijn/kinderen/abc`); a 403/404.
- Stale data: is everything the request depends on in the `useAsync` key? Is the list reloaded after
  a change?
- Double actions: button disabled while `submitting`; a destructive action asks first (`confirm`).
- State that outlives its purpose (a "saved" message after navigating away, a flag that never resets).
- Hooks called after an early `return`.
- Requests: one per need, no request in a render loop, no request that a response already answers;
  parallel requests where the page needs several.
- Accessibility: headings in order, `role="status"`/`role="alert"` for messages, buttons that are
  buttons, labels on fields.

If you can run the app (Backend on port 3000, `npm run dev`), click through it. If you cannot, say
so: "not checked in the browser".

## 7. Docs

`CLAUDE.md` Status and `docs/flow.md` are updated when the flow or a shared part changed; the
`CLAUDE.md` repository layout lists new files in `shared/`.

## 8. Report

Write the report in this order, short and concrete, with `file:line` for each point:

1. **Verdict:** Ready to merge / Ready after small fixes / Not ready, in one sentence.
2. **Earlier review comments:** each one with done / partly / not done.
3. **Must fix before merge:** bugs, broken rules, failing gates, Backend mismatches.
4. **Should fix (can be a follow-up):** consistency, small UX, naming.
5. **Nits:** optional.
6. **What was checked:** gates, Backend contracts, browser (or not), and what could not be checked.

Do not pad the report: a point that is fine is not listed, except under "What was checked".
