import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';

import { isApiError } from '../../../shared/api/ApiError';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { blankToNull, fieldError } from '../../../shared/lib/forms';
import { APPROVAL_STATUS_LABELS } from '../../../shared/lib/labels';
import { Actions } from '../../../shared/ui/Actions';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { TextAreaField } from '../../../shared/ui/FormFields';
import { ActivityDetails } from '../../activities/components/ActivityDetails';
import type { ActivityDecision } from '../api';
import { adminApi } from '../api';
import { queuePath, reviewedState } from '../reviewed';

const DECISIONS: ActivityDecision[] = ['APPROVED', 'NEEDS_CHANGES', 'REJECTED'];

/** BPMN process 5: check the activity, then approve, ask for changes (with a note) or reject. */
export function AdminActivityReviewPage() {
  const id = Number(useParams().id);
  const activity = useAsync(() => adminApi.getActivity(id), String(id));
  // The queue with the filter and page it was opened from.
  const queue = queuePath(useLocation().state);

  return (
    <section>
      <p>
        <Link to={queue}>Terug naar de lijst</Link>
      </p>
      <AsyncContent state={activity}>
        {(loaded) => (
          <>
            <ActivityDetails activity={loaded} showReview />
            <h2 id={DECISION_HEADING}>Beslissing</h2>
            <p>
              Goedgekeurd is meteen zichtbaar voor ouders. Bij &quot;Aanpassen nodig&quot; of
              &quot;Afgewezen&quot; ziet de club je opmerking bij haar activiteiten.
            </p>
            <ReviewForm
              id={id}
              name={loaded.name}
              queue={queue}
              updatedAt={loaded.updatedAt}
              onOutdated={activity.reload}
            />
          </>
        )}
      </AsyncContent>
    </section>
  );
}

const DECISION_HEADING = 'review-decision';

interface ReviewFormProps {
  id: number;
  /** The activity's name, for the confirmation in the review queue. */
  name: string;
  /** Where a saved decision goes: the queue with its filter and page. */
  queue: string;
  /** The `updatedAt` of the activity shown above the form: the version the decision is about. */
  updatedAt: string;
  /** Loads the activity again when it changed after this page loaded it (409). */
  onOutdated: () => void;
}

function ReviewForm({ id, name, queue, updatedAt, onOutdated }: ReviewFormProps) {
  const navigate = useNavigate();
  const [decision, setDecision] = useState<ActivityDecision>('APPROVED');
  const [note, setNote] = useState('');
  const { submit, submitting, error } = useSubmit(adminApi.reviewActivity);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // An approval never carries a note (the Backend refuses one), so a leftover text is dropped.
    const reviewNote = decision === 'APPROVED' ? null : blankToNull(note);
    if (await submit(id, { approvalStatus: decision, reviewNote, updatedAt })) {
      // Back to the queue, which confirms the decision once, so the administrator can go on to the
      // next activity. On an error they stay here and see it below the form.
      navigate(queue, { state: reviewedState({ name, decision }) });
    }
  }

  // 409: the club changed the activity (or another administrator decided) after this page loaded
  // it. Load the new version, so the administrator decides about what they see.
  useEffect(() => {
    if (isApiError(error, 409)) onOutdated();
  }, [error, onOutdated]);

  return (
    <form onSubmit={handleSubmit}>
      {/* Three choices side by side, like the answers in the Jeugdfonds check: one tap each. */}
      <Actions labelledBy={DECISION_HEADING}>
        {DECISIONS.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={decision === value}
            disabled={submitting}
            onClick={() => setDecision(value)}
          >
            {APPROVAL_STATUS_LABELS[value]}
          </button>
        ))}
      </Actions>
      {decision !== 'APPROVED' && (
        <TextAreaField
          label={
            decision === 'NEEDS_CHANGES' ? 'Wat moet de club aanpassen?' : 'Reden voor de club'
          }
          optional={decision === 'REJECTED'}
          required={decision === 'NEEDS_CHANGES'}
          value={note}
          onChange={setNote}
          error={fieldError(error, 'reviewNote')}
        />
      )}
      {isApiError(error, 409) ? (
        <p role="alert">
          De club heeft deze activiteit intussen gewijzigd, of er is al een beslissing genomen. De
          nieuwste versie staat hierboven: bekijk die en beslis opnieuw.
        </p>
      ) : (
        <ErrorMessage error={error} />
      )}
      <button type="submit" className="button-secondary" disabled={submitting}>
        Beslissing opslaan
      </button>
    </form>
  );
}
