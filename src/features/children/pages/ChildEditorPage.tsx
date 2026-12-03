import { useNavigate, useParams } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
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
        <ChildForm
          submitLabel="Toevoegen"
          onSubmit={async (input) => {
            await childrenApi.create(input);
            goBack();
          }}
        />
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
      <AsyncContent state={child}>
        {(loaded) => (
          <ChildForm
            initial={loaded}
            submitLabel="Opslaan"
            onSubmit={async (input) => {
              await childrenApi.update(id, input);
              onDone();
            }}
          />
        )}
      </AsyncContent>
    </section>
  );
}
