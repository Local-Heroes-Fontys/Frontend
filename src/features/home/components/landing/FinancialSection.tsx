import { paths } from '../../../../app/paths';
import { ArrowLink } from '../../../../shared/ui/ArrowLink';
import financialPhoto from '../../assets/parent-child-high-five.jpg';
import { SectionHeading } from './SectionHeading';

/**
 * Financial help, in a calm tone: the stakeholder asked to lower the shame of asking for help.
 * We only name the Jeugdfonds Sport & Cultuur, because that is the one fund in scope (the design's
 * "Meedoenbijdrage" is out of scope, so it is left out).
 */
export function FinancialSection() {
  return (
    <section aria-labelledby="hulp-titel" className="bg-brand-dark text-white">
      <div className="page-container grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-12 xl:grid-cols-[minmax(0,548px)_1fr] xl:gap-20 lg:py-12">
        <img
          src={financialPhoto}
          alt="Een moeder geeft haar dochter een high five op het sportveld; het meisje houdt een bal vast."
          width={512}
          height={545}
          loading="lazy"
          // The photo is 512 px wide: never stretch it wider than that, or it gets blurry.
          className="mx-auto aspect-[548/580] w-full max-w-[512px] rounded-tl-[60px] rounded-br-[60px] object-cover"
        />
        <div>
          <SectionHeading
            id="hulp-titel"
            label="Financiële hulp"
            title="Sporten hoeft niet onbetaalbaar te zijn."
            tone="light"
          />
          <div className="mt-8 flex max-w-[37rem] flex-col gap-6 text-lg leading-relaxed">
            <p>Wil je jouw kind laten sporten, maar maak je je zorgen over de kosten?</p>
            <p>
              Het Jeugdfonds Sport &amp; Cultuur helpt gezinnen met een laag inkomen. Het fonds
              betaalt bijvoorbeeld de contributie, rechtstreeks aan de club.
            </p>
            <p>
              Met een paar korte vragen zie je of je in aanmerking komt en hoe je het aanvraagt.
            </p>
          </div>
          <div className="mt-10">
            <ArrowLink to={paths.jeugdfonds}>Bekijk financiële hulp</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
