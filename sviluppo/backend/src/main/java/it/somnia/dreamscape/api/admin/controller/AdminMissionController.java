package it.somnia.dreamscape.api.admin.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import it.somnia.dreamscape.api.admin.dto.request.AdminMissionsRequest;
import it.somnia.dreamscape.api.admin.dto.response.AdminMissionResponse;
import it.somnia.dreamscape.api.admin.service.AdminMissionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

// Backoffice: premi delle missioni (solo ADMIN, SecurityConfig)
@Tag(name = "Backoffice: missioni", description = "Solo role ADMIN. I premi delle missioni. Testi, periodi e "
        + "obiettivi non cambiano.")
@RestController
@RequestMapping("/api/v1/admin/missions")
@RequiredArgsConstructor
public class AdminMissionController {

    private final AdminMissionService adminMissionService;

    @Operation(summary = "Le missioni", description = "Prima le giornaliere, poi le settimanali, anche spente.")
    @ApiResponse(responseCode = "200", description = "Le missioni")
    @GetMapping
    public List<AdminMissionResponse> listMissions() {
        return adminMissionService.listMissions();
    }

    @Operation(summary = "Modifica dei premi", description = "Sempre tutte le missioni insieme. Il premio nuovo vale "
            + "per le missioni completate da adesso.")
    @ApiResponse(responseCode = "200", description = "Le missioni aggiornate")
    @ApiResponse(responseCode = "400", description = "VALIDATION_ERROR: una missione che manca, ripetuta o che non "
            + "esiste, un premio negativo o troppo alto")
    @PutMapping
    public List<AdminMissionResponse> updateRewards(@Valid @RequestBody AdminMissionsRequest request) {
        return adminMissionService.updateRewards(request);
    }
}
