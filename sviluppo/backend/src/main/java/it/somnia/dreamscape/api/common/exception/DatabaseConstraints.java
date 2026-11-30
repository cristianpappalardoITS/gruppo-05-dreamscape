package it.somnia.dreamscape.api.common.exception;

import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;

/**
 * Riconosce quale vincolo del database ha fermato un salvataggio, dal nome che manda PostgreSQL e non dal testo del
 * messaggio, che può cambiare con la lingua o la versione.
 */
public final class DatabaseConstraints {

    private DatabaseConstraints() {
    }

    /**
     * Dice se il salvataggio è stato fermato da un vincolo preciso.
     *
     * @param exception  l'errore del salvataggio
     * @param constraint il nome del vincolo, es. {@code uq_cards_code}
     * @return true se è quel vincolo
     */
    public static boolean isViolated(DataIntegrityViolationException exception, String constraint) {
        for (Throwable cause = exception.getCause(); cause != null; cause = cause.getCause()) {
            if (cause instanceof ConstraintViolationException violation) {
                return constraint.equals(violation.getConstraintName());
            }
        }
        return false;
    }
}
