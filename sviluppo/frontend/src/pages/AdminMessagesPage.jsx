import { useEffect, useState } from 'react';
import { api } from '../api.js';
import AdminLayout from '../components/Admin/AdminLayout';

const PAGE_SIZE = 20;
const statusNames = { NEW: 'Da leggere', READ: 'Letto', ARCHIVED: 'Archiviato' };
const filters = [
  { status: 'NEW', label: 'Da leggere' },
  { status: 'READ', label: 'Letti' },
  { status: 'ARCHIVED', label: 'Archiviati' },
  { status: '', label: 'Tutti' },
];

/**
 * Scrive data e ora nel formato italiano.
 * @param {string} iso - la data del backend
 * @returns {string} il testo
 */
const formatDate = (iso) => new Date(iso).toLocaleString('it-IT', { timeZone: 'Europe/Rome', dateStyle: 'short', timeStyle: 'short' });

/**
 * Prepara l'indirizzo dei messaggi con il filtro scelto.
 * @param {string} status - lo stato dei messaggi, vuoto per tutti
 * @param {number} page - il numero di pagina
 * @returns {string} l'indirizzo
 */
function messagesPath(status, page) {
  const params = new URLSearchParams({ page, size: PAGE_SIZE });
  if (status) params.set('status', status);
  return `/admin/contact-messages?${params}`;
}

/**
 * Messaggi del form Contatti (GET e PUT /admin/contact-messages): si leggono e si archiviano, non si cancellano.
 * @returns {JSX.Element}
 */
export default function AdminMessagesPage() {
  // Filtro e pagina insieme: cambiando filtro si torna sempre alla prima pagina
  const [view, setView] = useState({ status: 'NEW', page: 0 });
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState(null);
  const [changing, setChanging] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api(messagesPath(view.status, view.page))
      .then((data) => {
        if (cancelled) return;
        // L'ultima pagina si è svuotata: si torna a quella prima
        if (data.items.length === 0 && view.page > 0) setView({ ...view, page: view.page - 1 });
        else setMessages(data);
      })
      .catch((err) => { if (!cancelled) setError(err); });
    return () => { cancelled = true; };
  }, [view]);

  const show = (next) => {
    setError(null);
    setView(next);
  };

  const changeStatus = async (message, status) => {
    setChanging(message.id);
    setError(null);
    try {
      await api(`/admin/contact-messages/${message.id}`, { method: 'PUT', body: { status } });
      setView((current) => ({ ...current })); // rilegge la pagina: il messaggio può uscire dal filtro
    } catch (err) {
      setError(err);
    } finally {
      setChanging(null);
    }
  };

  return (
    <AdminLayout title="Messaggi">
      <div className="admin-row-actions" role="group" aria-label="Messaggi da mostrare" style={{ marginBottom: 24 }}>
        {filters.map((filter) => (
          <button
            key={filter.label}
            type="button"
            className={`admin-button admin-button--small${view.status === filter.status ? ' admin-button--filled' : ''}`}
            aria-pressed={view.status === filter.status}
            onClick={() => show({ status: filter.status, page: 0 })}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {error && <p className="admin-message admin-message--error" role="alert">{error.message}</p>}
      {!messages && !error && <p className="collection-message">Caricamento dei messaggi...</p>}
      {messages && messages.items.length === 0 && <p className="admin-empty">Non ci sono messaggi.</p>}

      {messages?.items.map((message) => (
        <article key={message.id} className="admin-panel" aria-label={`Messaggio di ${message.name}`}>
          <h2 style={{ overflowWrap: 'anywhere' }}>{message.name}</h2>
          <p className="admin-panel__intro" style={{ overflowWrap: 'anywhere' }}>
            <a href={`mailto:${message.email}`}>{message.email}</a>
            {' · '}
            {message.user ? `giocatore ${message.user.username}` : 'visitatore'}
            {' · '}
            {formatDate(message.createdAt)}
          </p>
          <p style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{message.message}</p>
          <div className="admin-row-actions">
            <span className={`admin-status${message.status === 'NEW' ? ' admin-status--on' : ''}`}>{statusNames[message.status]}</span>
            {message.status === 'NEW' && <button type="button" className="admin-button admin-button--small" disabled={changing !== null} onClick={() => changeStatus(message, 'READ')}>Segna come letto</button>}
            {message.status !== 'NEW' && <button type="button" className="admin-button admin-button--small" disabled={changing !== null} onClick={() => changeStatus(message, 'NEW')}>Segna da leggere</button>}
            {message.status !== 'ARCHIVED' && <button type="button" className="admin-button admin-button--small" disabled={changing !== null} onClick={() => changeStatus(message, 'ARCHIVED')}>Archivia</button>}
          </div>
        </article>
      ))}

      {messages && messages.totalPages > 1 && (
        <div className="admin-pagination">
          <button type="button" className="admin-button admin-button--small" disabled={view.page === 0} onClick={() => show({ ...view, page: view.page - 1 })}>Precedenti</button>
          <span>Pagina {view.page + 1} di {messages.totalPages} · {messages.totalItems} messaggi</span>
          <button type="button" className="admin-button admin-button--small" disabled={view.page + 1 >= messages.totalPages} onClick={() => show({ ...view, page: view.page + 1 })}>Successivi</button>
        </div>
      )}
    </AdminLayout>
  );
}
