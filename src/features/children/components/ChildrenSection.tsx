import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { MONTH_LABELS } from '../../../shared/lib/labels';
import { Actions } from '../../../shared/ui/Actions';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { Panel } from '../../../shared/ui/Panel';
import { childLabel, childrenApi } from '../api';
import type { Child } from '../api';

/**
 * The parent's children on the profile page, one card each: add, edit, delete, and per child the
 * activities that fit and the saved activities. A part of the page's one section (a heading and
 * its blocks), so brand.css spaces it like the rest of the page.
 */
export function ChildrenSection() {
  const children = useAsync(childrenApi.list, 'children');
  const remove = useSubmit(async (id: number) => {
    await childrenApi.remove(id);
    children.reload();
  });

  return (
    <>
      <h2>Mijn kinderen</h2>
      <p>Met de leeftijd en favoriete sporten van je kind laten we activiteiten zien die passen.</p>
      <ErrorMessage error={remove.error} />
      <AsyncContent state={children}>
        {(list) =>
          list.length === 0 ? (
            <Panel action={<ArrowLink to={paths.newChild}>Kind toevoegen</ArrowLink>}>
              <p>Je hebt nog geen kind toegevoegd.</p>
            </Panel>
          ) : (
            <>
              <ul className="md:grid-cols-2">
                {list.map((child) => (
                  <li key={child.id}>
                    <hgroup>
                      <Eyebrow>Geboren {born(child)}</Eyebrow>
                      <h3>{childLabel(child, list)}</h3>
                    </hgroup>
                    <p>
                      Favoriete sporten:{' '}
                      {child.favouriteSports.map((sport) => sport.name).join(', ') || 'nog geen'}
                    </p>
                    <Actions>
                      <ArrowLink to={paths.activitiesForChild(child.id)}>
                        Activiteiten die passen
                      </ArrowLink>
                      <ArrowLink to={paths.savedActivities(child.id)} variant="brand">
                        Opgeslagen activiteiten
                      </ArrowLink>
                    </Actions>
                    <footer>
                      <Link to={paths.editChild(child.id)}>Wijzigen</Link>
                      <button
                        type="button"
                        disabled={remove.submitting}
                        onClick={() => {
                          // Backend docs/parents-and-children.md: the saved entries go with it.
                          if (
                            confirm(
                              `${childLabel(child, list)} en de opgeslagen activiteiten verwijderen?`,
                            )
                          ) {
                            void remove.submit(child.id);
                          }
                        }}
                      >
                        Verwijderen
                      </button>
                    </footer>
                  </li>
                ))}
              </ul>
              <Actions>
                <ArrowLink to={paths.newChild} variant="brand">
                  Nog een kind toevoegen
                </ArrowLink>
              </Actions>
            </>
          )
        }
      </AsyncContent>
    </>
  );
}

/** "april 2018": the Backend stores the month and the year, never the day. */
function born(child: Child): string {
  return child.birthMonth
    ? `${MONTH_LABELS[child.birthMonth - 1].toLowerCase()} ${child.birthYear}`
    : String(child.birthYear);
}
