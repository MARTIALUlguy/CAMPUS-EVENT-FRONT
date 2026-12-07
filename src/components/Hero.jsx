import { useMemo } from "react";
import { ArrowRightIcon } from "./icons";
import { formatDayMonth } from "../utils/format";

export function Hero({ events, loading, onSelectEvent }) {
    const { upcoming, upcomingCount, availableSeats } = useMemo(() => {
        // oxlint-disable-next-line react/purity
        const now = new Date();
        const list = events
            .filter(
                (event) =>
                    new Date(event.date) >= now && event.available_seats > 0,
            )
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 2);
        return {
            upcoming: list,
            upcomingCount: events.filter((e) => new Date(e.date) >= now).length,
            availableSeats: events.reduce((sum, e) => sum + e.available_seats, 0),
        };
    }, [events]);

    return (
        <section id="accueil" className="anchor-section" aria-label="Présentation de CAMPUS EVENT">
            <div className="hero">
                <div className="hero-layout">
                    <div>
                        <p className="hero-kicker">Vie universitaire</p>
                        <h1 className="hero-title">
                            Ne manquez rien de la <em>vie du campus</em>
                        </h1>
                        <p className="hero-text">
                            CAMPUS EVENT rassemble tous les événements universitaires de votre
                            établissement : forums, ateliers, conférences et soirées. Consultez les
                            disponibilités en temps réel et réservez votre place en quelques clics.
                        </p>
                        <div className="hero-actions">
                            <a href="#evenements" className="btn btn-coral">
                                Explorer le calendrier
                                <ArrowRightIcon size={17} />
                            </a>
                            <a href="#inscriptions" className="btn btn-light">
                                S'inscrire à un événement
                            </a>
                        </div>
                        {!loading && events.length > 0 && (
                            <p className="hero-metrics">
                                <span>
                                    <strong>{upcomingCount}</strong> événement(s) à venir
                                </span>
                                <span>
                                    <strong>{availableSeats}</strong> place(s) disponibles
                                </span>
                            </p>
                        )}
                    </div>

                    <div className="hero-card" aria-label="Événements à venir">
                        <h2 className="hero-card-title">À la une</h2>
                        <p className="hero-card-sub">Prochains événements du campus</p>
                        {!loading && upcoming.length === 0 && (
                            <p className="hero-card-empty">
                                Aucun événement à venir pour le moment. Revenez bientôt !
                            </p>
                        )}
                        {upcoming.map((event) => {
                            const { day, month } = formatDayMonth(event.date);
                            return (
                                <button
                                    key={event.id}
                                    type="button"
                                    className="hero-event"
                                    onClick={() => onSelectEvent(event.id)}
                                >
                                    <span className="hero-event-name">
                                        {day} {month.toLowerCase()} — {event.title}
                                    </span>
                                    <span className="hero-event-meta">
                                        {event.location} · {event.available_seats} place(s)
                                        restante(s)
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
