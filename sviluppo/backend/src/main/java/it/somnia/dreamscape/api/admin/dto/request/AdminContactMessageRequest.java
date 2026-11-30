package it.somnia.dreamscape.api.admin.dto.request;

import it.somnia.dreamscape.api.contact.model.ContactMessageStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

// Nuovo stato di un messaggio (PUT /admin/contact-messages/{messageId})
public record AdminContactMessageRequest(
        @Schema(example = "READ")
        @NotNull(message = "Scegli lo stato del messaggio.") ContactMessageStatus status) {
}
