import { useRef, useState } from 'react';
import { api, errorsByField } from '../api.js';
import Button from '../components/Button/Button.jsx';
import PageLayout from '../components/Layout/PageLayout.jsx';
import './ContactPage.css';

const emptyForm = { name: '', email: '', message: '' };

/**
 * Pagina Contatti, con il form per scrivere al team.
 * @returns {JSX.Element}
 */
export default function ContactPage() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState('');
  const [succeeded, setSucceeded] = useState(false);
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);

  const handleChange = (event) => {
    const { name, value } = event.currentTarget;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    setFeedback('');
    setSucceeded(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sendingRef.current) return;

    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Inserisci il nome.';
    else if (form.name.length > 80) nextErrors.name = 'Il nome può avere al massimo 80 caratteri.';

    const email = form.email.trim();
    if (!email) nextErrors.email = 'Inserisci l’email.';
    else if (email.length > 255) nextErrors.email = 'L’email può avere al massimo 255 caratteri.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Inserisci un’email valida.';

    if (!form.message.trim()) nextErrors.message = 'Inserisci il messaggio.';
    else if (form.message.length > 2000) nextErrors.message = 'Il messaggio può avere al massimo 2.000 caratteri.';

    setErrors(nextErrors);
    setFeedback('');
    setSucceeded(false);
    if (Object.keys(nextErrors).length > 0) return;

    sendingRef.current = true;
    setSending(true);
    try {
      await api('/contact-messages', {
        method: 'POST',
        expectedStatus: 201,
        body: {
          name: form.name.trim(),
          email,
          message: form.message.trim(),
        },
      });
      setForm(emptyForm);
      setErrors({});
      setFeedback('Grazie, ti risponderemo via email');
      setSucceeded(true);
    } catch (err) {
      const fieldErrors = errorsByField(err);
      setErrors(fieldErrors);
      setFeedback(
        Object.keys(fieldErrors).length > 0
          ? 'Controlla i campi evidenziati.'
          : err.message || 'Non è stato possibile inviare il messaggio. Riprova.',
      );
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  return (
    <PageLayout mainClassName="contact-layout-main">
      <section className="contact-page" aria-labelledby="contact-title">
        <header className="contact-page__header">
          <p className="contact-page__eyebrow">Dreamscape</p>
          <h1 id="contact-title">Contatti</h1>
          <p>Scrivici: il nostro team ti risponderà via email.</p>
        </header>

        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          <div className="contact-form__field">
            <label htmlFor="contact-name">Nome</label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={80}
              required
              value={form.name}
              onChange={handleChange}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'contact-name-error' : undefined}
            />
            {errors.name && <span className="contact-form__error" id="contact-name-error" role="alert">{errors.name}</span>}
          </div>

          <div className="contact-form__field">
            <label htmlFor="contact-email">Email</label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={255}
              required
              value={form.email}
              onChange={handleChange}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'contact-email-error' : undefined}
            />
            {errors.email && <span className="contact-form__error" id="contact-email-error" role="alert">{errors.email}</span>}
          </div>

          <div className="contact-form__field">
            <label htmlFor="contact-message">Messaggio</label>
            <textarea
              id="contact-message"
              name="message"
              rows={7}
              maxLength={2000}
              required
              value={form.message}
              onChange={handleChange}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-count'}
            />
            {errors.message && <span className="contact-form__error" id="contact-message-error" role="alert">{errors.message}</span>}
            <span className="contact-form__count" id="contact-message-count">
              {form.message.length}/2.000
            </span>
          </div>

          {feedback && (
            <p className={`contact-form__feedback${succeeded ? ' contact-form__feedback--success' : ''}`} role={succeeded ? 'status' : 'alert'} aria-live={succeeded ? 'polite' : 'assertive'}>
              {feedback}
            </p>
          )}

          <Button type="submit" loading={sending} disabled={sending} className="contact-form__submit">
            {sending ? 'Invio in corso…' : 'Invia messaggio'}
          </Button>
        </form>
      </section>
    </PageLayout>
  );
}
