package it.somnia.dreamscape.api.league.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import it.somnia.dreamscape.api.common.dto.response.PageResponse;
import it.somnia.dreamscape.api.league.dto.response.LeaderboardEntryResponse;
import it.somnia.dreamscape.api.league.service.LeaderboardService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;

// La classifica dei giocatori (pagina Classifica)
@Tag(name = "Leghe")
@RestController
@RequestMapping("/api/v1/leaderboard")
@RequiredArgsConstructor
public class LeaderboardController {

    private final LeaderboardService leaderboardService;

    @Operation(summary = "La classifica", description = "I giocatori dal punteggio più alto, a parità in ordine di "
            + "username. Solo username, punteggio e lega.")
    @ApiResponse(responseCode = "200", description = "Una pagina della classifica")
    @ApiResponse(responseCode = "400", description = "VALIDATION_ERROR: page o size fuori dai limiti")
    @GetMapping
    public PageResponse<LeaderboardEntryResponse> getLeaderboard(
            @Parameter(description = "Numero della pagina, da 0") @RequestParam(defaultValue = "0") @Min(0) int page,
            @Parameter(description = "Giocatori per pagina, da 1 a 100")
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return leaderboardService.getLeaderboard(page, size);
    }
}
