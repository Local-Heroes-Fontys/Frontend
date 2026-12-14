import { Link } from 'react-router';

import { paths } from '../../../../app/paths';
import { ArrowTextLink } from '../../../../shared/ui/ArrowTextLink';
import { AsyncContent } from '../../../../shared/ui/AsyncContent';
import { BrandCard } from '../../../../shared/ui/BrandCard';
import { useSports } from '../../../sports/api';
import { SectionHeading } from './SectionHeading';

// At most two rows of three cards (the design shows one row), so the home page stays short.
// The rest is one click away via "Bekijk alle activiteiten".
const MAX_CARDS = 6;

/**
 * "Welke sport past bij jouw kind?": the sports come from the API (administrators manage them),
 * and each card opens the activity list filtered on that sport. The design's photos, categories
 * ("Teamsport") and descriptions are not in the API, so the cards show the name only. The name is
 * the link and covers the whole card, instead of a "Bekijk ..." button on every card.
 */
export function SportsSection() {
  const sports = useSports();

  return (
    <section id="sporten" aria-labelledby="sporten-titel" className="bg-white">
      <div className="page-container py-16 lg:py-20">
        <SectionHeading
          id="sporten-titel"
          label="03 — Sporten"
          title="Welke sport past bij jouw kind?"
        />
        <p className="mt-6 max-w-[37rem] text-lg leading-relaxed text-body">
          Kies een sport om de activiteiten te zien.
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
                      <BrandCard key={sport.id} tone="surface">
                        <h3 className="mt-3 text-card-title leading-tight font-bold text-brand">
                          <Link
                            to={paths.activitiesForSport(sport.id)}
                            className="rounded decoration-accent decoration-[3px] underline-offset-8 after:absolute after:inset-0 hover:underline focus-ring"
                          >
                            {sport.name}
                            <span aria-hidden="true"> →</span>
                          </Link>
                        </h3>
                      </BrandCard>
                    ))}
                  </ul>
                  <div className="mt-8">
                    <ArrowTextLink to={paths.activities}>Bekijk alle activiteiten</ArrowTextLink>
                  </div>
                </>
              )
            }
          </AsyncContent>
        </div>
      </div>
    </section>
  );
}
