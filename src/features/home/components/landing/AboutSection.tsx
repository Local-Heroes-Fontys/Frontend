import { Link } from 'react-router';

import { paths } from '../../../../app/paths';
import { ArrowIcon } from '../../../../shared/ui/ArrowLink';
import { SectionHeading } from './SectionHeading';

/** Why Local Heroes exists, in two short paragraphs for parents. */
export function AboutSection() {
  return (
    <section aria-labelledby="waarom-titel" className="bg-white">
      <div className="page-container grid gap-8 py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <SectionHeading
          id="waarom-titel"
          label="01 — Waarom Local Heroes?"
          title="Ieder kind verdient de kans om te sporten."
          underline
        />
        <div className="flex flex-col gap-6 text-lg leading-relaxed text-body lg:pt-3">
          <p>
            Sporten helpt kinderen om nieuwe vrienden te maken, zelfvertrouwen op te bouwen en
            gezond te blijven. Toch is deelnemen niet voor ieder gezin vanzelfsprekend.
          </p>
          <p>
            Local Heroes helpt ouders om sportactiviteiten te ontdekken en inzicht te krijgen in de
            kosten en beschikbare ondersteuning.
          </p>
          <Link
            to={paths.howItWorks}
            className="inline-flex min-h-11 items-center gap-2 self-start rounded font-semibold text-brand hover:underline focus-ring"
          >
            Ontdek hoe Local Heroes werkt <ArrowIcon />
          </Link>
        </div>
      </div>
    </section>
  );
}
