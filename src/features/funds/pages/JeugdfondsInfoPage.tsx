import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { fundsApi } from '../api';
import { FundList } from '../components/FundList';

/**
 * BPMN process 1, "Jeugdfonds info": "Show short Jeugdfonds info with the button 'Do the
 * questionnaire to see if you are eligible'". Public; the questionnaire itself needs an account.
 */
export function JeugdfondsInfoPage() {
  const funds = useAsync(fundsApi.list, 'funds');
  return (
    <section>
      <h1>Financiële hulp</h1>
      <p>
        Jeugdfonds Sport &amp; Cultuur betaalt de contributie voor kinderen uit gezinnen met een laag
        inkomen (TODO: tekst van Jeugdfonds).
      </p>
      <p>
        <Link to={paths.questionnaire}>Doe de vragenlijst om te zien of je in aanmerking komt</Link>
      </p>
      <h2>Alle regelingen</h2>
      <AsyncContent state={funds}>{(list) => <FundList funds={list} />}</AsyncContent>
    </section>
  );
}
