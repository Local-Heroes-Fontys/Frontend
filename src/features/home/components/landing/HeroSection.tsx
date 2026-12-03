import { Link } from 'react-router';

import { paths } from '../../../../app/paths';
import { ArrowIcon, ArrowLink } from '../../../../shared/ui/ArrowLink';
import heroPhoto from '../../assets/hero-kids-playing.jpg';

/**
 * BPMN process 1, the start: the two ways in are "Ontdek sportactiviteiten" (explore activities)
 * and "Bekijk welke financiële hulp er is" (Jeugdfonds info). Browsing works without an account.
 */
export function HeroSection() {
  return (
    <section aria-labelledby="hero-titel" className="bg-brand text-white">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[1fr_minmax(0,612px)] lg:gap-16 lg:px-16 lg:py-8">
        <div className="flex flex-col justify-center lg:py-12">
          <p className="mb-6 text-[13px] font-semibold tracking-wide uppercase">
            Sport ontdekken. Kosten begrijpen. Hulp vinden.
          </p>
          <h1
            id="hero-titel"
            className="text-[clamp(3rem,7vw,5.5rem)] leading-[0.95] font-black tracking-[-0.03em]"
          >
            Een sport voor ieder kind.
          </h1>
          <p className="mt-8 max-w-[37rem] text-lg leading-relaxed md:text-xl">
            Ontdek sportactiviteiten bij jou in de buurt. Bekijk wat het kost en welke financiële
            hulp beschikbaar is. Zo wordt sporten toegankelijk voor ieder kind.
          </p>
          <div className="mt-10 flex flex-col items-start gap-6">
            <ArrowLink to={paths.activities}>Ontdek sportactiviteiten</ArrowLink>
            <Link
              to={paths.jeugdfonds}
              className="inline-flex min-h-11 items-center gap-2 rounded font-medium text-white hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Bekijk welke financiële hulp er is <ArrowIcon />
            </Link>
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
            <div className="absolute right-0 bottom-0 w-[min(80%,318px)] rounded-br-[28px] bg-accent p-5 text-brand-dark md:p-6">
              <p className="text-xs font-semibold tracking-wide uppercase">Sporten voor iedereen</p>
              <p className="mt-2 text-xl leading-tight font-bold md:text-[25px]">
                Ontdek wat er mogelijk is bij jou in de buurt.
              </p>
            </div>
          </div>
          <figcaption className="mt-6 text-[13px] font-medium tracking-wide uppercase">
            Ontdekken kan zonder account
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
