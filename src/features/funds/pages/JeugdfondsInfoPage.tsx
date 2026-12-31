import { useState } from 'react';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { BrandCard } from '../../../shared/ui/BrandCard';
import { Panel } from '../../../shared/ui/Panel';
import { SignupDialog } from '../../auth/SignupDialog';
import { useAuth } from '../../auth/useAuth';
import { useRecordOnShow } from '../../statistics/useRecordStatistic';
import { fundsApi } from '../api';
import { FundList } from '../components/FundList';

// The order of flow screen M08. When a parent may apply is up to the Jeugdfonds (its real text is
// still a TODO), so the steps don't state a rule for it.
const STEPS = [
  { title: 'Kies een activiteit', text: 'Zoek een sport die past bij je kind.' },
  { title: 'Toon interesse', text: 'De club neemt contact met je op en spreekt een proefles af.' },
  {
    title: 'Vraag het aan',
    text: 'Doe de check hieronder. Daarna zie je hoe je het Jeugdfonds aanvraagt.',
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
  // For the admin statistics (F1): the information about financial help was opened.
  useRecordOnShow({ type: 'FUNDING_INFO_VIEW' }, 'funding-info');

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
          <BrandCard key={step.title} tone={index === 2 ? 'brand-card' : 'brand'} step={index + 1}>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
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

      <Panel action={<CheckAction onAskToSignUp={() => setAskToSignUp(true)} />}>
        <h2>Kom ik in aanmerking?</h2>
        <p>Met een paar korte vragen zie je of je in aanmerking komt en hoe je het aanvraagt.</p>
      </Panel>
      <SignupDialog
        open={askToSignUp}
        onClose={() => setAskToSignUp(false)}
        back={paths.questionnaire}
        message="Een account is gratis. Daarna ga je verder met de check."
      />
    </section>
  );
}

/** "Doe de check": a visitor is asked to sign up first; the check itself is for parents only. */
function CheckAction({ onAskToSignUp }: { onAskToSignUp: () => void }) {
  const { account } = useAuth();
  if (!account) {
    return (
      <button type="button" className="button-primary" onClick={onAskToSignUp}>
        Doe de check
      </button>
    );
  }
  if (account.role === 'parent')
    return <ArrowLink to={paths.questionnaire}>Doe de check</ArrowLink>;
  return <p>De check is voor ouders.</p>;
}

function FundsOverview() {
  const funds = useAsync(fundsApi.list, 'funds');
  return <AsyncContent state={funds}>{(list) => <FundList funds={list} />}</AsyncContent>;
}
