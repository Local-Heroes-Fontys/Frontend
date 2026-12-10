import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { formatDate } from '../../../shared/lib/format';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { Panel } from '../../../shared/ui/Panel';
import { InterestBadge } from '../../../shared/ui/StatusBadge';
import { ActivityCard } from '../../activities/components/ActivityCard';
import { ActivityCardList } from '../../activities/components/ActivityCardList';
import type { Child } from '../../children/api';
import { childLabel, childrenApi } from '../../children/api';
import { interestsApi } from '../api';

/** BPMN process 5: "See the status in their account" -> "Parent knows the next step". */
export function MyInterestsPage() {
  // The children only give an unnamed child its number in the label. Loaded together with the
  // interests, so the label doesn't change once they arrive; without them it has no number.
  const interests = useAsync(
    () => Promise.all([interestsApi.listMine(), childrenApi.list().catch((): Child[] => [])]),
    'my-interests',
  );
  const withdraw = useSubmit(async (id: number) => {
    await interestsApi.withdraw(id);
    interests.reload();
  });

  return (
    <section>
      <h1>Mijn interesses</h1>
      <p>De club neemt contact met je op en houdt hier de status bij.</p>
      <ErrorMessage error={withdraw.error} />
      <AsyncContent state={interests}>
        {([list, allChildren]) =>
          list.length === 0 ? (
            <Panel action={<ArrowLink to={paths.activities}>Bekijk activiteiten</ArrowLink>}>
              <p>Je hebt nog geen interesse getoond.</p>
            </Panel>
          ) : (
            <ActivityCardList>
              {list.map((interest) => (
                <ActivityCard
                  key={interest.id}
                  activity={interest.activity}
                  title={
                    <Link to={paths.activity(interest.activity.id)}>{interest.activity.name}</Link>
                  }
                  badge={<InterestBadge status={interest.status} />}
                >
                  <p>
                    <small>
                      {interest.child
                        ? `Voor ${childLabel(interest.child, allChildren)}`
                        : 'Geen kind gekozen'}{' '}
                      · verstuurd op {formatDate(interest.createdAt)}
                    </small>
                  </p>
                  <footer>
                    <button
                      type="button"
                      disabled={withdraw.submitting}
                      onClick={() => {
                        // Backend docs/interests.md: the club no longer sees a withdrawn interest.
                        if (confirm('Je interesse intrekken? De club ziet die dan niet meer.')) {
                          void withdraw.submit(interest.id);
                        }
                      }}
                    >
                      Intrekken
                    </button>
                  </footer>
                </ActivityCard>
              ))}
            </ActivityCardList>
          )
        }
      </AsyncContent>
    </section>
  );
}
