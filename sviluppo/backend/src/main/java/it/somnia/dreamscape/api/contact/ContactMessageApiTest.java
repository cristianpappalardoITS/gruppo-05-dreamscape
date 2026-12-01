package it.somnia.dreamscape.api.contact;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import it.somnia.dreamscape.api.TestcontainersConfiguration;
import tools.jackson.databind.ObjectMapper;

// Form Contatti (POST /contact-messages, #162)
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