import { paths } from '../../../../app/paths';
import { ArrowLink } from '../../../../shared/ui/ArrowLink';
import { BrandCard } from '../../../../shared/ui/BrandCard';
import type { Account } from '../../../auth/types';
import { useAuth } from '../../../auth/useAuth';
import { SectionHeading } from './SectionHeading';

/**
 * "Hoe werkt het?": the parent journey in three steps, in the same order as "Zo werkt het" on the
 * Jeugdfonds page. Step 2 is "Toon interesse", not "Meld je kind aan": in the stakeholder meeting
 * (30 Nov) we agreed that parents show interest and the club contacts them, so the site never
 * promises a finished sign-up at a club. Each button goes to where that step happens.
 */
export function StepsSection() {
  const { account } = useAuth();
  const showInterest =
    'Laat de club weten dat je kind wil meedoen. De club neemt dan contact met je op.';

  const steps = [
    {
      title: 'Kies een activiteit',
      text: 'Zoek op sport en leeftijd. Je ziet waar en wanneer het is en wat het kost.',
      link: { to: paths.activities, label: 'Bekijk activiteiten' },
    },
    {
      title: 'Toon interesse',
      text: account ? showInterest : `${showInterest} Hiervoor heb je een gratis account nodig.`,
      link: showInterestLink(account),
    },
    {
      title: 'Hulp bij de kosten',
      text: 'Is het te duur? Kijk of het Jeugdfonds Sport & Cultuur kan helpen.',
      link: { to: paths.jeugdfonds, label: 'Bekijk financiële hulp' },
    },
  ];

  return (
    <section id="hoe-werkt-het" aria-labelledby="stappen-titel" className="bg-surface">
      <div className="page-container py-16 lg:py-20">
        <SectionHeading
          id="stappen-titel"
          label="02 — Hoe werkt het?"
          title="In drie stappen naar een sport."
        />
        <ol className="mt-10 grid gap-6 lg:grid-cols-3 lg:gap-8">
          {steps.map((step, index) => (
            <BrandCard
              key={step.title}
              tone={index === 1 ? 'brand-card' : 'brand'}
              step={index + 1}
            >
              <h3 className="mt-6 text-card-title leading-tight font-bold">{step.title}</h3>
              <p className="mt-6 mb-8 flex-1 text-base leading-relaxed lg:text-lg">{step.text}</p>
              {step.link && (
                <ArrowLink to={step.link.to} fullWidth>
                  {step.link.label}
                </ArrowLink>
              )}
            </BrandCard>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * The button of step 2. A visitor needs the account first; a parent follows up on their interests.
 * A club or an administrator can't show interest, so they get no button.
 */
function showInterestLink(account: Account | null): { to: string; label: string } | null {
  if (!account) return { to: paths.signup, label: 'Maak een gratis account' };
  if (account.role === 'parent') return { to: paths.myInterests, label: 'Bekijk mijn interesses' };
  return null;
}
