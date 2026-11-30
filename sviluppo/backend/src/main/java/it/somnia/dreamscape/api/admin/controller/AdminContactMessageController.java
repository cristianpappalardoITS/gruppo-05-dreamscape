package it.somnia.dreamscape.api.admin.controller;

import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import it.somnia.dreamscape.api.admin.dto.request.AdminContactMessageRequest;
import it.somnia.dreamscape.api.admin.dto.response.AdminContactMessageResponse;
import it.somnia.dreamscape.api.admin.service.AdminContactMessageService;
import it.somnia.dreamscape.api.common.dto.response.PageResponse;
import it.somnia.dreamscape.api.contact.model.ContactMessageStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;

// Backoffice: messaggi del form Contatti (solo ADMIN, SecurityConfig)
@Tag(name = "Backoffice: messaggi", description = "Solo role ADMIN. I messaggi del form Contatti: si leggono e si "
        + "archiviano, non si cancellano.")
@RestController
@RequestMapping("/api/v1/admin/contact-messages")
@RequiredArgsConstructor
public class AdminContactMessageController {

    private final AdminContactMessageService adminContactMessageService;

    @Operation(summary = "I messaggi", description = "Dal più recente. user è null se chi ha scritto non aveva fatto "
            + "l'accesso.")
    @ApiResponse(responseCode = "200", description = "Una pagina di messaggi")
    @ApiResponse(responseCode = "400", description = "MALFORMED_REQUEST (status diverso da NEW, READ e ARCHIVED) o "
            + "VALIDATION_ERROR (page o size fuori dai limiti)")
    @GetMapping
    public PageResponse<AdminContactMessageResponse> listMessages(
            @Parameter(description = "Facoltativo: NEW, READ o ARCHIVED")
            @RequestParam(required = false) ContactMessageStatus status,
            @Parameter(description = "Numero della pagina, da 0") @RequestParam(defaultValue = "0") @Min(0) int page,
            @Parameter(description = "Messaggi per pagina, da 1 a 100")
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return adminContactMessageService.listMessages(status, page, size);
    }

    @Operation(summary = "Cambia lo stato di un messaggio", description = "NEW (da leggere), READ (letto) o ARCHIVED "
            + "(archiviato).")
    @ApiResponse(responseCode = "200", description = "Il messaggio aggiornato")
    @ApiResponse(responseCode = "400", description = "VALIDATION_ERROR (manca lo stato) o MALFORMED_REQUEST (stato "
            + "che non esiste)")
    @ApiResponse(responseCode = "404", description = "CONTACT_MESSAGE_NOT_FOUND")
    @PutMapping("/{messageId}")
    public AdminContactMessageResponse changeStatus(@PathVariable UUID messageId,
            @Valid @RequestBody AdminContactMessageRequest request) {
        return adminContactMessageService.changeStatus(messageId, request.status());
    }
}
