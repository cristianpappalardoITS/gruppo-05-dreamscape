-- V106__set_league_rewards.sql
-- Premi delle leghe (#103, decisione 011), decisi da Marco il 2/12: Sognatore 500 DC (un Dream Pack),
-- Lucido 1000 DC (un REM Pack), Dreamweaver 2000 DC. Arrivano una volta sola, la prima volta che si entra
-- nella lega: in tutto 3500 DC, circa un mese di crediti gratis di un giocatore medio. Soglie invariate.
-- Dormiente è la lega di partenza e resta senza premio. Si cambiano ancora dal backoffice.

UPDATE leagues
SET reward_credits = v.reward_credits
FROM (VALUES
    ('DREAMER',     500),
    ('LUCID',       1000),
    ('DREAMWEAVER', 2000)
) AS v (code, reward_credits)
WHERE leagues.code = v.code;
