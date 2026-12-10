import { SectionHeading } from './SectionHeading';

/**
 * Why Local Heroes exists, in two short paragraphs for parents. No link: "Hoe werkt het?" is the
 * next section, right below.
 */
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
            Daarom zie je op Local Heroes bij elke activiteit wat het kost. En is het te duur, dan
            laten we zien welke hulp er is.
          </p>
        </div>
      </div>
    </section>
  );
}
