# The flow (BPMN v3)

The app follows the agreed BPMN v3 diagram. This page maps each step to its route, the file that
implements it and who may open it. Pages refer to their step in their doc comment
(`BPMN process 4: ...`), so you can also search the code for a step's name.

When the flow changes: change the code, then this page, then **Status** in [CLAUDE.md](../CLAUDE.md).

## Exploring (process 1) – parents and visitors

| BPMN step                                                               | Route                     | File (under `src/features/`)                           | Who         |
| ----------------------------------------------------------------------- | ------------------------- | ------------------------------------------------------ | ----------- |
| Start: "Explore activities" or "Jeugdfonds info"                        | `/`                       | `home/pages/HomePage.tsx`                              | Everyone    |
| Browse activities; a visitor sees a preview of 2, the rest blurred      | `/activiteiten`           | `activities/pages/ActivityListPage.tsx`                | Everyone    |
| "Please sign up first" pop-up (more results, details, save, interest)   | (dialog)                  | `auth/SignupDialog.tsx`, `auth/SignupPrompt.tsx`       | Visitor     |
| Show details: general info, then the cost breakdown and Jeugdfonds info | `/activiteiten/:id`       | `activities/pages/ActivityDetailPage.tsx`              | Any account |
| Show all activities filtered by the child's age and favourite sports    | `/activiteiten?childId=`  | `activities/parentLanding.ts`, `useActivityFilters.ts` | Parent      |
| Save an activity for a child                                            | details page              | `activities/components/ParentActivityActions.tsx`      | Parent      |
| Jeugdfonds info, with the button "Do the questionnaire"                 | `/jeugdfonds`             | `funds/pages/JeugdfondsInfoPage.tsx`                   | Everyone    |
| Jeugdfonds questionnaire, the result and how to apply                   | `/jeugdfonds/vragenlijst` | `eligibility/pages/QuestionnairePage.tsx`              | Parent      |

## Account and children (process 2) – parents

| BPMN step                                                    | Route                                | File                                                                       | Who         |
| ------------------------------------------------------------ | ------------------------------------ | -------------------------------------------------------------------------- | ----------- |
| Sign up: email and password (+ privacy consent)              | `/aanmelden`                         | `auth/pages/SignupPage.tsx`                                                | Visitor     |
| Then optionally add a child (birth month/year, sports, name) | `/aanmelden/kind`                    | `children/pages/SignupChildStepPage.tsx`                                   | Parent      |
| Log in (one form for every role) and return to the page      | `/inloggen?terug=...`                | `auth/pages/LoginPage.tsx`                                                 | Visitor     |
| Profile (optional name and phone) with the children          | `/mijn/profiel`                      | `profile/pages/ProfilePage.tsx`, `children/components/ChildrenSection.tsx` | Parent      |
| Add or edit a child                                          | `/mijn/kinderen/nieuw`, `/:id`       | `children/pages/ChildEditorPage.tsx`                                       | Parent      |
| Saved activities of a child                                  | `/mijn/kinderen/:childId/opgeslagen` | `savedActivities/pages/SavedActivitiesPage.tsx`                            | Parent      |
| Change password                                              | `/wachtwoord`                        | `auth/pages/ChangePasswordPage.tsx`                                        | Any account |

## Club dashboard and activities (process 4) – club representatives

| BPMN step                                                            | Route                              | File                                                                        | Who  |
| -------------------------------------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------- | ---- |
| First login with the temporary password: choose a new one            | `/wachtwoord`                      | `auth/pages/ChangePasswordPage.tsx`                                         | Club |
| Dashboard: club details (online at once, no review)                  | `/club`                            | `club/pages/ClubDashboardPage.tsx`                                          | Club |
| Own activities and their review result (incl. the admin's note)      | `/club/activiteiten`               | `club/pages/OwnActivitiesPage.tsx`                                          | Club |
| Create a new activity / edit one (goes to review, hidden until then) | `/club/activiteiten/nieuw`, `/:id` | `club/pages/ClubActivityEditorPage.tsx`, `club/components/ActivityForm.tsx` | Club |

## Interests (processes 1 and 5) – a parent shows interest, the club follows up

| BPMN step                                                                  | Route              | File                                              | Who    |
| -------------------------------------------------------------------------- | ------------------ | ------------------------------------------------- | ------ |
| Show interest: the club always gets the email; name and phone are optional | details page       | `activities/components/ParentActivityActions.tsx` | Parent |
| See the status in their account                                            | `/mijn/interesses` | `interests/pages/MyInterestsPage.tsx`             | Parent |
| See the parent's contact info and the child's name and age; set the status | `/club/interesses` | `interests/pages/ClubInterestsPage.tsx`           | Club   |

The BPMN says the club sees the child's "age and interests"; we decided the favourite sports are
private, so the club gets the age (and the name, if shared) only.

## Administrators (review: process 5)

| BPMN step                                                        | Route                          | File                                                                 | Who   |
| ---------------------------------------------------------------- | ------------------------------ | -------------------------------------------------------------------- | ----- |
| Review activities: approve, needs changes (with a note), reject  | `/beheer/activiteiten`, `/:id` | `admin/pages/AdminActivitiesPage.tsx`, `AdminActivityReviewPage.tsx` | Admin |
| Create a club with its first representative (temporary password) | `/beheer/clubs/nieuw`          | `admin/pages/AdminNewClubPage.tsx`                                   | Admin |
| Clubs: details, add representatives, block/unblock a club        | `/beheer/clubs`, `/:id`        | `admin/pages/AdminClubsPage.tsx`, `AdminClubPage.tsx`                | Admin |
| Parents: block/unblock                                           | `/beheer/ouders`               | `admin/pages/AdminParentsPage.tsx`                                   | Admin |
| Sports used by activities and children's favourites              | `/beheer/sporten`              | `admin/pages/AdminSportsPage.tsx`                                    | Admin |
| Funds (financial help) shown on the Jeugdfonds page              | `/beheer/fondsen`              | `admin/pages/AdminFundsPage.tsx`                                     | Admin |

## Not built yet

Missing in the Backend too, so not in the app: notifications (incl. the club's update to
interested parents), forgotten password, keeping the old version of an edited
activity, storing the privacy consent, and the real Jeugdfonds questions and text.
