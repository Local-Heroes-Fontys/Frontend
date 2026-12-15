import { useEffect, useRef } from 'react';
import type { Blocker } from 'react-router';

import { Actions } from './Actions';

interface Props {
  /** From React Router's useBlocker: "blocked" while a way out of the form waits for an answer. */
  blocker: Blocker;
}

/**
 * Asks before the user leaves a form with unsaved changes, whichever way they leave: the
 * browser's back button, a link, or a "Terug" button. Uses the native <dialog> (focus, Escape),
 * like SignupDialog; Escape or "Verder met invullen" stays on the form.
 */
export function LeaveFormDialog({ blocker }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const open = blocker.state === 'blocked';

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog ref={dialog} onClose={() => blocker.reset?.()} aria-labelledby="leave-form-title">
      <h2 id="leave-form-title">Weggaan zonder op te slaan?</h2>
      <p>Wat je hebt ingevuld of gewijzigd, wordt dan niet bewaard.</p>
      <Actions>
        <button type="button" className="button-primary" onClick={() => blocker.reset?.()}>
          Verder met invullen
        </button>
        <button type="button" onClick={() => blocker.proceed?.()}>
          Weggaan
        </button>
      </Actions>
    </dialog>
  );
}
