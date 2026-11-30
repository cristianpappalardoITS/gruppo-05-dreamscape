package it.somnia.dreamscape.api.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import it.somnia.dreamscape.api.TestcontainersConfiguration;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

// Messaggi del form Contatti nel backoffice: GET e PUT /admin/contact-messages
@Import(TestcontainersConfiguration.class)
@SpringBootTest(properties = {
        "dreamscape.admin.username=admin_test",
        "dreamscape.admin.email=admin_test@example.test",
        "dreamscape.admin.password=password-admin-dei-test" })
@AutoConfigureMockMvc
@Transactional
class AdminContactMessageApiTest extends AdminApiTestSupport {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    // Il test è una sola transazione: le modifiche di Hibernate si scrivono prima di leggerle con JDBC
    @PersistenceContext
    private EntityManager entityManager;

    private String admin;
    private UUID oldMessage;
    private UUID newMessage;

    @BeforeEach
    void logInWithMessages() throws Exception {
        admin = bearer(ADMIN_USERNAME, ADMIN_PASSWORD);
        jdbcTemplate.update("DELETE FROM contact_messages");
        oldMessage = jdbcTemplate.queryForObject("""
                INSERT INTO contact_messages (name, email, message, created_at)
                VALUES ('Giulia', 'giulia@example.com', 'Primo messaggio', now() - interval '1 day')
                RETURNING id""", UUID.class);
        newMessage = jdbcTemplate.queryForObject("""
                INSERT INTO contact_messages (user_id, name, email, message)
                SELECT id, 'Anna', 'anna@example.com', 'Secondo messaggio' FROM users WHERE username = 'anna_test'
                RETURNING id""", UUID.class);
    }

    @Test
    void listMessages_admin_returnsTheNewestFirst() throws Exception {
        list("")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(2))
                .andExpect(jsonPath("$.items[0].id").value(newMessage.toString()))
                .andExpect(jsonPath("$.items[0].user.username").value("anna_test"))
                .andExpect(jsonPath("$.items[0].status").value("NEW"))
                .andExpect(jsonPath("$.items[0].readAt").isEmpty())
                .andExpect(jsonPath("$.items[1].user").isEmpty())
                .andExpect(jsonPath("$.items[1].email").value("giulia@example.com"))
                .andExpect(jsonPath("$.items[1].message").value("Primo messaggio"));
    }

    @Test
    void listMessages_byStatusAndPage_returnsOnlyThose() throws Exception {
        change(oldMessage, "ARCHIVED").andExpect(status().isOk());
        entityManager.flush();

        list("?status=ARCHIVED")
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].id").value(oldMessage.toString()));
        list("?page=1&size=1")
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.items[0].id").value(oldMessage.toString()));
    }

    @Test
    void listMessages_unknownStatus_returnsMalformedRequest() throws Exception {
        list("?status=DELETED").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("MALFORMED_REQUEST"));
    }

    @Test
    void messages_player_areForbidden() throws Exception {
        String player = bearer(PLAYER_USERNAME, PLAYER_PASSWORD);
        mockMvc.perform(get("/api/v1/admin/contact-messages").header(HttpHeaders.AUTHORIZATION, player))
                .andExpect(status().isForbidden());
        mockMvc.perform(put("/api/v1/admin/contact-messages/{id}", newMessage)
                        .header(HttpHeaders.AUTHORIZATION, player)
                        .contentType(MediaType.APPLICATION_JSON).content("{ \"status\": \"READ\" }"))
                .andExpect(status().isForbidden());
    }

    @Test
    void changeStatus_readThenArchivedThenNew_keepsTheFirstReadDate() throws Exception {
        // When: letto
        change(newMessage, "READ")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("READ"))
                .andExpect(jsonPath("$.readAt").isNotEmpty());
        entityManager.flush();
        Object readAt = readAt();

        // Then: archiviato, la data della prima lettura resta
        change(newMessage, "ARCHIVED").andExpect(jsonPath("$.status").value("ARCHIVED"));
        entityManager.flush();
        assertThat(readAt()).isEqualTo(readAt).isNotNull();

        // Then: di nuovo da leggere, senza data
        change(newMessage, "NEW").andExpect(jsonPath("$.readAt").isEmpty());
        entityManager.flush();
        assertThat(readAt()).isNull();
    }

    @Test
    void changeStatus_wrongRequests_returnTheRightErrors() throws Exception {
        change(UUID.randomUUID(), "READ").andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CONTACT_MESSAGE_NOT_FOUND"));
        change(newMessage, "DELETED").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("MALFORMED_REQUEST"));
        mockMvc.perform(put("/api/v1/admin/contact-messages/{id}", newMessage)
                        .header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("status"));
    }

    private ResultActions list(String query) throws Exception {
        return mockMvc.perform(get("/api/v1/admin/contact-messages" + query)
                .header(HttpHeaders.AUTHORIZATION, admin));
    }

    private ResultActions change(UUID messageId, String status) throws Exception {
        return mockMvc.perform(put("/api/v1/admin/contact-messages/{id}", messageId)
                .header(HttpHeaders.AUTHORIZATION, admin)
                .contentType(MediaType.APPLICATION_JSON).content("{ \"status\": \"" + status + "\" }"));
    }

    private Object readAt() {
        return jdbcTemplate.queryForObject("SELECT read_at FROM contact_messages WHERE id = ?",
                java.sql.Timestamp.class, newMessage);
    }
}
