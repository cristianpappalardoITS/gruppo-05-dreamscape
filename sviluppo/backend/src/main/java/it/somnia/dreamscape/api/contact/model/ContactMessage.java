package it.somnia.dreamscape.api.contact.model;

import java.time.Instant;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import it.somnia.dreamscape.api.user.model.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

// Un messaggio mandato dal form della pagina Contatti (V8). L'admin lo legge nel backoffice
@Entity
@Table(name = "contact_messages")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ContactMessage {

    @Id
    @UuidGenerator(style = UuidGenerator.Style.VERSION_7)
    private UUID id;

    // null per i visitatori che non hanno fatto l'accesso
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "name", nullable = false, length = 80)
    private String name;

    @Column(name = "email", nullable = false, length = 255)
    private String email;

    @Column(name = "message", nullable = false, columnDefinition = "text")
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private ContactMessageStatus status = ContactMessageStatus.NEW;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    // La prima volta che è stato letto; null finché è da leggere
    @Column(name = "read_at")
    private Instant readAt;

    public ContactMessage(User user, String name, String email, String message) {
        this.user = user;
        this.name = name;
        this.email = email;
        this.message = message;
    }

    public void changeStatus(ContactMessageStatus newStatus, Instant now) {
        this.status = newStatus;
        if (newStatus == ContactMessageStatus.NEW) {
            this.readAt = null;
        } else if (this.readAt == null) {
            this.readAt = now;
        }
    }
}
