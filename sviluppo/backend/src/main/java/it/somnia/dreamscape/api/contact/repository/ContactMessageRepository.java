package it.somnia.dreamscape.api.contact.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import it.somnia.dreamscape.api.contact.model.ContactMessage;
import it.somnia.dreamscape.api.contact.model.ContactMessageStatus;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, UUID> {

    // L'utente si legge insieme ai messaggi: nell'elenco del backoffice si mostra il suo username
    @Override
    @EntityGraph(attributePaths = "user")
    Page<ContactMessage> findAll(Pageable pageable);

    @EntityGraph(attributePaths = "user")
    Page<ContactMessage> findByStatus(ContactMessageStatus status, Pageable pageable);

    // Account cancellato: nome ed email spariscono dai messaggi del suo account e da quelli mandati senza accesso
    // con la sua email (senza badare a maiuscole e minuscole); il testo resta
    @Modifying
    @Query("UPDATE ContactMessage m SET m.name = :name, m.email = :anonymousEmail "
            + "WHERE m.user.id = :userId OR LOWER(m.email) = LOWER(:previousEmail)")
    int anonymize(@Param("userId") UUID userId, @Param("previousEmail") String previousEmail,
            @Param("name") String name, @Param("anonymousEmail") String anonymousEmail);
}
