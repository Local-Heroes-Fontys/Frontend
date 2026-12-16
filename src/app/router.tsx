import type { ReactNode } from 'react';
import { createBrowserRouter } from 'react-router';

import { ActivityDetailPage } from '../features/activities/pages/ActivityDetailPage';
import { ActivityListPage } from '../features/activities/pages/ActivityListPage';
import { AdminActivitiesPage } from '../features/admin/pages/AdminActivitiesPage';
import { AdminActivityReviewPage } from '../features/admin/pages/AdminActivityReviewPage';
import { AdminClubPage } from '../features/admin/pages/AdminClubPage';
import { AdminClubsPage } from '../features/admin/pages/AdminClubsPage';
import { AdminFundsPage } from '../features/admin/pages/AdminFundsPage';
import { AdminNewClubPage } from '../features/admin/pages/AdminNewClubPage';
import { AdminParentsPage } from '../features/admin/pages/AdminParentsPage';
import { AdminSportsPage } from '../features/admin/pages/AdminSportsPage';
import { RequireRole } from '../features/auth/RequireRole';
import { ChangePasswordPage } from '../features/auth/pages/ChangePasswordPage';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { SignupPage } from '../features/auth/pages/SignupPage';
import type { Role } from '../features/auth/types';
import { ChildEditorPage } from '../features/children/pages/ChildEditorPage';
import { SignupChildStepPage } from '../features/children/pages/SignupChildStepPage';
import { ClubActivityEditorPage } from '../features/club/pages/ClubActivityEditorPage';
import { ClubDashboardPage } from '../features/club/pages/ClubDashboardPage';
import { OwnActivitiesPage } from '../features/club/pages/OwnActivitiesPage';
import { QuestionnairePage } from '../features/eligibility/pages/QuestionnairePage';
import { JeugdfondsInfoPage } from '../features/funds/pages/JeugdfondsInfoPage';
import { HomePage } from '../features/home/pages/HomePage';
import { ClubInterestsPage } from '../features/interests/pages/ClubInterestsPage';
import { MyInterestsPage } from '../features/interests/pages/MyInterestsPage';
import { ProfilePage } from '../features/profile/pages/ProfilePage';
import { SavedActivitiesPage } from '../features/savedActivities/pages/SavedActivitiesPage';
import type { BrandHandle } from '../shared/hooks/useBrandLook';
import { AppLayout } from './layout/AppLayout';
import { RouteErrorPage } from './layout/RouteErrorPage';
import { paths } from './paths';

const ANY_ACCOUNT: Role[] = ['parent', 'club_representative', 'administrator'];

/** A route that only some roles may open; the Backend checks the same on every request. */
function only(roles: Role[], page: ReactNode) {
  return <RequireRole roles={roles}>{page}</RequireRole>;
}
const parent = (page: ReactNode) => only(['parent'], page);
const club = (page: ReactNode) => only(['club_representative'], page);
const admin = (page: ReactNode) => only(['administrator'], page);

/**
 * The pages that already have the brand design: the parent's journey, the activity review (the
 * admin's queue and decision, the club's own activities and editor) and every other admin page.
 * Every other page keeps the grey skeleton look until it is designed (see AppLayout).
 */
const BRAND: BrandHandle = { brand: true };

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    // Any error while showing a page: a plain message instead of React Router's developer screen.
    errorElement: <RouteErrorPage />,
    children: [
      // Public: a visitor can browse (with a preview of the activity list) and read about help.
      { path: paths.home, element: <HomePage /> },
      { path: paths.activities, element: <ActivityListPage />, handle: BRAND },
      { path: paths.jeugdfonds, element: <JeugdfondsInfoPage />, handle: BRAND },
      { path: paths.login, element: <LoginPage />, handle: BRAND },
      { path: paths.signup, element: <SignupPage />, handle: BRAND },
      // Guards itself (see the page), so a temporary password doesn't loop back to it.
      { path: paths.changePassword, element: <ChangePasswordPage />, handle: BRAND },

      // Details need a login (BPMN: "Please sign up first").
      {
        path: paths.activity(':id'),
        element: only(ANY_ACCOUNT, <ActivityDetailPage />),
        handle: BRAND,
      },

      { path: paths.signupChildStep, element: parent(<SignupChildStepPage />), handle: BRAND },
      { path: paths.questionnaire, element: parent(<QuestionnairePage />), handle: BRAND },
      { path: paths.profile, element: parent(<ProfilePage />), handle: BRAND },
      { path: paths.newChild, element: parent(<ChildEditorPage />), handle: BRAND },
      { path: paths.editChild(':id'), element: parent(<ChildEditorPage />), handle: BRAND },
      {
        path: paths.savedActivities(':childId'),
        element: parent(<SavedActivitiesPage />),
        handle: BRAND,
      },
      { path: paths.myInterests, element: parent(<MyInterestsPage />), handle: BRAND },

      { path: paths.club, element: club(<ClubDashboardPage />) },
      { path: paths.clubActivities, element: club(<OwnActivitiesPage />), handle: BRAND },
      { path: paths.newClubActivity, element: club(<ClubActivityEditorPage />), handle: BRAND },
      {
        path: paths.editClubActivity(':id'),
        element: club(<ClubActivityEditorPage />),
        handle: BRAND,
      },
      { path: paths.clubInterests, element: club(<ClubInterestsPage />) },

      { path: paths.adminActivities, element: admin(<AdminActivitiesPage />), handle: BRAND },
      {
        path: paths.adminActivity(':id'),
        element: admin(<AdminActivityReviewPage />),
        handle: BRAND,
      },
      { path: paths.adminClubs, element: admin(<AdminClubsPage />), handle: BRAND },
      { path: paths.adminNewClub, element: admin(<AdminNewClubPage />), handle: BRAND },
      { path: paths.adminClub(':id'), element: admin(<AdminClubPage />), handle: BRAND },
      { path: paths.adminParents, element: admin(<AdminParentsPage />), handle: BRAND },
      { path: paths.adminSports, element: admin(<AdminSportsPage />), handle: BRAND },
      { path: paths.adminFunds, element: admin(<AdminFundsPage />), handle: BRAND },

      { path: '*', element: <p>Deze pagina bestaat niet.</p> },
    ],
  },
]);
