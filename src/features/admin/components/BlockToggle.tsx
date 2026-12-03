import { useSubmit } from '../../../shared/hooks/useSubmit';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';

interface Props {
  /** What is blocked, for the confirm question, e.g. "deze club". */
  subject: string;
  blocked: boolean;
  onChange: (blocked: boolean) => Promise<unknown>;
}

/**
 * Blocks or unblocks a club or a parent. Blocking can be undone and deletes nothing, but it
 * takes the account offline at once, so it is confirmed first.
 */
export function BlockToggle({ subject, blocked, onChange }: Props) {
  const { submit, submitting, error } = useSubmit(onChange);
  const next = !blocked;
  return (
    <>
      <button
        type="button"
        disabled={submitting}
        onClick={() => {
          if (confirm(`${next ? 'Blokkeer' : 'Deblokkeer'} ${subject}?`)) void submit(next);
        }}
      >
        {next ? 'Blokkeren' : 'Deblokkeren'}
      </button>
      <ErrorMessage error={error} />
    </>
  );
}
