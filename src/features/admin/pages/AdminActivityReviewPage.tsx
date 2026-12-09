import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';

import { paths } from '../../../app/paths';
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

const DECISIONS: ActivityDecision[] = ['APPROVED', 'NEEDS_CHANGES', 'REJECTED'];

/** BPMN process 5: check the activity, then approve, ask for changes (with a note) or reject. */
export function AdminActivityReviewPage() {
  const id = Number(useParams().id);
  const activity = useAsync(() => adminApi.getActivity(id), String(id));

  return (
    <section>
      <p>
        <Link to={paths.adminActivities}>Terug naar de lijst</Link>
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
            <ReviewForm id={id} onReviewed={activity.reload} />
          </>
        )}
      </AsyncContent>
    </section>
  );
}

const DECISION_HEADING = 'review-decision';

function ReviewForm({ id, onReviewed }: { id: number; onReviewed: () => void }) {
  const [decision, setDecision] = useState<ActivityDecision>('APPROVED');
  const [note, setNote] = useState('');
  const { submit, submitting, error } = useSubmit(adminApi.reviewActivity);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // An approval never carries a note (the Backend refuses one), so a leftover text is dropped.
    const reviewNote = decision === 'APPROVED' ? null : blankToNull(note);
    if (await submit(id, { approvalStatus: decision, reviewNote })) {
      setNote('');
      onReviewed();
    }
  }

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
      <ErrorMessage error={error} />
      <button type="submit" disabled={submitting}>
        Beslissing opslaan
      </button>
    </form>
  );
}
