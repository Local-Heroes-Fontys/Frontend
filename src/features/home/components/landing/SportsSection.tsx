import { Link } from 'react-router';

import { paths } from '../../../../app/paths';
import { ArrowIcon, ArrowLink } from '../../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../../shared/ui/AsyncContent';
import { useSports } from '../../../sports/api';
import { SectionHeading } from './SectionHeading';

// At most two rows of three cards (the design shows one row), so the home page stays short.
// The rest is one click away via "Bekijk alle sportactiviteiten".
const MAX_CARDS = 6;

/**
 * "Welke sport past bij jouw kind?": the sports come from the API (administrators manage them),
 * and each card opens the activity list filtered on that sport. The design's photos, categories
 * ("Teamsport") and descriptions are not in the API, so the cards show the name only.
 */
export function SportsSection() {
  const sports = useSports();

  return (
    <section id="sporten" aria-labelledby="sporten-titel" className="scroll-mt-28 bg-white">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-16 lg:py-20">
        <SectionHeading
          id="sporten-titel"
          label="03 — Ontdek sporten"
          title="Welke sport past bij jouw kind?"
        />
        <p className="mt-6 max-w-[37rem] text-lg leading-relaxed text-body">
          Van voetbal tot zwemmen en van dansen tot andere leuke activiteiten. Ontdek wat er
          mogelijk is bij jou in de buurt.
        </p>

        <div className="mt-10 text-body">
          <AsyncContent state={sports}>
            {(list) =>
              list.length === 0 ? (
                <p className="text-lg">
                  Er staan nog geen sporten online.{' '}
                  <Link to={paths.activities} className="font-semibold text-brand underline">
                    Bekijk alle activiteiten
                  </Link>
                </p>
              ) : (
                <>
                  <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                    {list.slice(0, MAX_CARDS).map((sport) => (
                      <li
                        key={sport.id}
                        className="relative flex flex-col rounded-tl-[28px] rounded-br-[28px] bg-surface p-6"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute top-0 left-6 h-1.5 w-12 bg-accent"
                        />
                        <h3 className="mt-3 text-[27px] leading-tight font-bold text-brand">
                          {sport.name}
                        </h3>
                        <div className="mt-6">
                          <ArrowLink to={paths.activitiesForSport(sport.id)} variant="brand">
                            Bekijk {sport.name}
                          </ArrowLink>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={paths.activities}
                    className="mt-8 inline-flex min-h-11 items-center gap-2 rounded font-semibold text-brand hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Bekijk alle sportactiviteiten <ArrowIcon />
                  </Link>
                </>
              )
            }
          </AsyncContent>
        </div>
      </div>
    </section>
  );
}
