package it.somnia.dreamscape.api.contact.service;

import java.util.UUID;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import it.somnia.dreamscape.api.contact.dto.request.ContactMessageRequest;
import it.somnia.dreamscape.api.contact.dto.response.ContactMessageResponse;
import it.somnia.dreamscape.api.contact.model.ContactMessage;
import it.somnia.dreamscape.api.contact.repository.ContactMessageRepository;
import it.somnia.dreamscape.api.user.model.User;
import it.somnia.dreamscape.api.user.service.AccountDeletedEvent;
import it.somnia.dreamscape.api.user.service.UserService;
import lombok.RequiredArgsConstructor;

/**
 * I messaggi del form Contatti: si salvano e l'admin li legge nel backoffice, senza inviare email.
 * Quando un giocatore cancella l'account, nome ed email spariscono dai suoi messaggi.
 */
@Service
@RequiredArgsConstructor
public class ContactMessageService {

    // Il nome che resta nei messaggi di un account cancellato
    private static final String DELETED_ACCOUNT_NAME = "Account cancellato";

    private final ContactMessageRepository contactMessageRepository;
    private final UserService userService;

    /**
     * Salva un messaggio ({@code POST /contact-messages}).
     *
     * @param userId  l'utente collegato; null per un visitatore
     * @param request nome, email e testo, già controllati
     * @return la conferma con l'id del messaggio
     */
    @Transactional
    public ContactMessageResponse send(UUID userId, ContactMessageRequest request) {
        User user = userId == null ? null : userService.getActiveUser(userId);
        ContactMessage message = contactMessageRepository.saveAndFlush(new ContactMessage(user,
                request.name().strip(), request.email().strip(), request.message().strip()));
        return ContactMessageResponse.from(message);
    }

    /**
     * Toglie nome ed email dai messaggi di un account cancellato, nella stessa transazione della cancellazione:
     * quelli mandati con l'accesso e quelli mandati senza accesso con la sua email. Il testo resta, così
     * l'admin vede ancora cosa era stato chiesto.
     */
    @EventListener
    @Transactional
    public void onAccountDeleted(AccountDeletedEvent event) {
        contactMessageRepository.anonymize(event.userId(), event.previousEmail(), DELETED_ACCOUNT_NAME,
                event.anonymousEmail());
    }
}
