import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { SignupDialog } from '../../auth/SignupDialog';
import { useAuth } from '../../auth/useAuth';
import { fundsApi } from '../api';
import { FundList } from '../components/FundList';

/**
 * BPMN process 1, "Jeugdfonds info": "Show short Jeugdfonds info with the button 'Do the
 * questionnaire to see if you are eligible'". A visitor who clicks it is asked to create an account
 * first and comes back to the questionnaire. Logged in, the funds and how to apply are shown too.
 */
export function JeugdfondsInfoPage() {
  const { account } = useAuth();
  const [askToSignUp, setAskToSignUp] = useState(false);

  return (
    <section>
      <h1>Financiële hulp</h1>
      <p>
        Zijn de kosten van sport een probleem? Jeugdfonds Sport &amp; Cultuur betaalt de contributie
        voor kinderen uit gezinnen met een laag inkomen (TODO: tekst van Jeugdfonds).
      </p>
      <p>
        Met een korte vragenlijst zie je of je gezin in aanmerking komt en hoe je het aanvraagt.
      </p>
      {account ? (
        <>
          {account.role === 'parent' ? (
            <p>
              <Link to={paths.questionnaire}>Doe de vragenlijst</Link>
            </p>
          ) : (
            <p>De vragenlijst is voor ouders.</p>
          )}
          <h2>Alle regelingen</h2>
          <FundsOverview />
        </>
      ) : (
        <>
          <p>
            <button type="button" onClick={() => setAskToSignUp(true)}>
              Doe de vragenlijst om te zien of je in aanmerking komt
            </button>
          </p>
          <SignupDialog
            open={askToSignUp}
            onClose={() => setAskToSignUp(false)}
            back={paths.questionnaire}
            message="Maak eerst een gratis account aan. Daarna ga je meteen verder met de vragenlijst."
          />
        </>
      )}
    </section>
  );
}

function FundsOverview() {
  const funds = useAsync(fundsApi.list, 'funds');
  return <AsyncContent state={funds}>{(list) => <FundList funds={list} />}</AsyncContent>;
}
