import { useEffect, useRef } from 'react';

import { SignupPrompt } from './SignupPrompt';

interface Props {
  open: boolean;
  onClose: () => void;
  /** Where to return after signing up or logging in. */
  back: string;
  message?: string;
}

/**
 * The BPMN's "pop-up 'Please sign up first'": a modal over the current page, so the visitor keeps
 * their place. Uses the native <dialog>, which handles focus and the Escape key.
 */
export function SignupDialog({ open, onClose, back, message }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog ref={dialog} onClose={onClose}>
      <SignupPrompt back={back} message={message} />
      <div className="mt-6 border-t border-muted pt-4">
        <button type="button" onClick={onClose}>
          Nu niet
        </button>
      </div>
    </dialog>
  );
}
