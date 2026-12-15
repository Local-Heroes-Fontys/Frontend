import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router';

import { useSubmit } from '../../../shared/hooks/useSubmit';
import { Actions } from '../../../shared/ui/Actions';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { LeaveFormDialog } from '../../../shared/ui/LeaveFormDialog';
import { ProgressBar } from '../../../shared/ui/ProgressBar';
import type { Activity, ActivityInput } from '../../activities/types';
import type { Sport } from '../../sports/api';
import {
  LAST_STEP,
  STEPS,
  stepWithError,
  toActivityFormValues,
  toActivityInput,
} from '../activityForm';
import { checkStep } from '../activityFormChecks';
import { ActivityAboutFields } from './ActivityAboutFields';
import { ActivityCostFields } from './ActivityCostFields';
import { ActivityPlaceTimeFields } from './ActivityPlaceTimeFields';
import { ActivitySummary } from './ActivitySummary';

interface Props {
  sports: Sport[];
  /** The activity to edit; empty for a new one. */
  initial?: Activity;
  onSubmit: (input: ActivityInput) => Promise<unknown>;
  /** "Terug" on the first step: leave the form without saving. */
  onCancel: () => void;
}

/**
 * BPMN process 4: "Create a new activity with all details" / "Edit an existing activity". Both go
 * to the administrator for review; an edited activity is hidden from parents until approved.
 */
export function ActivityForm({ sports, initial, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState(() => toActivityFormValues(initial, sports));
  const [step, setStep] = useState(1);
  // The step the club tried to leave with mistakes. Its messages then follow what the club types,
  // so each one goes as soon as that field is right.
  const [checkedStep, setCheckedStep] = useState<number>();
  const problems = checkedStep === step ? checkStep(step, values) : {};

  // When something was changed, every way out (the browser's back button, "Terug" on step 1,
  // "Terug naar mijn activiteiten") asks first. Saving leaves without asking.
  const [start] = useState(() => JSON.stringify(values));
  const changed = JSON.stringify(values) !== start;
  const saving = useRef(false);
  const blocker = useBlocker(() => changed && !saving.current);

  // Reloading or closing the tab is not a route change, so useBlocker doesn't see it: there the
  // browser asks, with its own text.
  useEffect(() => {
    if (!changed) return;
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [changed]);

  const { submit, submitting, error, reset } = useSubmit(async (input: ActivityInput) => {
    saving.current = true;
    try {
      await onSubmit(input);
    } catch (err) {
      saving.current = false;
      // The Backend checks more than this form: show the step with the field it complains about.
      const back = stepWithError(err);
      if (back) setStep(back);
      throw err;
    }
  });

  // Each new step (also when the Backend sends the club back) starts at its title: the page would
  // stay scrolled down at "Volgende", and a screen reader wouldn't hear the new step.
  const stepTitle = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    stepTitle.current?.focus({ preventScroll: true });
    stepTitle.current?.scrollIntoView({ block: 'start' }); // index.css's scroll-padding: below the header
  }, [step]);

  // Another step clears the Backend's error: it belongs to the attempt that was sent, and the club
  // may have fixed it. (The Backend sending the club back uses setStep, so that error stays.)
  function goToStep(next: number) {
    reset();
    setCheckedStep(undefined);
    setStep(next);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (step === LAST_STEP) {
      void submit(toActivityInput(values)); // The Backend checks everything once more.
    } else if (Object.keys(checkStep(step, values)).length > 0) {
      setCheckedStep(step); // The browser has checked `required`; checkStep the rest of the step.
    } else {
      goToStep(step + 1);
    }
  }

  const fields = { values, onChange: setValues, error, problems };
  return (
    <form onSubmit={handleSubmit}>
      <Eyebrow>
        Stap {step} van {LAST_STEP}
      </Eyebrow>
      <h2 ref={stepTitle} tabIndex={-1}>
        <span className="sr-only">
          Stap {step} van {LAST_STEP}:{' '}
        </span>
        {STEPS[step - 1].title}
      </h2>
      <ProgressBar value={step} max={LAST_STEP} label="Voortgang" />

      {step === 1 && <ActivityAboutFields {...fields} sports={sports} />}
      {step === 2 && <ActivityPlaceTimeFields {...fields} />}
      {step === 3 && <ActivityCostFields {...fields} />}
      {step === LAST_STEP && <ActivitySummary values={values} sports={sports} onEdit={goToStep} />}

      <ErrorMessage error={error} />
      <LeaveFormDialog blocker={blocker} />
      {/* "Terug" left, forward right, as in the order of the steps. Enter still goes forward:
          "Terug" is not a submit button. */}
      <Actions>
        {/* On the first step "Terug" leaves the form, so every step has a way back. */}
        <button
          type="button"
          disabled={submitting}
          onClick={() => (step > 1 ? goToStep(step - 1) : onCancel())}
        >
          Terug
        </button>
        <button type="submit" disabled={submitting}>
          {step < LAST_STEP
            ? `Volgende: ${STEPS[step].title.toLowerCase()}`
            : 'Opslaan en ter beoordeling versturen'}
        </button>
      </Actions>
    </form>
  );
}
