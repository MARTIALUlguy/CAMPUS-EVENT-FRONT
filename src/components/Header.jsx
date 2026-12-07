import { RefreshIcon } from "./icons";

const NAV_LINKS = [
    { href: "#accueil", label: "Accueil" },
    { href: "#evenements", label: "Événements" },
    { href: "#inscriptions", label: "S'inscrire" },
    { href: "#registre", label: "Registre" },
];

export function Header({ apiOnline, loading, onRefresh }) {
    return (
        <header className="site-header">
            <div className="container header-inner">
                <a href="#accueil" className="brand" aria-label="CAMPUS EVENT — retour à l'accueil">
                    <span className="brand-mark" aria-hidden="true">
                        CE
                    </span>
                    <span className="brand-text">
                        <span className="brand-name">
                            CAMPUS<span>EVENT</span>
                        </span>
                        <span className="brand-tagline">La vie de votre campus</span>
                    </span>
                </a>

                <nav className="main-nav" aria-label="Navigation principale">
                    {NAV_LINKS.map((link) => (
                        <a key={link.href} href={link.href} className="nav-link">
                            {link.label}
                        </a>
                    ))}
                </nav>

                <div className="header-actions">
                    <span
                        className={`api-status ${apiOnline ? "status-online" : "status-offline"}`}
                        role="status"
                        aria-label={
                            apiOnline
                                ? "API en ligne"
                                : "API injoignable"
                        }
                    >
                        <span className="status-dot" aria-hidden="true" />
                        <span className="status-label">
                            {apiOnline ? "En ligne" : "Hors ligne"}
                        </span>
                    </span>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={onRefresh}
                        disabled={loading}
                        aria-label="Actualiser les données depuis l'API"
                    >
                        <RefreshIcon size={16} />
                        Actualiser
                    </button>
                </div>
            </div>
        </header>
    );
}
