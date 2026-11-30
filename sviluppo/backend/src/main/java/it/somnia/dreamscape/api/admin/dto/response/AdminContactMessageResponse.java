package it.somnia.dreamscape.api.admin.dto.response;

import java.time.Instant;
import java.util.UUID;

import it.somnia.dreamscape.api.contact.model.ContactMessage;
import it.somnia.dreamscape.api.contact.model.ContactMessageStatus;
import it.somnia.dreamscape.api.user.dto.response.UserSummaryResponse;

/**
 * Un messaggio del form Contatti nel backoffice ({@code GET /admin/contact-messages}).
 *
 * @param id        id del messaggio
 * @param user      chi l'ha scritto, se aveva fatto l'accesso; null per un visitatore
 * @param name      il nome scritto nel form
 * @param email     l'email a cui rispondere
 * @param message   il testo
 * @param status    NEW, READ o ARCHIVED
 * @param createdAt quando è arrivato
 * @param readAt    quando è stato letto la prima volta; null se è da leggere
 */
public record AdminContactMessageResponse(UUID id, UserSummaryResponse user, String name, String email,
        String message, ContactMessageStatus status, Instant createdAt, Instant readAt) {

    public static AdminContactMessageResponse from(ContactMessage message) {
        UserSummaryResponse user = message.getUser() == null ? null : UserSummaryResponse.from(message.getUser());
        return new AdminContactMessageResponse(message.getId(), user, message.getName(), message.getEmail(),
                message.getMessage(), message.getStatus(), message.getCreatedAt(), message.getReadAt());
    }
}
