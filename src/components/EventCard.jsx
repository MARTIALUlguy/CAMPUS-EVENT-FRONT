import { formatDayMonth, formatTime } from "../utils/format";

export function EventCard({ event, isSelected, onSelectEvent }) {
    const isFull = event.available_seats <= 0;
    const reservedSeats = Math.max(0, event.capacity - event.available_seats);
    const fillPercent =
        event.capacity > 0
            ? Math.min(100, Math.round((reservedSeats / event.capacity) * 100))
            : 0;
    const { day, month } = formatDayMonth(event.date);

    return (
        <article
            className={`event-card ${isSelected ? "event-card-selected" : ""}`}
            aria-label={`${event.title}${isSelected ? " (sélectionné)" : ""}`}
        >
            <div className="event-card-top">
                <div className="date-badge" aria-hidden="true">
                    <span className="date-badge-day">{day}</span>
                    <span className="date-badge-month">{month}</span>
                </div>
                {isFull && <span className="badge badge-full">Complet</span>}
            </div>

            <h3 className="event-title">{event.title}</h3>
            <p className="event-desc">{event.description}</p>

            <ul className="event-meta">
                <li>
                    <span className="meta-label">Horaire</span>
                    <span className="meta-value">{formatTime(event.date)}</span>
                </li>
                <li>
                    <span className="meta-label">Lieu</span>
                    <span className="meta-value">{event.location}</span>
                </li>
                <li>
                    <span className="meta-label">Places</span>
                    <span className="meta-value">
                        {event.available_seats} / {event.capacity} disponible(s)
                    </span>
                </li>
            </ul>

            <div className="capacity-meter">
                <div className="capacity-meter-meta">
                    <span>Remplissage</span>
                    <span>{fillPercent} %</span>
                </div>
                <div
                    className="capacity-bar"
                    role="progressbar"
                    aria-valuenow={fillPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Taux de remplissage de l'événement"
                >
                    <div
                        className={`capacity-fill ${isFull ? "fill-full" : ""}`}
                        style={{ width: `${fillPercent}%` }}
                    />
                </div>
            </div>

            <div className="event-card-foot">
                <button
                    type="button"
                    className={`btn ${isSelected ? "btn-secondary" : "btn-primary"} btn-sm`}
                    disabled={isFull}
                    onClick={() => onSelectEvent(event.id)}
                >
                    {isFull
                        ? "Complet"
                        : isSelected
                            ? "Sélectionné"
                            : "Sélectionner"}
                </button>
            </div>
        </article>
    );
}
