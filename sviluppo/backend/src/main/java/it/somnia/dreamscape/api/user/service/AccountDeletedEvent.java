package it.somnia.dreamscape.api.user.service;

import java.util.UUID;

/**
 * Pubblicato quando un account viene cancellato (reso anonimo). Amici, scambi e sfide lo
 * ascoltano con {@code @EventListener} per togliere le amicizie e annullare quello che è in attesa;
 * Contatti per togliere nome ed email dai messaggi.
 *
 * @param userId         l'account cancellato
 * @param previousEmail  l'email che aveva prima della cancellazione
 * @param anonymousEmail l'email anonima che ha adesso, senza dati personali
 */
public record AccountDeletedEvent(UUID userId, String previousEmail, String anonymousEmail) {
}
