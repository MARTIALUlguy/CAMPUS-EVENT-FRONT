import { InboxIcon } from "./icons";
import { EventCard } from "./EventCard";

export function ErrorBanner({ title, message, onRetry, retryLabel = "Réessayer" }) {
    return (
        <div className="error-banner" role="alert">
            <div>
                <strong>{title}</strong>
                <p>{message}</p>
            </div>
            {onRetry && (
                <button type="button" className="btn btn-danger-ghost" onClick={onRetry}>
                    {retryLabel}
                </button>
            )}
        </div>
    );
}

export function EmptyState({ icon, message }) {
    return (
        <div className="empty-state">
            {icon}
            <p>{message}</p>
        </div>
    );
}

export function EventList({ events, loading, error, selectedEventId, onSelectEvent, onRetry }) {
    if (loading) {
        return (
            <div className="loading-panel" role="status">
                <span className="spinner" aria-hidden="true" />
                Chargement des événements…
            </div>
        );
    }

    if (error) {
        return <ErrorBanner title="Service indisponible" message={error} onRetry={onRetry} />;
    }

    if (events.length === 0) {
        return (
            <EmptyState
                icon={<InboxIcon size={34} />}
                message="Aucun événement n'est actuellement publié."
            />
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
