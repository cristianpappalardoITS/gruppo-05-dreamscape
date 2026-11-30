package it.somnia.dreamscape.api.admin.service;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import it.somnia.dreamscape.api.admin.dto.request.AdminMissionsRequest;
import it.somnia.dreamscape.api.admin.dto.response.AdminMissionResponse;
import it.somnia.dreamscape.api.admin.service.AdminExceptions.InvalidAdminFieldException;
import it.somnia.dreamscape.api.mission.model.Mission;
import it.somnia.dreamscape.api.mission.repository.MissionRepository;
import lombok.RequiredArgsConstructor;

/**
 * I premi delle missioni nel backoffice ({@code /admin/missions}, decisione 015).
 *
 * <p>Il premio nuovo vale per le missioni completate da adesso: quelle già completate tengono il loro.
 */
@Service
@RequiredArgsConstructor
public class AdminMissionService {

    // Come nella Dashboard: prima le giornaliere, poi le settimanali
    private static final Comparator<Mission> ORDER = Comparator.comparing(Mission::getPeriod)
            .thenComparing(Mission::getCode);

    private final MissionRepository missionRepository;

    /**
     * Restituisce tutte le missioni, anche spente.
     *
     * @return prima le giornaliere, poi le settimanali
     */
    @Transactional(readOnly = true)
    public List<AdminMissionResponse> listMissions() {
        return sortedMissions().stream().map(AdminMissionResponse::from).toList();
    }

    /**
     * Cambia i premi di tutte le missioni insieme.
     *
     * @param request tutte le missioni, una volta ciascuna, con il premio
     * @return le missioni aggiornate
     * @throws InvalidAdminFieldException se manca una missione, è ripetuta o non esiste
     */
    @Transactional
    public List<AdminMissionResponse> updateRewards(AdminMissionsRequest request) {
        List<Mission> missions = sortedMissions();
        Map<String, Integer> rewards = rewardsByCode(request, missions);
        if (rewards.size() != missions.size()) {
            throw new InvalidAdminFieldException("missions", "Manda tutte le " + missions.size() + " missioni.");
        }
        missions.forEach(mission -> mission.setRewardCredits(rewards.get(mission.getCode())));
        return missions.stream().map(AdminMissionResponse::from).toList();
    }

    private List<Mission> sortedMissions() {
        return missionRepository.findAll().stream().sorted(ORDER).toList();
    }

    private static Map<String, Integer> rewardsByCode(AdminMissionsRequest request, List<Mission> missions) {
        List<String> codes = missions.stream().map(Mission::getCode).toList();
        Map<String, Integer> rewards = new HashMap<>();
        for (int i = 0; i < request.missions().size(); i++) {
            AdminMissionsRequest.Mission change = request.missions().get(i);
            String field = "missions[" + i + "].code";
            if (!codes.contains(change.code())) {
                throw new InvalidAdminFieldException(field, "La missione " + change.code() + " non esiste.");
            }
            if (rewards.putIfAbsent(change.code(), change.rewardCredits()) != null) {
                throw new InvalidAdminFieldException(field, "La missione " + change.code() + " è ripetuta.");
            }
        }
        return rewards;
    }
}
