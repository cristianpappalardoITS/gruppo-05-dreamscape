
import { useEffect } from 'react';
import Button from '../Button/Button';
import './ConfirmDialog.css';

export default function ConfirmDialog({
  open,
  title = 'Conferma operazione',
  message,
  confirmLabel = 'Conferma',
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
  children,
}) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !loading) {
        onCancel?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onCancel, loading]);

  if (!open) return null;

  return (
    <div className="confirm-dialog-overlay">
      <div
        className="confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <h2 id="confirm-dialog-title">{title}</h2>

        {message && <p>{message}</p>}

        {children}

        <div className="confirm-dialog-actions">
          <Button
            variant="outlined"
            onClick={onCancel}
            disabled={loading}
          >
            Annulla
          </Button>

          <Button
            variant={danger ? 'danger' : 'filled'}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
