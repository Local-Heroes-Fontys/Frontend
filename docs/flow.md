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
| Jeugdfonds info: how it works, the funds, the button "Doe de check"     | `/jeugdfonds`             | `funds/pages/JeugdfondsInfoPage.tsx`                   | Everyone    |
| Jeugdfonds check: one question per screen, the outcome, how to apply    | `/jeugdfonds/vragenlijst` | `eligibility/pages/QuestionnairePage.tsx`              | Parent      |

## Account and children (process 2) – parents

| BPMN step                                                    | Route                                | File                                                                       | Who         |
| ------------------------------------------------------------ | ------------------------------------ | -------------------------------------------------------------------------- | ----------- |
| Sign up: email and password (+ privacy consent)              | `/aanmelden`                         | `auth/pages/SignupPage.tsx`                                                | Visitor     |
| Then optionally add a child in two steps (see screens below) | `/aanmelden/kind`                    | `children/pages/SignupChildStepPage.tsx`                                   | Parent      |
| Log in (one form for every role) and return to the page      | `/inloggen?terug=...`                | `auth/pages/LoginPage.tsx`                                                 | Visitor     |
| Profile (optional name and phone) with the children          | `/mijn/profiel`                      | `profile/pages/ProfilePage.tsx`, `children/components/ChildrenSection.tsx` | Parent      |
| Add or edit a child                                          | `/mijn/kinderen/nieuw`, `/:id`       | `children/pages/ChildEditorPage.tsx`                                       | Parent      |
| Saved activities of a child                                  | `/mijn/kinderen/:childId/opgeslagen` | `savedActivities/pages/SavedActivitiesPage.tsx`                            | Parent      |
| Change password                                              | `/wachtwoord`                        | `auth/pages/ChangePasswordPage.tsx`                                        | Any account |

## Club dashboard and activities (process 4) – club representatives

| BPMN step                                                           | Route                              | File                                                                        | Who  |
| ------------------------------------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------- | ---- |
| First login with the temporary password: choose a new one           | `/wachtwoord`                      | `auth/pages/ChangePasswordPage.tsx`                                         | Club |
| Dashboard: club details (online at once, no review)                 | `/club`                            | `club/pages/ClubDashboardPage.tsx`                                          | Club |
| Own activities and their review result (incl. the admin's note)     | `/club/activiteiten`               | `club/pages/OwnActivitiesPage.tsx`                                          | Club |
| Create / edit an activity in 4 steps (to review, hidden until then) | `/club/activiteiten/nieuw`, `/:id` | `club/pages/ClubActivityEditorPage.tsx`, `club/components/ActivityForm.tsx` | Club |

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

## Administrators: statistics (not in the BPMN)

From the business plan "Local Heroes Admin Statistics Dashboard" (Nov 2026). Every page has the
month in the URL (`?maand=2026-11`). Files under `src/features/statistics/`.

| Page                                                             | Route                                  | File                                                      | Who   |
| ---------------------------------------------------------------- | -------------------------------------- | --------------------------------------------------------- | ----- |
| Overview: visits, accounts, contact, funds, what needs attention | `/beheer/statistieken`                 | `pages/StatisticsOverviewPage.tsx`                        | Admin |
| Demand: searches per sport and age, what found nothing           | `/beheer/statistieken/vraag`           | `pages/StatisticsDemandPage.tsx`                          | Admin |
| Clubs: shown, opened, contacted; one club with its activities    | `/beheer/statistieken/clubs`, `/:id`   | `pages/StatisticsClubsPage.tsx`, `StatisticsClubPage.tsx` | Admin |
| Financial help: page views, fund clicks, the check, L1-L9        | `/beheer/statistieken/financiele-hulp` | `pages/StatisticsFundingPage.tsx`                         | Admin |
| Offer today: clubs, live activities, review queue                | `/beheer/statistieken/aanbod`          | `pages/StatisticsOfferPage.tsx`                           | Admin |
| Reports (print/PDF and CSV): month, club, demand, impact         | `/beheer/statistieken/rapporten/...`   | `pages/StatisticsReportsPage.tsx`, `*ReportPage.tsx`      | Admin |

What the pages count comes from what visitors and parents do: `useRecordStatistic.ts` sends a
visit (`AppLayout`), a search and the shown activities (activity list), opening an activity
(`fromResults` when it came from the list), a click on a club's phone or email (activity details),
opening the Jeugdfonds page and a click on a fund's link. Nothing is sent for clubs and
administrators, and no event names a person (Backend `docs/statistics.md`).

## Design screens

Code comments refer to the screens of the design team's flow by their code (`flow screen M15`).
This table says where each one is built. The names come from those comments; search the code for a
code to find the exact place.

| Screen | Name                                                      | Route                           | File (under `src/features/`)                                           |
| ------ | --------------------------------------------------------- | ------------------------------- | ---------------------------------------------------------------------- |
| M03    | Add a child, step 1: birth month and year, name           | `/aanmelden/kind`               | `children/components/ChildForm.tsx` (`stepped`)                        |
| M04    | Add a child, step 2: favourite sports (optional)          | `/aanmelden/kind`               | `children/components/ChildForm.tsx` (`stepped`)                        |
| M04K   | Child added: "Continue to the app" or "Add another child" | `/aanmelden/kind`               | `children/pages/SignupChildStepPage.tsx`                               |
| M06    | Activity list                                             | `/activiteiten`                 | `activities/pages/ActivityListPage.tsx`, `components/ActivityCard.tsx` |
| M07    | Activity details and what a parent can do with it         | `/activiteiten/:id`             | `activities/components/ParentActivityActions.tsx`                      |
| M08    | Jeugdfonds info                                           | `/jeugdfonds`                   | `funds/pages/JeugdfondsInfoPage.tsx`                                   |
| M09    | Log in                                                    | `/inloggen`                     | `auth/pages/LoginPage.tsx`                                             |
| M10    | Sign up, and "Account created" right after it             | `/aanmelden`, `/aanmelden/kind` | `auth/pages/SignupPage.tsx`, `children/pages/SignupChildStepPage.tsx`  |
| M13    | The check: one question per screen                        | `/jeugdfonds/vragenlijst`       | `eligibility/pages/QuestionnairePage.tsx`                              |
| M14    | Outcome of the check                                      | `/jeugdfonds/vragenlijst`       | `eligibility/pages/QuestionnairePage.tsx` (`Outcome`)                  |
| M15    | "How can the Jeugdfonds help?", next to the costs         | `/activiteiten/:id`             | `activities/components/ActivityDetails.tsx`                            |
| M18    | "What happens now?" after showing interest                | `/activiteiten/:id`             | `activities/components/ParentActivityActions.tsx` (`ShowInterest`)     |

The "Account needed" pop-up (`auth/SignupDialog.tsx`) has no code in the comments.

## Not built yet

Missing in the Backend too, so not in the app: notifications (incl. the club's update to
interested parents), forgotten password, keeping the old version of an edited
activity, storing the privacy consent, a postcode at sign-up (to check that a family lives in
Eindhoven; the Jeugdfonds check only asks it as a question), and the real Jeugdfonds questions and
text.
