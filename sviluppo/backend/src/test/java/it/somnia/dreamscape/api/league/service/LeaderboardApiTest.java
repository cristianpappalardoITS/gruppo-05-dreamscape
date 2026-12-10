package it.somnia.dreamscape.api.league.service;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.springframework.transaction.annotation.Transactional;

import it.somnia.dreamscape.api.TestcontainersConfiguration;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import tools.jackson.databind.ObjectMapper;

// Classifica dei giocatori (GET /leaderboard, #180)
@Import(TestcontainersConfiguration.class)
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class LeaderboardApiTest {

    private static final String TEST_PASSWORD = "prova-dreamscape";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    // Il test è una sola transazione: dopo un UPDATE diretto Hibernate ricorderebbe i dati di prima
    @PersistenceContext
    private EntityManager entityManager;

    private String bearer;

    // Punteggi molto alti: i tre utenti di prova stanno sempre in cima
    @BeforeEach
    void logInAndSetRatings() throws Exception {
        String body = "{ \"login\": \"anna_test\", \"password\": \"" + TEST_PASSWORD + "\" }";
        String response = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        bearer = "Bearer " + objectMapper.readTree(response).path("accessToken").asString();
        setRating("bruno_test", 9000);
        setRating("anna_test", 8000);
        setRating("carla_test", 8000);
    }

    @Test
    void getLeaderboard_threePlayers_ordersByRatingThenUsername() throws Exception {
        mockMvc.perform(get("/api/v1/leaderboard").header(HttpHeaders.AUTHORIZATION, bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page").value(0))
                .andExpect(jsonPath("$.size").value(20))
                .andExpect(jsonPath("$.items[0].position").value(1))
                .andExpect(jsonPath("$.items[0].user.username").value("bruno_test"))
                .andExpect(jsonPath("$.items[0].rating").value(9000))
                .andExpect(jsonPath("$.items[0].league.code").value("DREAMWEAVER"))
                .andExpect(jsonPath("$.items[0].league.name").value("Dreamweaver"))
                .andExpect(jsonPath("$.items[0].user.email").doesNotExist())
                .andExpect(jsonPath("$.items[1].user.username").value("anna_test"))
                .andExpect(jsonPath("$.items[2].position").value(3))
                .andExpect(jsonPath("$.items[2].user.username").value("carla_test"));
    }

    @Test
    void getLeaderboard_secondPage_continuesThePositions() throws Exception {
        mockMvc.perform(get("/api/v1/leaderboard").param("page", "1").param("size", "2")
                        .header(HttpHeaders.AUTHORIZATION, bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].position").value(3))
                .andExpect(jsonPath("$.items[0].user.username").value("carla_test"));
    }

    @Test
    void getLeaderboard_ratingOnTheThreshold_isInThatLeague() throws Exception {
        // Given: le soglie si leggono dal database, non sono scritte nel codice
        jdbcTemplate.update("UPDATE leagues SET min_rating = 8000 WHERE code = 'LUCID'");
        jdbcTemplate.update("UPDATE leagues SET min_rating = 8001 WHERE code = 'DREAMWEAVER'");
        entityManager.clear();

        // When / Then
        mockMvc.perform(get("/api/v1/leaderboard").header(HttpHeaders.AUTHORIZATION, bearer))
                .andExpect(jsonPath("$.items[0].league.code").value("DREAMWEAVER"))
                .andExpect(jsonPath("$.items[1].league.code").value("LUCID"));
    }

    @Test
    void getLeaderboard_adminAndDeletedAccount_areNotThere() throws Exception {
        // Given
        jdbcTemplate.update("UPDATE users SET role = 'ADMIN' WHERE username = 'bruno_test'");
        jdbcTemplate.update("UPDATE users SET is_enabled = FALSE WHERE username = 'carla_test'");
        entityManager.clear();

        // When / Then
        mockMvc.perform(get("/api/v1/leaderboard").header(HttpHeaders.AUTHORIZATION, bearer))
                .andExpect(jsonPath("$.items[0].user.username").value("anna_test"))
                .andExpect(jsonPath("$.items[*].user.username", not(hasItem("bruno_test"))))
                .andExpect(jsonPath("$.items[*].user.username", not(hasItem("carla_test"))));
    }

    @Test
    void getLeaderboard_tooManyPerPage_returnsValidationError() throws Exception {
        mockMvc.perform(get("/api/v1/leaderboard").param("size", "101").header(HttpHeaders.AUTHORIZATION, bearer))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void getLeaderboard_withoutLogin_returnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/v1/leaderboard")).andExpect(status().isUnauthorized());
    }

    private void setRating(String username, int rating) {
        jdbcTemplate.update("UPDATE users SET rating = ? WHERE username = ?", rating, username);
        entityManager.clear();
    }
}
