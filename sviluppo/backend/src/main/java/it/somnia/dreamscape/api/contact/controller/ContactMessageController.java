package it.somnia.dreamscape.api.contact.controller;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import it.somnia.dreamscape.api.common.security.CurrentUser;
import it.somnia.dreamscape.api.contact.dto.request.ContactMessageRequest;
import it.somnia.dreamscape.api.contact.dto.response.ContactMessageResponse;
import it.somnia.dreamscape.api.contact.service.ContactMessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

// Il form della pagina Contatti: pubblico, si può usare anche senza accesso
@Tag(name = "Contatti", description = "Il form della pagina Contatti. I messaggi li legge l'admin nel backoffice.")
@RestController
@RequestMapping("/api/v1/contact-messages")
@RequiredArgsConstructor
public class ContactMessageController {

    private final ContactMessageService contactMessageService;

    @Operation(summary = "Manda un messaggio", description = "Anche senza accesso. Se chi scrive è collegato, il "
            + "messaggio si collega al suo account.")
    @ApiResponse(responseCode = "201", description = "Messaggio salvato")
    @ApiResponse(responseCode = "400", description = "VALIDATION_ERROR: nome, email o messaggio sbagliati")
    @SecurityRequirements
    @PostMapping
    public ResponseEntity<ContactMessageResponse> send(@AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ContactMessageRequest request) {
        // Senza accesso non c'è nessun token
        UUID userId = jwt == null ? null : CurrentUser.id(jwt);
        return ResponseEntity.status(HttpStatus.CREATED).body(contactMessageService.send(userId, request));
    }
}
