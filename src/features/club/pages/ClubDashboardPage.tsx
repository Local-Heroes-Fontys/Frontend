import type { FormEvent, ReactNode } from 'react';
import { useState } from 'react';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { Panel } from '../../../shared/ui/Panel';
import { Badge } from '../../../shared/ui/StatusBadge';
import { WithAside } from '../../../shared/ui/WithAside';
import { activitiesApi } from '../../activities/api';
import { interestsApi } from '../../interests/api';
import type { Club } from '../api';
import { clubApi } from '../api';
import type { ClubFormValues } from '../clubForm';
import { toClubFormValues, toClubInput } from '../clubForm';
import { ClubFields } from '../components/ClubFields';

/** BPMN process 4: "Open the club dashboard". The club edits its own details without review. */
export function ClubDashboardPage() {
  const club = useAsync(clubApi.getOwn, 'own-club');
  const todo = useAsync(loadTodo, 'club-todo');
  // The counts only add a badge: while they load, or if they fail, the cards show without one.
  const { needsChanges = 0, newInterests = 0 } = todo.data ?? {};

  return (
    <section>
      <h1>Clubdashboard</h1>
      <p>Hier beheer je de activiteiten en de gegevens van je club.</p>
      {/* A heading above the cards, so the headings go h1 → h2 → h3 (the card titles). */}
      <h2>Wat wil je doen?</h2>
      {/* The titles are short and fixed, so no `even-cards`: the footers already line up. */}
      <ul className="md:grid-cols-3">
        <DashboardCard
          eyebrow="Activiteiten"
          title="Mijn activiteiten"
          badge={needsChanges > 0 && <Badge tone="attention">{needsChanges} aanpassen</Badge>}
          action={
            <ArrowLink to={paths.clubActivities} variant="brand">
              Bekijken
            </ArrowLink>
          }
        >
          De status van je activiteiten, en wat de beheerder heeft gevraagd.
        </DashboardCard>
        <DashboardCard
          eyebrow="Activiteiten"
          title="Nieuwe activiteit"
          action={<ArrowLink to={paths.newClubActivity}>Toevoegen</ArrowLink>}
        >
          Voeg een activiteit toe. De beheerder keurt haar goed voordat ouders haar zien.
        </DashboardCard>
        <DashboardCard
          eyebrow="Ouders"
          title="Interesse van ouders"
          badge={newInterests > 0 && <Badge tone="attention">{newInterests} nieuw</Badge>}
          action={
            <ArrowLink to={paths.clubInterests} variant="brand">
              Bekijken
            </ArrowLink>
          }
        >
          Ouders die interesse hebben getoond, met hun contactgegevens.
        </DashboardCard>
      </ul>
      <h2>Clubgegevens</h2>
      <AsyncContent state={club}>
        {(loaded) => (
          <WithAside aside={<WhatParentsSee />}>
            <OwnClubForm club={loaded} />
          </WithAside>
        )}
      </AsyncContent>
    </section>
  );
}

/**
 * What waits for the club: activities the administrator sent back, and interests nobody followed
 * up yet. Only the totals are needed, so one item per request.
 */
async function loadTodo() {
  const [activities, interests] = await Promise.all([
    activitiesApi.listOwn({ approvalStatus: 'NEEDS_CHANGES', page: 1, pageSize: 1 }),
    interestsApi.listForClub({ status: 'NEW', page: 1, pageSize: 1 }),
  ]);
  return {
    needsChanges: activities.pagination.total,
    newInterests: interests.pagination.total,
  };
}

interface CardProps {
  eyebrow: string;
  title: string;
  /** What needs attention there, e.g. "2 nieuw". */
  badge?: ReactNode;
  children: ReactNode;
  action: ReactNode;
}

/** One way into the club's pages: what it is, and its button on the right of the footer. */
function DashboardCard({ eyebrow, title, badge, children, action }: CardProps) {
  return (
    <li>
      <header>
        <hgroup>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h3>{title}</h3>
        </hgroup>
        {badge}
      </header>
      <p>{children}</p>
      <footer>{action}</footer>
    </li>
  );
}

/** Rule 8: say who sees the data. Club details are not reviewed (Backend docs/clubs.md). */
function WhatParentsSee() {
  return (
    <Panel as="aside" tone="outline">
      <h3>Wat zien ouders?</h3>
      <p>
        Bij je activiteiten zien ouders de naam en het adres van je club, en de contactgegevens die
        je hier invult. Laat je een contactgegeven leeg, dan zien ouders het niet.
      </p>
      <p>Een wijziging is meteen zichtbaar: clubgegevens worden niet beoordeeld.</p>
    </Panel>
  );
}

function OwnClubForm({ club }: { club: Club }) {
  const [values, setValues] = useState(() => toClubFormValues(club));
  // What was last saved: the message shows only while the fields still hold exactly that, so a
  // change after saving hides it (as on the parent's profile).
  const [savedValues, setSavedValues] = useState<ClubFormValues>();
  const saved = savedValues !== undefined && sameValues(savedValues, values);
  const { submit, submitting, error } = useSubmit(clubApi.updateOwn);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const sent = values;
    if (await submit(toClubInput(sent))) setSavedValues(sent);
  }

  return (
    <form onSubmit={handleSubmit}>
      <ClubFields values={values} onChange={setValues} error={error} />
      <ErrorMessage error={error} />
      {saved && <p role="status">Je clubgegevens zijn opgeslagen.</p>}
      <button type="submit" disabled={submitting}>
        Opslaan
      </button>
    </form>
  );
}

function sameValues(a: ClubFormValues, b: ClubFormValues): boolean {
  return (Object.keys(a) as (keyof ClubFormValues)[]).every((key) => a[key] === b[key]);
}
