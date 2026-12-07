import { useState } from 'react';

import { paths } from '../../../app/paths';
import { INTEREST_STATUS_LABELS } from '../../../shared/lib/labels';
import { useAsync } from '../../../shared/hooks/useAsync';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { BrandCard } from '../../../shared/ui/BrandCard';
import { SignupDialog } from '../../auth/SignupDialog';
import { useAuth } from '../../auth/useAuth';
import { fundsApi } from '../api';
import { FundList } from '../components/FundList';

// The order from the flow (screen M08): help comes after the club has made contact.
const STEPS = [
  { title: 'Kies een activiteit', text: 'Zoek een sport die past bij je kind.' },
  { title: 'Toon interesse', text: 'De club neemt contact met je op en spreekt een proefles af.' },
  {
    title: 'Vraag het aan',
    text: `Staat je interesse op "${INTEREST_STATUS_LABELS.TRIAL_ARRANGED}"? Vraag het Jeugdfonds dan aan via de link.`,
  },
  { title: 'Het fonds betaalt', text: 'Na goedkeuring betaalt het Jeugdfonds de club direct.' },
];

/**
 * BPMN process 1, "Jeugdfonds info" (flow screen M08): what the Jeugdfonds pays and how it works,
 * then "View activities", and at the bottom the button to do the check. A visitor who clicks it is
 * asked to create an account first and comes back to the check. Logged in, the funds and how to
 * apply are shown too.
 */
export function JeugdfondsInfoPage() {
  const { account } = useAuth();
  const [askToSignUp, setAskToSignUp] = useState(false);

  return (
    <section>
      <h1>Financiële hulp</h1>
      {/* TODO(jeugdfonds): the real text from Jeugdfonds Sport & Cultuur. */}
      <p>
        Zijn de kosten van sport een probleem? Het Jeugdfonds Sport &amp; Cultuur helpt gezinnen met
        een laag inkomen. Het fonds betaalt bijvoorbeeld de contributie, rechtstreeks aan de club.
      </p>

      <h2>Zo werkt het</h2>
      <ol className="sm:grid-cols-2 xl:grid-cols-4">
        {STEPS.map((step, index) => (
          <BrandCard key={step.title} tone={index === 2 ? 'brand-card' : 'brand'}>
            <span className="mt-4 inline-flex size-9 items-center justify-center self-start rounded-md rounded-br-xl bg-accent text-sm font-semibold text-brand-dark">
              <span className="sr-only">Stap </span>0{index + 1}
            </span>
            <h3 className="mt-5! text-card-title text-white!">{step.title}</h3>
            <p className="mb-0! text-base text-white">{step.text}</p>
          </BrandCard>
        ))}
      </ol>
      <p>
        <ArrowLink to={paths.activities}>Bekijk activiteiten</ArrowLink>
      </p>

      {account && (
        <>
          <h2>Alle regelingen</h2>
          <FundsOverview />
        </>
      )}

      <div className="mt-12 flex flex-col items-start gap-4 rounded-tl-[28px] rounded-br-[28px] bg-surface p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div>
          <h2 className="mt-0! mb-2!">Kom ik in aanmerking?</h2>
          <p className="m-0!">
            Een paar korte vragen. Je ziet meteen het resultaat en hoe je het aanvraagt.
          </p>
        </div>
        {!account && (
          <button type="button" className="button-primary" onClick={() => setAskToSignUp(true)}>
            Doe de check
          </button>
        )}
        {account?.role === 'parent' && <ArrowLink to={paths.questionnaire}>Doe de check</ArrowLink>}
        {account && account.role !== 'parent' && <p className="m-0!">De check is voor ouders.</p>}
      </div>
      <SignupDialog
        open={askToSignUp}
        onClose={() => setAskToSignUp(false)}
        back={paths.questionnaire}
        message="Maak eerst een gratis account aan. Daarna ga je meteen verder met de check."
      />
    </section>
  );
}

function FundsOverview() {
  const funds = useAsync(fundsApi.list, 'funds');
  return <AsyncContent state={funds}>{(list) => <FundList funds={list} />}</AsyncContent>;
}
