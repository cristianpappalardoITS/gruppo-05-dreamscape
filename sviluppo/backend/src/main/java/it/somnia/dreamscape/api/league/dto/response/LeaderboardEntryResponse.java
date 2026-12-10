package it.somnia.dreamscape.api.league.dto.response;

import it.somnia.dreamscape.api.league.model.League;
import it.somnia.dreamscape.api.user.dto.response.UserSummaryResponse;
import it.somnia.dreamscape.api.user.model.User;

/**
 * Una riga della classifica ({@code GET /leaderboard}).
 *
 * @param position posizione, da 1
 * @param user     il giocatore: solo id e username
 * @param rating   punteggio del rank
 * @param league   la lega del punteggio
 */
public record LeaderboardEntryResponse(long position, UserSummaryResponse user, int rating,
        LeaderboardLeagueResponse league) {

    public record LeaderboardLeagueResponse(String code, String name) {
    }

    public static LeaderboardEntryResponse from(long position, User user, League league) {
        return new LeaderboardEntryResponse(position, UserSummaryResponse.from(user), user.getRating(),
                new LeaderboardLeagueResponse(league.getCode(), league.getName()));
    }
}
