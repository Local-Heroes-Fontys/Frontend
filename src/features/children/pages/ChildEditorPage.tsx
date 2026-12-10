import { Link, useNavigate, useParams } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { Actions } from '../../../shared/ui/Actions';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Panel } from '../../../shared/ui/Panel';
import { WithAside } from '../../../shared/ui/WithAside';
import { childrenApi } from '../api';
import { ChildForm } from '../components/ChildForm';

/** `/mijn/kinderen/nieuw` adds a child; `/mijn/kinderen/:id` edits one. Both return to the profile. */
export function ChildEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const goBack = () => navigate(paths.profile);

  if (!id) {
    return (
      <section>
        <h1>Kind toevoegen</h1>
        <Intro />
        <WithAside aside={<WhyWeAsk />}>
          <ChildForm
            stepped
            submitLabel="Kind toevoegen"
            onSubmit={async (input) => {
              await childrenApi.create(input);
              goBack();
            }}
          />
        </WithAside>
        <BackToProfile />
      </section>
    );
  }
  return <EditChild id={Number(id)} onDone={goBack} />;
}

function EditChild({ id, onDone }: { id: number; onDone: () => void }) {
  const child = useAsync(() => childrenApi.get(id), String(id));
  return (
    <section>
      <h1>Kind wijzigen</h1>
      <Intro />
      <AsyncContent state={child}>
        {(loaded) => (
          <WithAside aside={<WhyWeAsk />}>
            <ChildForm
              stepped
              initial={loaded}
              submitLabel="Opslaan"
              onSubmit={async (input) => {
                await childrenApi.update(id, input);
                onDone();
              }}
            />
          </WithAside>
        )}
      </AsyncContent>
      <BackToProfile />
    </section>
  );
}

function Intro() {
  return (
    <p>Met de leeftijd en favoriete sporten van je kind laten we activiteiten zien die passen.</p>
  );
}

/** Rule 8: say what is stored and who sees it. */
function WhyWeAsk() {
  return (
    <Panel as="aside" tone="outline">
      <h2>Waarom vragen we dit?</h2>
      <p>
        We bewaren alleen de maand en het jaar waarin je kind is geboren, nooit de dag. Daarmee
        laten we activiteiten zien die bij de leeftijd passen.
      </p>
      <p>
        De naam is niet verplicht. Een club ziet de naam en de leeftijd van je kind alleen als je
        interesse toont in een activiteit en dat kind kiest.
      </p>
    </Panel>
  );
}

function BackToProfile() {
  return (
    <Actions>
      <Link to={paths.profile}>Terug naar mijn profiel</Link>
    </Actions>
  );
}
