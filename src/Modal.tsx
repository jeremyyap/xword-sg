import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  onHide: () => void;
};

// A native modal dialog: it traps focus and closes on Esc, but not on a tap
// outside it. Long content scrolls under the coloured strip and close button.
export default function Modal({ children, onHide }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
    // Focus the content rather than the first button, which would otherwise
    // show a focus ring on the close button every time. It also lets the
    // arrow keys scroll it.
    body.current?.focus();
  }, []);

  return (
    <dialog ref={dialog} className="modal" onClose={onHide}>
      <button
        type="button"
        className="plain-button close-button"
        aria-label="Close"
        onClick={() => dialog.current?.close()}
      >
        &times;
      </button>
      <div ref={body} className="modal-body" tabIndex={-1}>
        {children}
      </div>
    </dialog>
  );
}
