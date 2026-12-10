package it.somnia.dreamscape.api.contact.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Messaggio del form Contatti (POST /contact-messages)
public record ContactMessageRequest(
        @Schema(example = "Giulia")
        @NotBlank(message = "Scrivi il tuo nome.")
        @Size(max = 80, message = "Il nome può avere al massimo 80 caratteri.")
        String name,

        @Schema(example = "giulia@example.com")
        @NotBlank(message = "Scrivi la tua email.")
        @Email(message = "Scrivi un'email valida.")
        @Size(max = 255, message = "L'email può avere al massimo 255 caratteri.")
        String email,

        @Schema(example = "Quando arrivano i prossimi pacchetti?")
        @NotBlank(message = "Scrivi il messaggio.")
        @Size(max = 2000, message = "Il messaggio può avere al massimo 2000 caratteri.")
        String message) {
}
