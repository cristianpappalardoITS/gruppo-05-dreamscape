import { useEffect, useState } from "react";
import { api } from "../../api.js";
import "./AccountAvatar.css";

const VALID_FACTIONS = new Set(["dreams", "nightmares", "memories", "neutral"]);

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
