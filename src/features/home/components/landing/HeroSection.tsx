import { paths } from '../../../../app/paths';
import { ArrowLink } from '../../../../shared/ui/ArrowLink';
import { ArrowTextLink } from '../../../../shared/ui/ArrowTextLink';
import heroPhoto from '../../assets/hero-kids-playing.jpg';

/**
 * BPMN process 1, the start: the two ways in are "Bekijk activiteiten" (explore activities) and
 * "Bekijk financiële hulp" (Jeugdfonds info). Browsing works without an account.
 */
export function HeroSection() {
  return (
    <section aria-labelledby="hero-titel" className="bg-brand text-white">
      <div className="page-container grid gap-10 py-12 md:py-16 lg:grid-cols-2 lg:gap-12 xl:grid-cols-[1fr_minmax(0,612px)] xl:gap-16 lg:py-8">
        <div className="flex flex-col justify-center lg:py-12">
          <p className="mb-6 text-label font-semibold tracking-wide uppercase">
            Sport ontdekken. Kosten bekijken. Hulp vinden.
          </p>
          <h1
            id="hero-titel"
            className="text-[clamp(3rem,7vw,5.5rem)] leading-[0.95] font-black tracking-[-0.03em]"
          >
            Een sport voor ieder kind.
          </h1>
          <p className="mt-8 max-w-[37rem] text-lg leading-relaxed md:text-xl">
            Local Heroes laat ouders in Eindhoven zien welke sportactiviteiten er zijn, wat ze
            kosten en waar je hulp krijgt als het te duur is.
          </p>
          <div className="mt-10 flex flex-col items-start gap-6">
            <ArrowLink to={paths.activities}>Bekijk activiteiten</ArrowLink>
            <ArrowTextLink to={paths.jeugdfonds} tone="light">
              Bekijk financiële hulp
            </ArrowTextLink>
          </div>
        </div>

        <figure>
          <div className="relative">
            <img
              src={heroPhoto}
              alt="Vier lachende kinderen rennen achter een bal aan op een grasveld in de wijk."
              width={1200}
              height={854}
              className="aspect-[612/592] w-full rounded-tl-[60px] object-cover object-[30%_center] lg:rounded-tl-[80px]"
            />
            {/* Smaller on a phone, so the card doesn't cover the children in the photo. */}
            <div className="absolute right-0 bottom-0 w-[min(70%,318px)] rounded-br-[28px] bg-accent p-4 text-brand-dark sm:p-5 md:p-6">
              <p className="text-xs font-semibold tracking-wide uppercase">Gratis voor ouders</p>
              <p className="mt-2 text-lg leading-tight font-bold sm:text-xl md:text-[25px]">
                Rondkijken kan zonder account.
              </p>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}
