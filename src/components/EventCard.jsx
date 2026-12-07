export function EventCard({ event, isSelected, onSelectEvent }) {
    const isFull = event.available_seats <= 0;
    const reservedSeats = Math.max(0, event.capacity - event.available_seats);
    const fillPercent =
        event.capacity > 0 ? Math.min(100, Math.round((reservedSeats / event.capacity) * 100)) : 0;

    const formattedDate = new Date(event.date).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });

    return (
        <article className={`dsfr-card event-card ${isSelected ? "event-card-selected" : ""}`}>
            <div className="event-card-header">
                <span className="event-ref">RÉF. EVT-{String(event.id).padStart(3, "0")}</span>
                <span className={`dsfr-badge ${isFull ? "badge-error" : "badge-success"}`}>
          {isFull ? "Complet" : "Inscriptions ouvertes"}
        </span>
            </div>

            <h3 className="event-title">{event.title}</h3>
            <p className="event-description">{event.description}</p>

            <ul className="event-specs">
                <li>
                    <span className="spec-label">Date et horaire</span>
                    <span className="spec-value">{formattedDate}</span>
                </li>
                <li>
                    <span className="spec-label">Lieu</span>
                    <span className="spec-value">{event.location}</span>
                </li>
                <li>
                    <span className="spec-label">Places disponibles</span>
                    <span className="spec-value">
            <strong>{event.available_seats}</strong> sur {event.capacity}{" "}
                        {event.capacity > 1 ? "places" : "place"}
          </span>
                </li>
            </ul>

            <div className="occupancy-block">
                <div className="occupancy-meta">
                    <span>Taux d'occupation</span>
                    <span>{fillPercent} %</span>
                </div>
                <div className="occupancy-bar" aria-hidden="true">
                    <div
                        className={`occupancy-fill ${isFull ? "fill-full" : "fill-active"}`}
                        style={{ width: `${fillPercent}%` }}
                    />
                </div>
            </div>

            <div className="event-card-footer">
                <button
                    type="button"
                    className={`dsfr-btn dsfr-btn-full ${isSelected ? "dsfr-btn-primary" : "dsfr-btn-secondary"}`}
                    disabled={isFull}
                    onClick={() => onSelectEvent(event.id)}
                >
                    {isFull
                        ? "Événement complet"
                        : isSelected
                            ? "Événement sélectionné"
                            : "Sélectionner cet événement"}
                </button>
            </div>
        </article>
    );
}