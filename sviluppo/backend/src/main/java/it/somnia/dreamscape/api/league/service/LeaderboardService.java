package it.somnia.dreamscape.api.league.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import it.somnia.dreamscape.api.common.dto.response.PageResponse;
import it.somnia.dreamscape.api.league.dto.response.LeaderboardEntryResponse;
import it.somnia.dreamscape.api.league.model.League;
import it.somnia.dreamscape.api.league.repository.LeagueRepository;
import it.somnia.dreamscape.api.user.model.User;
import it.somnia.dreamscape.api.user.model.UserRole;
import it.somnia.dreamscape.api.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;

/**
 * La classifica dei giocatori: dal punteggio più alto, a parità in ordine di username.
 */
@Service
@RequiredArgsConstructor
public class LeaderboardService {

    private static final Sort BY_RATING = Sort.by(Sort.Order.desc("rating"), Sort.Order.asc("username"));

    private final UserRepository userRepository;
    private final LeagueRepository leagueRepository;

    /**
     * Restituisce una pagina della classifica ({@code GET /leaderboard}): solo giocatori attivi, senza admin e
     * account cancellati.
     *
     * @param page numero della pagina, da 0
     * @param size giocatori per pagina
     * @return i giocatori con posizione, punteggio e lega
     */
    @Transactional(readOnly = true)
    public PageResponse<LeaderboardEntryResponse> getLeaderboard(int page, int size) {
        Page<User> users = userRepository.findByEnabledTrueAndRole(UserRole.PLAYER,
                PageRequest.of(page, size, BY_RATING));
        List<League> leagues = leagueRepository.findAllByOrderByMinRatingAsc();
        List<LeaderboardEntryResponse> items = new ArrayList<>();
        long position = users.getPageable().getOffset() + 1;
        for (User user : users.getContent()) {
            items.add(LeaderboardEntryResponse.from(position, user, leagueOf(user.getRating(), leagues)));
            position++;
        }
        return new PageResponse<>(items, users.getNumber(), users.getSize(), users.getTotalElements(),
                users.getTotalPages());
    }

    // La lega più alta che il punteggio raggiunge; le leghe arrivano dalla più bassa, che parte da 0
    private static League leagueOf(int rating, List<League> leagues) {
        League reached = leagues.getFirst();
        for (League league : leagues) {
            if (league.getMinRating() <= rating) {
                reached = league;
            }
        }
        return reached;
    }
}
