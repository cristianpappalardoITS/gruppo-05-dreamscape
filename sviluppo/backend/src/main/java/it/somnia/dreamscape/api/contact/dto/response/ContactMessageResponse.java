package it.somnia.dreamscape.api.contact.dto.response;

import java.time.Instant;
import java.util.UUID;

import it.somnia.dreamscape.api.contact.model.ContactMessage;

// Conferma del messaggio ricevuto: non ripete nome, email e testo
public record ContactMessageResponse(UUID id, Instant createdAt) {

    public static ContactMessageResponse from(ContactMessage message) {
        return new ContactMessageResponse(message.getId(), message.getCreatedAt());
    }
}
