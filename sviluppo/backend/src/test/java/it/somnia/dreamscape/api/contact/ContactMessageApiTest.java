package it.somnia.dreamscape.api.contact;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.springframework.transaction.annotation.Transactional;

import it.somnia.dreamscape.api.TestcontainersConfiguration;
import tools.jackson.databind.ObjectMapper;

// Form Contatti (POST /contact-messages, #162) e messaggi di un account cancellato
@Import(TestcontainersConfiguration.class)
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ContactMessageApiTest {

    private static final String TEST_PASSWORD = "prova-dreamscape";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void send_visitor_savesTheMessageWithoutUser() throws Exception {
        // When
        mockMvc.perform(post("/api/v1/contact-messages").contentType(MediaType.APPLICATION_JSON)
                        .content(body("  Giulia ", "giulia@example.com", "Quando arrivano i nuovi pacchetti?")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andExpect(jsonPath("$.email").doesNotExist());

        // Then
        Map<String, Object> row = jdbcTemplate.queryForMap(
                "SELECT * FROM contact_messages WHERE email = 'giulia@example.com'");
        assertThat(row.get("name")).isEqualTo("Giulia");
        assertThat(row.get("message")).isEqualTo("Quando arrivano i nuovi pacchetti?");
        assertThat(row.get("status")).isEqualTo("NEW");
        assertThat(row.get("user_id")).isNull();
        assertThat(row.get("read_at")).isNull();
    }

    @Test
    void send_loggedInPlayer_linksTheMessageToTheUser() throws Exception {
        // When
        mockMvc.perform(post("/api/v1/contact-messages").header(HttpHeaders.AUTHORIZATION, bearer("anna_test"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Anna", "anna@example.com", "Ho trovato un errore.")))
                .andExpect(status().isCreated());

        // Then
        assertThat(jdbcTemplate.queryForObject("""
                SELECT u.username FROM contact_messages m JOIN users u ON u.id = m.user_id
                WHERE m.email = 'anna@example.com'""", String.class)).isEqualTo("anna_test");
    }

    @Test
    void send_wrongEmail_returnsTheErrorOnTheField() throws Exception {
        mockMvc.perform(post("/api/v1/contact-messages").contentType(MediaType.APPLICATION_JSON)
                        .content(body("Giulia", "sbagliata", "Ciao")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.length()").value(1))
                .andExpect(jsonPath("$.fieldErrors[0].field").value("email"))
                .andExpect(jsonPath("$.fieldErrors[0].message").value("Scrivi un'email valida."));
    }

    @Test
    void send_blankNameAndMessage_returnsBothErrors() throws Exception {
        mockMvc.perform(post("/api/v1/contact-messages").contentType(MediaType.APPLICATION_JSON)
                        .content(body(" ", "giulia@example.com", " ")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.length()").value(2));
        assertThat(jdbcTemplate.queryForObject(
                "SELECT count(*) FROM contact_messages WHERE email = 'giulia@example.com'", Integer.class)).isZero();
    }

    @Test
    void send_tooLongMessage_returnsValidationError() throws Exception {
        mockMvc.perform(post("/api/v1/contact-messages").contentType(MediaType.APPLICATION_JSON)
                        .content(body("Giulia", "giulia@example.com", "a".repeat(2001))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("message"));
    }

    @Test
    void deleteAccount_removesNameAndEmailFromTheMessages() throws Exception {
        // Given: anna_test scrive da collegata con un'altra email e senza accesso con la sua email (maiuscole
        // diverse); Giulia scrive senza accesso
        String anna = bearer("anna_test");
        UUID annaId = jdbcTemplate.queryForObject("SELECT id FROM users WHERE username = 'anna_test'", UUID.class);
        send(anna, "Anna", "anna.altra@example.com", "Ho trovato un errore.");
        send(null, "Anna R.", "Anna_Test@Example.test", "Scrivo senza accesso.");
        send(null, "Giulia", "giulia@example.com", "Quando arrivano i nuovi pacchetti?");

        // When
        mockMvc.perform(delete("/api/v1/me").header(HttpHeaders.AUTHORIZATION, anna)
                        .contentType(MediaType.APPLICATION_JSON).content("{ \"password\": \"" + TEST_PASSWORD + "\" }"))
                .andExpect(status().isNoContent());

        // Then: nei due messaggi di Anna restano solo il testo e l'email anonima del suo account
        String anonymousEmail = jdbcTemplate.queryForObject("SELECT email FROM users WHERE id = ?", String.class,
                annaId);
        assertThat(anonymousEmail).endsWith("@deleted.invalid");
        List<Map<String, Object>> annaRows = jdbcTemplate.queryForList("""
                SELECT name, email, message FROM contact_messages
                WHERE message IN ('Ho trovato un errore.', 'Scrivo senza accesso.') ORDER BY message""");
        assertThat(annaRows).hasSize(2).allSatisfy(row -> {
            assertThat(row.get("name")).isEqualTo("Account cancellato");
            assertThat(row.get("email")).isEqualTo(anonymousEmail);
        });
        assertThat(annaRows).extracting(row -> row.get("message"))
                .containsExactly("Ho trovato un errore.", "Scrivo senza accesso.");
        // Il messaggio di Giulia non cambia
        Map<String, Object> giulia = jdbcTemplate.queryForMap(
                "SELECT name, email FROM contact_messages WHERE message = 'Quando arrivano i nuovi pacchetti?'");
        assertThat(giulia.get("name")).isEqualTo("Giulia");
        assertThat(giulia.get("email")).isEqualTo("giulia@example.com");
    }

    private void send(String bearer, String name, String email, String message) throws Exception {
        MockHttpServletRequestBuilder request = post("/api/v1/contact-messages").contentType(MediaType.APPLICATION_JSON)
                .content(body(name, email, message));
        if (bearer != null) {
            request.header(HttpHeaders.AUTHORIZATION, bearer);
        }
        mockMvc.perform(request).andExpect(status().isCreated());
    }

    private String body(String name, String email, String message) {
        return objectMapper.writeValueAsString(Map.of("name", name, "email", email, "message", message));
    }

    private String bearer(String username) throws Exception {
        String body = "{ \"login\": \"" + username + "\", \"password\": \"" + TEST_PASSWORD + "\" }";
        String response = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + objectMapper.readTree(response).path("accessToken").asString();
    }
}
