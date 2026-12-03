import { paths } from '../../../../app/paths';
import { ArrowLink } from '../../../../shared/ui/ArrowLink';

/** The closing call to action: one last, clear way into the activities. */
export function CallToActionSection() {
  return (
    <section aria-labelledby="afsluiting-titel" className="bg-brand text-white">
      <div className="mx-auto grid max-w-[1440px] items-end gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_auto] lg:px-16 lg:py-12">
        <div>
          <p className="mb-4 text-[13px] font-semibold tracking-wide uppercase">
            Ieder kind verdient een kans
          </p>
          <h2
            id="afsluiting-titel"
            className="max-w-[15ch] text-[clamp(2.5rem,5vw,3.875rem)] leading-[1.02] font-bold tracking-[-0.02em]"
          >
            De volgende sportheld begint hier.
          </h2>
          <p className="mt-8 max-w-[44rem] text-lg leading-relaxed md:text-xl">
            Ontdek welke sportactiviteiten er bij jou in de buurt zijn en geef jouw kind de kans om
            iets nieuws te proberen.
          </p>
          <span aria-hidden="true" className="mt-6 block h-1.5 w-[110px] rounded-full bg-accent" />
        </div>
        <div className="lg:pb-6">
          <ArrowLink to={paths.activities}>Ontdek het sportaanbod</ArrowLink>
        </div>
      </div>
    </section>
  );
}
