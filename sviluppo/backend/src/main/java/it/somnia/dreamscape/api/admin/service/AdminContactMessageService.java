package it.somnia.dreamscape.api.admin.service;

import java.time.Clock;
import java.time.Instant;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import it.somnia.dreamscape.api.admin.dto.response.AdminContactMessageResponse;
import it.somnia.dreamscape.api.admin.service.AdminExceptions.ContactMessageNotFoundException;
import it.somnia.dreamscape.api.common.dto.response.PageResponse;
import it.somnia.dreamscape.api.contact.model.ContactMessage;
import it.somnia.dreamscape.api.contact.model.ContactMessageStatus;
import it.somnia.dreamscape.api.contact.repository.ContactMessageRepository;
import lombok.RequiredArgsConstructor;

/**
 * I messaggi del form Contatti nel backoffice ({@code /admin/contact-messages}): si leggono e si archiviano, non si
 * cancellano.
 */
@Service
@RequiredArgsConstructor
public class AdminContactMessageService {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));

    private final ContactMessageRepository contactMessageRepository;
    private final Clock clock;

    /**
     * Restituisce una pagina di messaggi, dal più recente.
     *
     * @param status solo i messaggi con questo stato; null = tutti
     * @param page   numero della pagina, da 0
     * @param size   messaggi per pagina
     * @return i messaggi
     */
    @Transactional(readOnly = true)
    public PageResponse<AdminContactMessageResponse> listMessages(ContactMessageStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, NEWEST_FIRST);
        Page<ContactMessage> messages = status == null
                ? contactMessageRepository.findAll(pageable)
                : contactMessageRepository.findByStatus(status, pageable);
        return PageResponse.from(messages, AdminContactMessageResponse::from);
    }

    /**
     * Cambia lo stato di un messaggio.
     *
     * @param messageId il messaggio
     * @param status    il nuovo stato
     * @return il messaggio aggiornato
     * @throws ContactMessageNotFoundException se il messaggio non esiste
     */
    @Transactional
    public AdminContactMessageResponse changeStatus(UUID messageId, ContactMessageStatus status) {
        ContactMessage message = contactMessageRepository.findById(messageId)
                .orElseThrow(ContactMessageNotFoundException::new);
        message.changeStatus(status, Instant.now(clock));
        return AdminContactMessageResponse.from(message);
    }
}
