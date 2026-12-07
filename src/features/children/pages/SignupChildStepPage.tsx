import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { paths, readRedirect } from '../../../app/paths';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import type { Child } from '../api';
import { childLabel, childrenApi } from '../api';
import { ChildForm } from '../components/ChildForm';

type Phase = { name: 'created' } | { name: 'child' } | { name: 'added'; child: Child };

/**
 * BPMN process 2, step 2: "Add a child now? (optional)", as the flow screens after sign-up:
 * - M10 "Account created": "Next: add your child" or "Add later" (straight back).
 * - M03 and M04: the child in two short steps (ChildForm `stepped`).
 * - M04K "Child added": "Continue to the app" or "Add another child".
 * Either way the parent goes back to the page they started from. Coming from the activity list, it
 * opens filtered for the new child (process 1: "filtered by the child's age and favourite sports").
 */
export function SignupChildStepPage() {
  const [searchParams] = useSearchParams();
  const next = readRedirect(searchParams, paths.activities);
  const [phase, setPhase] = useState<Phase>({ name: 'created' });

  if (phase.name === 'created') {
    return (
      <section>
        <h1>Je account is aangemaakt</h1>
        <p>
          Welkom bij Local Heroes! Voeg nu je kind toe. Dan laten we activiteiten zien die passen
          bij de leeftijd en de sporten die je kind leuk vindt. Een kind toevoegen is niet
          verplicht.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <button
            type="button"
            className="button-primary"
            onClick={() => setPhase({ name: 'child' })}
          >
            Volgende: voeg je kind toe
          </button>
          <Link to={next}>Later toevoegen</Link>
        </div>
      </section>
    );
  }

  if (phase.name === 'added') {
    const forList = next === paths.activities;
    return (
      <section>
        <h1>{phase.child.name ? `${phase.child.name} is toegevoegd` : 'Je kind is toegevoegd'}</h1>
        <p>
          {forList
            ? `We laten nu eerst activiteiten zien die passen bij ${childLabel(phase.child)}.`
            : 'Je kunt verder waar je gebleven was.'}{' '}
          Je kinderen staan ook in je profiel.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <ArrowLink to={forList ? paths.activitiesForChild(phase.child.id) : next}>
            {forList ? 'Bekijk activiteiten' : 'Verder'}
          </ArrowLink>
          {/* Going back to the form step shows an empty form for the next child. */}
          <button type="button" onClick={() => setPhase({ name: 'child' })}>
            Nog een kind toevoegen
          </button>
        </div>
      </section>
    );
  }

  return (
    <section>
      <h1>Je kind toevoegen</h1>
      <p>
        Twee korte stappen. Je kunt dit later altijd aanpassen via <strong>Mijn profiel</strong>.
      </p>
      <ChildForm
        stepped
        submitLabel="Kind toevoegen"
        onSubmit={async (input) => {
          const child = await childrenApi.create(input);
          setPhase({ name: 'added', child });
        }}
      />
      <p>
        <Link to={next}>Nu overslaan, later toevoegen</Link>
      </p>
    </section>
  );
}
