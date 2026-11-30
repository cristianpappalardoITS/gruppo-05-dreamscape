package it.somnia.dreamscape.api.admin;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import it.somnia.dreamscape.api.TestcontainersConfiguration;

// Premi delle missioni: GET e PUT /admin/missions, con le due missioni di V9
@Import(TestcontainersConfiguration.class)
@SpringBootTest(properties = {
        "dreamscape.admin.username=admin_test",
        "dreamscape.admin.email=admin_test@example.test",
        "dreamscape.admin.password=password-admin-dei-test" })
@AutoConfigureMockMvc
@Transactional
class AdminMissionApiTest extends AdminApiTestSupport {

    private String admin;

    @BeforeEach
    void logIn() throws Exception {
        admin = bearer(ADMIN_USERNAME, ADMIN_PASSWORD);
    }

    @Test
    void listMissions_admin_returnsDailyThenWeekly() throws Exception {
        mockMvc.perform(get("/api/v1/admin/missions").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].code").value("DAILY_PLAY"))
                .andExpect(jsonPath("$[0].period").value("DAILY"))
                .andExpect(jsonPath("$[0].goalCount").value(1))
                .andExpect(jsonPath("$[0].matchType").isEmpty())
                .andExpect(jsonPath("$[0].rewardCredits").value(100))
                .andExpect(jsonPath("$[0].isActive").value(true))
                .andExpect(jsonPath("$[1].code").value("WEEKLY_WIN"))
                .andExpect(jsonPath("$[1].matchType").value("RANKED"))
                .andExpect(jsonPath("$[1].rewardCredits").value(250));
    }

    @Test
    void listMissions_player_returnsForbidden() throws Exception {
        mockMvc.perform(get("/api/v1/admin/missions")
                        .header(HttpHeaders.AUTHORIZATION, bearer(PLAYER_USERNAME, PLAYER_PASSWORD)))
                .andExpect(status().isForbidden());
    }

    @Test
    void updateRewards_bothMissions_savesThemAndTheDashboardShowsThem() throws Exception {
        // When: in qualunque ordine
        updateMissions("""
                { "missions": [ { "code": "WEEKLY_WIN", "rewardCredits": 0 },
                                { "code": "DAILY_PLAY", "rewardCredits": 120 } ] }""")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].rewardCredits").value(120))
                .andExpect(jsonPath("$[1].rewardCredits").value(0));

        // Then
        mockMvc.perform(get("/api/v1/me/summary")
                        .header(HttpHeaders.AUTHORIZATION, bearer(PLAYER_USERNAME, PLAYER_PASSWORD)))
                .andExpect(jsonPath("$.missions[0].rewardCredits").value(120))
                .andExpect(jsonPath("$.missions[1].rewardCredits").value(0));
    }

    @Test
    void updateRewards_missingMission_returnsValidationError() throws Exception {
        updateMissions("{ \"missions\": [ { \"code\": \"DAILY_PLAY\", \"rewardCredits\": 120 } ] }")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors[0].field").value("missions"))
                .andExpect(jsonPath("$.message").value("Manda tutte le 2 missioni."));
    }

    @Test
    void updateRewards_repeatedMission_returnsTheErrorOnTheRow() throws Exception {
        updateMissions("""
                { "missions": [ { "code": "DAILY_PLAY", "rewardCredits": 120 },
                                { "code": "DAILY_PLAY", "rewardCredits": 130 } ] }""")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("missions[1].code"));
    }

    @Test
    void updateRewards_unknownMission_returnsTheErrorOnTheRow() throws Exception {
        updateMissions("""
                { "missions": [ { "code": "DAILY_PLAY", "rewardCredits": 120 },
                                { "code": "MONTHLY", "rewardCredits": 1 } ] }""")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("missions[1].code"))
                .andExpect(jsonPath("$.message").value("La missione MONTHLY non esiste."));
    }

    @Test
    void updateRewards_negativeReward_returnsTheErrorOnTheField() throws Exception {
        updateMissions("""
                { "missions": [ { "code": "DAILY_PLAY", "rewardCredits": -1 },
                                { "code": "WEEKLY_WIN", "rewardCredits": 250 } ] }""")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("missions[0].rewardCredits"));
    }

    private ResultActions updateMissions(String body) throws Exception {
        return mockMvc.perform(put("/api/v1/admin/missions").header(HttpHeaders.AUTHORIZATION, admin)
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }
}
