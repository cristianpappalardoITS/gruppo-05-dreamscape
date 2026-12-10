
import { useEffect, useRef } from 'react';
import Button from '../Button/Button';
import './ConfirmDialog.css';

/**
 * Finestra che chiede conferma prima di un'azione.
 * @param {object} props - le proprietà del componente
 * @param {boolean} props.open - true se è aperta
 * @param {string} [props.title='Conferma operazione'] - il titolo
 * @param {React.ReactNode} [props.message] - il messaggio
 * @param {string} [props.confirmLabel='Conferma'] - il testo del pulsante di conferma
 * @param {boolean} [props.danger=false] - true per un'azione che elimina qualcosa
 * @param {boolean} [props.loading=false] - true durante la richiesta
 * @param {Function} props.onConfirm - chiamata alla conferma
 * @param {Function} props.onCancel - chiamata all'annullamento
 * @param {React.ReactNode} [props.children] - altro contenuto
 * @returns {JSX.Element|null}
 */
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
  const dialogRef = useRef(null);
  const cancelRef = useRef(onCancel);
  const loadingRef = useRef(loading);

  // Escape usa sempre l'ultimo onCancel e l'ultimo loading senza rifare la trappola del focus
  useEffect(() => {
    cancelRef.current = onCancel;
    loadingRef.current = loading;
  });

  useEffect(() => {
    if (!open) return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    const focusableSelector = [
      'button:not(:disabled)',
      'a[href]',
      'input:not(:disabled)',
      'select:not(:disabled)',
      'textarea:not(:disabled)',
      '[tabindex]:not([tabindex="-1"])',
    ].join(', ');
    const getFocusable = () => [...dialog.querySelectorAll(focusableSelector)];
    const previouslyFocused = document.activeElement;
    const initialFocus = dialog.querySelector('.confirm-dialog-actions button:not(:disabled)')
      ?? getFocusable()[0]
      ?? dialog;

    initialFocus.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !loadingRef.current) {
        cancelRef.current?.();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const focusIsOutside = !dialog.contains(document.activeElement);

      if (event.shiftKey && (document.activeElement === first || focusIsOutside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || focusIsOutside)) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="confirm-dialog-overlay">
      <div
        ref={dialogRef}
        className="confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        tabIndex={-1}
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
