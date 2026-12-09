import { useEffect, useState } from "react";
import { api, isLoggedIn, logout } from "../../api.js";
import { getCurrentUser, getRole } from "../../session.js";
import AccountAvatar from "../AccountAvatar/AccountAvatar.jsx";
import Button from "../Button/Button.jsx";
import { startMusic } from "../Comuni/music.js";
import { setMuted, unlock } from "../Comuni/soundEngine.js";
import SoundIcon from "../Comuni/SoundIcon.jsx";
import useMuted from "../Comuni/useMuted.js";
import "../../styles/home.css";
import "./Header-Footer.css";

// Navbar usata solo per utenti autenticati (PLAYER e ADMIN):
// il visitatore viene gestito direttamente tramite HTML.

const playerLinks = [
  { label: "Dashboard", href: "/dashboard", paths: ["/dashboard"] },
  { label: "Collezione", href: "/collezione", paths: ["/collezione"] },
  { label: "Mazzi", href: "/mazzi", paths: ["/mazzi"] },
  {
    label: "Scambi",
    href: "/scambi",
    paths: ["/scambi"],
    badgeKey: "pendingTrades",
  },
  {
    label: "Arena",
    href: "/arena",
    paths: ["/arena", "/sfide", "/partite"],
    badgeKey: "pendingChallenges",
  },
  { label: "Negozio", href: "/negozio", paths: ["/negozio"] },
];

const adminLinks = [
  { label: "Dashboard", href: "/admin", paths: ["/admin"], exact: true },
  { label: "Carte", href: "/admin/carte", paths: ["/admin/carte"] },
  { label: "Pacchetti", href: "/admin/pacchetti", paths: ["/admin/pacchetti"] },
  {
    label: "Configurazione",
    href: "/admin/configurazione",
    paths: ["/admin/configurazione"],
  },
  { label: "Messaggi", href: "/admin/messaggi", paths: ["/admin/messaggi"] },
];

const linksByRole = {
  PLAYER: playerLinks,
  ADMIN: adminLinks,
};

/**
 * Restituisce il percorso della pagina, senza la barra finale.
 * @returns {string} il percorso
 */
const currentPath = () => window.location.pathname.replace(/\/$/, "") || "/";
/**
 * Dice se una voce del menu corrisponde alla pagina aperta.
 * @param {string[]} paths - i percorsi della voce
 * @param {boolean} [exact=false] - true se il percorso deve essere identico
 * @returns {boolean} true se è quella aperta
 */
const isActive = (paths, exact = false) =>
  paths.some((path) =>
    exact ? currentPath() === path : currentPath().startsWith(path),
  );

/**
 * Intestazione del sito, con il menu adatto al ruolo di chi guarda.
 * @param {object} props - le proprietà del componente
 * @param {boolean} [props.compact=false] - true per la versione ridotta
 * @returns {JSX.Element}
 */
export default function SiteHeader({ compact = false }) {
  const role = getRole();
  const sessionUser = getCurrentUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const [summary, setSummary] = useState(null);
  const muted = useMuted();

  // Musica del giocatore: quella della battaglia nella partita, quella del menu altrove
  useEffect(() => {
    if (role !== "PLAYER") return;
    startMusic(currentPath().startsWith("/partite") ? "battaglia" : "menu");
  }, [role]);

  useEffect(() => {
    let active = true;

    if (!isLoggedIn() || role !== "PLAYER") {
      return;
    }

    api("/me/summary")
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch(() => {
        if (active) setSummary(null);
      });

    return () => {
      active = false;
    };
  }, [role]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (role !== "PLAYER" && role !== "ADMIN") return null;

  const signOut = async () => {
    try {
      await logout();
    } finally {
      window.location.assign("/login");
    }
  };

  const brandHref = role === "ADMIN" ? "/admin" : "/dashboard";
  const brandLabel =
    role === "ADMIN"
      ? "Dreamscape, torna alla Dashboard admin"
      : "Dreamscape, vai alla dashboard";
  const links = linksByRole[role];
  const profileActive = role === "PLAYER" && isActive(["/profilo", "/storico"]);

  const headerClass = [
    "home-header",
    compact && "home-header--compact",
    role === "ADMIN" && "home-header--admin",
  ]
    .filter(Boolean)
    .join(" ");

  const displayUsername = summary?.username ?? sessionUser?.username ?? "";
  const displayCredits = summary?.credits ?? sessionUser?.credits;

  return (
    <header className={headerClass}>
      <a
        className="home-header__brand"
        href={brandHref}
        aria-label={brandLabel}
        onClick={() => setMenuOpen(false)}
      >
        <span className="home-header__logo" aria-hidden="true" />
      </a>

      <button
        type="button"
        className="site-header__burger"
        aria-expanded={menuOpen}
        aria-controls="site-header-nav"
        aria-label={menuOpen ? "Chiudi menu" : "Apri menu"}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
      </button>

      <nav
        id="site-header-nav"
        className={`home-header__navigation${menuOpen ? " is-open" : ""}`}
        aria-label={
          role === "ADMIN"
            ? "Navigazione del backoffice"
            : "Navigazione principale"
        }
      >
        {links.map(({ label, href, paths, exact, badgeKey }) => {
          const active = paths ? isActive(paths, exact) : false;
          const count = badgeKey ? Number(summary?.[badgeKey] ?? 0) : 0;
          return (
            <a
              key={label}
              href={href}
              className={active ? "is-active" : undefined}
              aria-current={active ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <span>{label}</span>
              {count > 0 && (
                <span
                  className="site-header__badge"
                  aria-label={`${count} in attesa`}
                >
                  {count}
                </span>
              )}
            </a>
          );
        })}
      </nav>

      {role === "PLAYER" && (
        <div className="home-header__icons">
          <button
            type="button"
            className="site-header__sound"
            aria-pressed={!muted}
            aria-label={muted ? "Accendi musica e suoni" : "Spegni musica e suoni"}
            title={muted ? "Accendi musica e suoni" : "Spegni musica e suoni"}
            onClick={() => {
              unlock();
              setMuted(!muted);
            }}
          >
            <SoundIcon muted={muted} />
          </button>
          {displayCredits !== undefined && (
            <span
              className="site-header__credits"
              aria-label={`Crediti: ${displayCredits} DC`}
            >
              {Number(displayCredits).toLocaleString("it-IT")} DC
            </span>
          )}
          <AccountAvatar
            username={displayUsername}
            faction={
              summary?.faction ??
              summary?.starterFaction ??
              sessionUser?.faction ??
              sessionUser?.starterFaction
            }
            href="/profilo"
            label="Il tuo profilo"
            size={compact ? "sm" : "md"}
            className={profileActive ? "is-active" : ""}
            onClick={() => setMenuOpen(false)}
          />
        </div>
      )}

      {role === "ADMIN" && (
        <div className="site-header__session">
          <span className="site-header__badge">Backoffice</span>
          {sessionUser && <span>{sessionUser.username}</span>}
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              setMenuOpen(false);
              signOut();
            }}
          >
            Esci
          </Button>
        </div>
      )}
    </header>
  );
}
