import { useId, useState } from 'react'
import './PasswordInput.css'

/**
 * Campo password con il pulsante per mostrarla: un clic accende e spegne. L'errore compare sotto il campo.
 * @param {object} props - le proprietà del componente
 * @param {string} props.label - l'etichetta
 * @param {string} props.name - il nome del campo
 * @param {string} [props.autoComplete] - il suggerimento per il browser
 * @param {string} [props.placeholder] - il testo di esempio
 * @param {number} [props.minLength] - la lunghezza minima
 * @param {number} [props.maxLength] - la lunghezza massima
 * @param {boolean} [props.required=false] - true se è obbligatorio
 * @param {string} [props.error] - l'errore del campo
 * @param {React.Ref<HTMLInputElement>} [props.inputRef] - il riferimento al campo
 * @returns {JSX.Element}
 */
export default function PasswordInput({
  label,
  name,
  autoComplete,
  placeholder,
  minLength,
  maxLength,
  required = false,
  error,
  inputRef,
}) {
  const generatedId = useId()
  const inputId = `password-${generatedId}`
  const errorId = `${inputId}-error`
  const [visible, setVisible] = useState(false)

  return (
    <div className="password-input">
      <label className="password-input__label" htmlFor={inputId}>
        {label}
      </label>
      <div className="password-input__control">
        <input
          ref={inputRef}
          id={inputId}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          minLength={minLength}
          maxLength={maxLength}
          required={required}
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
        <button
          className="password-input__toggle"
          type="button"
          aria-controls={inputId}
          // Il nome resta lo stesso: aria-pressed dice ai lettori di schermo se la password si vede
          aria-label="Mostra la password"
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? 'Nascondi' : 'Mostra'}
        </button>
      </div>
      {error && (
        <small className="password-input__error" id={errorId} role="alert">
          {error}
        </small>
      )}
    </div>
  )
}
