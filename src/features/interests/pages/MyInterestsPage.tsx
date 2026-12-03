import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { INTEREST_STATUS_LABELS } from '../../../shared/lib/labels';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { childLabel } from '../../children/api';
import { interestsApi } from '../api';

/** BPMN process 5: "See the status in their account" -> "Parent knows the next step". */
export function MyInterestsPage() {
  const interests = useAsync(interestsApi.listMine, 'my-interests');
  const withdraw = useSubmit(async (id: number) => {
    await interestsApi.withdraw(id);
    interests.reload();
  });

  return (
    <section>
      <h1>Mijn interesses</h1>
      <ErrorMessage error={withdraw.error} />
      <AsyncContent state={interests}>
        {(list) =>
          list.length === 0 ? (
            <p>Je hebt nog geen interesse getoond.</p>
          ) : (
            <ul>
              {list.map((interest) => (
                <li key={interest.id}>
                  <Link to={paths.activity(interest.activity.id)}>{interest.activity.name}</Link> (
                  {interest.activity.club.name}) voor{' '}
                  {interest.child ? childLabel(interest.child) : 'geen kind gekozen'}. Status:{' '}
                  {INTEREST_STATUS_LABELS[interest.status]}{' '}
                  <button
                    type="button"
                    disabled={withdraw.submitting}
                    onClick={() => void withdraw.submit(interest.id)}
                  >
                    Intrekken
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
