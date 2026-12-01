import { useId, useState } from 'react'
import './PasswordInput.css'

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
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? 'Nascondi' : 'Mostra'}
        </button>
      </div>
      {error && (
        <small className="password-input__error" id={errorId}>
          {error}
        </small>
      )}
    </div>
  )
}
