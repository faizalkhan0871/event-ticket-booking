import { useState, type FormEvent, type ReactNode } from 'react';
import { Modal } from './Modal';
import { ErrorNotice } from './Notice';

interface Props {
  title: string;
  actionLabel: string;
  danger?: boolean;
  onClose: () => void;
  /** Throwing keeps the dialog open and shows the message. */
  onSubmit: (form: FormData) => Promise<void>;
  children: ReactNode;
}

/** Shared shell for every "fill in or confirm, then call the API" dialog. */
export function ActionDialog({ title, actionLabel, danger, onClose, onSubmit, children }: Props) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit(new FormData(event.currentTarget));
    } catch (cause) {
      setError((cause as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} className="mt-4 grid gap-4">
        {children}
        <ErrorNotice message={error} />
        <button type="submit" className={danger ? 'btn-danger' : 'btn'} disabled={busy}>
          {actionLabel}
        </button>
      </form>
    </Modal>
  );
}
