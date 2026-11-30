package it.somnia.dreamscape.api.admin.dto.response;

import it.somnia.dreamscape.api.match.model.MatchType;
import it.somnia.dreamscape.api.mission.model.Mission;
import it.somnia.dreamscape.api.mission.model.MissionPeriod;

/**
 * Una missione nel backoffice ({@code GET /admin/missions}).
 *
 * @param code          codice fisso, es. DAILY_PLAY
 * @param name          nome della missione
 * @param description   cosa chiede
 * @param period        DAILY o WEEKLY
 * @param goalCount     quante partite o vittorie servono
 * @param matchType     le partite che contano: RANKED, CASUAL o null per tutte
 * @param rewardCredits Dream Credits del premio; 0 = nessun premio
 * @param isActive      false se è spenta
 */
public record AdminMissionResponse(String code, String name, String description, MissionPeriod period, int goalCount,
        MatchType matchType, int rewardCredits, boolean isActive) {

    public static AdminMissionResponse from(Mission mission) {
        return new AdminMissionResponse(mission.getCode(), mission.getName(), mission.getDescription(),
                mission.getPeriod(), mission.getGoalCount(), mission.getMatchType(), mission.getRewardCredits(),
                mission.isActive());
    }
}
