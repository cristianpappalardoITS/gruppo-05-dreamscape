package it.somnia.dreamscape.api.admin.dto.request;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// Premi delle missioni dal backoffice (PUT /admin/missions): sempre tutte le missioni insieme, come le leghe.
// Testi, periodi e obiettivi non si cambiano
public record AdminMissionsRequest(
        @Schema(description = "Tutte le missioni, una volta ciascuna")
        @NotEmpty(message = "Manda tutte le missioni.")
        @Size(max = 20, message = "Al massimo 20 missioni.") List<@NotNull @Valid Mission> missions) {

    /**
     * Il premio di una missione.
     *
     * @param code          il codice della missione, es. DAILY_PLAY
     * @param rewardCredits i Dream Credits di ogni periodo in cui si completa; 0 = nessun premio
     */
    public record Mission(
            @Schema(example = "DAILY_PLAY")
            @NotBlank(message = "Scrivi il codice della missione.") String code,

            @Schema(example = "100")
            @NotNull(message = "Scrivi il premio della missione (0 se non c'è).")
            @Min(value = 0, message = "Il premio non può essere negativo.")
            @Max(value = 100000, message = "Il premio può essere al massimo 100000 DC.") Integer rewardCredits) {
    }
}
