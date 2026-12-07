import { EventCard } from "./EventCard";

export function EventList({ events, loading, error, selectedEventId, onSelectEvent, onRetry }) {
    if (loading) {
        return (
            <div className="dsfr-box empty-box">
                <p>Chargement du catalogue des événements...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dsfr-callout callout-error" role="alert">
                <div>
                    <strong>Service indisponible</strong>
                    <p>{error}</p>
                </div>
                <button type="button" className="dsfr-btn dsfr-btn-secondary" onClick={onRetry}>
                    Actualiser la connexion
                </button>
            </div>
        );
    }

    if (events.length === 0) {
        return (
            <div className="dsfr-box empty-box">
                <p>Aucun événement n'est actuellement publié.</p>
            </div>
        );
    }

    return (
        <div className="event-grid">
            {events.map((event) => (
                <EventCard
                    key={event.id}
                    event={event}
                    isSelected={String(event.id) === String(selectedEventId)}
                    onSelectEvent={onSelectEvent}
                />
            ))}
        </div>
    );
}