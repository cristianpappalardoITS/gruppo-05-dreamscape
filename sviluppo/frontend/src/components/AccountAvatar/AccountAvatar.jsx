import { useEffect, useState } from "react";
import { api } from "../../api.js";
import "./AccountAvatar.css";

const VALID_FACTIONS = new Set(["dreams", "nightmares", "memories", "neutral"]);

/**
 * Immagine dell'account con il simbolo della fazione. Senza faction usa quella dell'utente
 * collegato; con href diventa un link.
 * @param {object} props - le proprietà del componente
 * @param {string} [props.name=''] - il nome da usare se manca username
 * @param {string} [props.username] - lo username
 * @param {string} [props.faction] - la fazione
 * @param {'sm'|'md'|'lg'} [props.size='md'] - la grandezza
 * @param {string} [props.href] - l'indirizzo del link
 * @param {string} [props.label] - il testo per i lettori di schermo
 * @param {string} [props.className=''] - altre classi CSS
 * @returns {JSX.Element}
 */
export default function AccountAvatar({
  name = "",
  username,
  faction,
  size = "md", // 'sm' (30px) | 'md' (44px) | 'lg' (124px)
  href,
  label,
  className = "",
  ...rest
}) {
  const displayName = username ?? name ?? "";
  const [ownFaction, setOwnFaction] = useState(null);

  useEffect(() => {
    let active = true;
    if (!faction) {
      api("/me/welcome")
        .then((data) => {
          if (active) {
            setOwnFaction(data?.starterFaction ?? "neutral");
          }
        })
        .catch(() => {
          if (active) {
            setOwnFaction("neutral");
          }
        });
    }
    return () => {
      active = false;
    };
  }, [faction]);

  const rawFaction = (faction ?? ownFaction ?? "neutral")
    .toString()
    .toLowerCase();
  const factionKey = VALID_FACTIONS.has(rawFaction) ? rawFaction : "neutral";
  const initial = displayName.trim().charAt(0).toUpperCase() || "?";

  const classes = [
    "avatar",
    `avatar--${size}`,
    `avatar--${factionKey}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const accessibleName =
    label ?? (displayName ? `Account di ${displayName}` : "Account");

  if (href !== undefined) {
    return (
      <a className={classes} href={href} aria-label={accessibleName} {...rest}>
        <span aria-hidden="true">{initial}</span>
      </a>
    );
  }

  return (
    <span className={classes} role="img" aria-label={accessibleName} {...rest}>
      <span aria-hidden="true">{initial}</span>
    </span>
  );
}
