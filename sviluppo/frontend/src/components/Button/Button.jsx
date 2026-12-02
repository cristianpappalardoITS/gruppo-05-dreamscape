import './Button.css';

// Pulsante unico del sito. 
// Da sostituire: home-button, admin-button, social-action e btn-primary.
//   <Button onClick={salva}>Salva</Button>                          pieno (azione principale)
//   <Button variant="outlined">Annulla</Button>                     con solo il bordo
//   <Button variant="danger" size="small">Elimina</Button>          azione che distrugge qualcosa
//   <Button variant="quiet">Rifiuta</Button>                        azione secondaria, senza bordo
//   <Button href="/arena" size="large">Vai all'Arena</Button>       link che sembra un pulsante (<a>)
//   <Button type="submit" loading={sending}>Accedi</Button>         durante la richiesta è disattivato
export default function Button({
  variant = 'filled', // 'filled' | 'outlined' | 'danger' | 'quiet'
  size = 'md', // 'small' | 'md' | 'large'
  href,
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...rest
}) {
  const classes = ['btn', `btn--${variant}`, size !== 'md' && `btn--${size}`, loading && 'is-loading', className]
    .filter(Boolean)
    .join(' ');

  // Con href è un link: un <a> non ha "disabled", quindi si toglie l'indirizzo
  if (href !== undefined) {
    return (
      <a className={classes} href={disabled ? undefined : href} aria-disabled={disabled || undefined} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {children}
    </button>
  );
}
