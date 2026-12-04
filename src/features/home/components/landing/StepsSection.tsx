import { paths } from '../../../../app/paths';
import { ArrowLink } from '../../../../shared/ui/ArrowLink';
import { BrandCard } from '../../../../shared/ui/BrandCard';
import { useAuth } from '../../../auth/useAuth';
import { SectionHeading } from './SectionHeading';

/**
 * "Hoe werkt het?": the parent journey in three steps. Step 3 is "Toon interesse", not "Meld je
 * kind aan": in the stakeholder meeting (30 Nov) we agreed that parents show interest and the club
 * contacts them, so the site never promises a finished sign-up at a club.
 */
export function StepsSection() {
  const { account } = useAuth();

  const steps = [
    {
      title: 'Ontdek een sport',
      text: 'Bekijk welke sporten en verenigingen er bij jou in de buurt zijn.',
      link: { to: paths.homeSports, label: 'Bekijk sporten' },
    },
    {
      title: 'Bekijk de mogelijkheden',
      text: 'Ontdek wat een activiteit kost en welke financiële ondersteuning mogelijk is.',
      link: { to: paths.jeugdfonds, label: 'Bekijk financiële hulp' },
    },
    {
      title: 'Toon interesse',
      text: 'Heb je een leuke sport gevonden? Laat de club weten dat je interesse hebt. De club neemt dan contact met je op.',
      // Showing interest needs a (free) account; someone who has one goes to the activities.
      link: account
        ? { to: paths.activities, label: 'Bekijk activiteiten' }
        : { to: paths.signup, label: 'Maak een gratis account' },
    },
  ];

  return (
    <section id="hoe-werkt-het" aria-labelledby="stappen-titel" className="scroll-mt-28 bg-surface">
      <div className="page-container py-16 lg:py-20">
        <SectionHeading
          id="stappen-titel"
          label="02 — Hoe werkt het?"
          title="Sporten ontdekken in drie stappen."
        />
        <ol className="mt-10 grid gap-6 md:grid-cols-3 lg:gap-8">
          {steps.map((step, index) => (
            <BrandCard key={step.title} tone={index === 1 ? 'brand-card' : 'brand'}>
              <span className="mt-4 inline-flex size-9 items-center justify-center self-start rounded-md rounded-br-xl bg-accent text-sm font-semibold text-brand-dark">
                <span className="sr-only">Stap </span>0{index + 1}
              </span>
              <h3 className="mt-6 text-card-title leading-tight font-bold">{step.title}</h3>
              <p className="mt-6 mb-8 flex-1 text-base leading-relaxed lg:text-lg">{step.text}</p>
              <ArrowLink to={step.link.to} fullWidth>
                {step.link.label}
              </ArrowLink>
            </BrandCard>
          ))}
        </ol>
      </div>
    </section>
  );
}
