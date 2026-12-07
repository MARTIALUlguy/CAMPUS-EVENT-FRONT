import { useEffect, useMemo, useRef, useState } from "react";
import {
    CalendarIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
} from "./icons";
import { formatEventDateTime, formatTime, parseEventDate } from "../utils/format";

const WEEKDAYS = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
const MONTHS = [
    "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];
const MAX_CHIPS = 2;

function dateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
        date.getDate(),
    ).padStart(2, "0")}`;
}

function startOfWeek(date) {
    const result = new Date(date);
    const day = (result.getDay() + 6) % 7; // lundi = 0
    result.setDate(result.getDate() - day);
    result.setHours(0, 0, 0, 0);
    return result;
}

function buildMonthCells(viewMonth) {
    const first = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
    const gridStart = startOfWeek(first);
    return Array.from({ length: 42 }, (_, i) => {
        const cell = new Date(gridStart);
        cell.setDate(gridStart.getDate() + i);
        return cell;
    });
}

function CapacityMeter({ event }) {
    const reserved = Math.max(0, event.capacity - event.available_seats);
    const percent =
        event.capacity > 0
            ? Math.min(100, Math.round((reserved / event.capacity) * 100))
            : 0;
    return (
        <div className="capacity-meter">
            <div className="capacity-meter-meta">
                <span>
                    {event.available_seats} sur {event.capacity} place(s) disponible(s)
                </span>
                <span>{percent} %</span>
            </div>
            <div
                className="capacity-bar"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Taux de remplissage de l'événement"
            >
                <div
                    className={`capacity-fill ${event.available_seats <= 0 ? "fill-full" : ""}`}
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );
}

export function EventCalendar({ events, loading, selectedEventId, onSelectEvent }) {
    const today = useMemo(() => {
        // Instantané volontaire : la date du jour au moment du rendu.
        // oxlint-disable-next-line react/purity
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        return now;
    }, []);

    const [viewMonth, setViewMonth] = useState(today);
    const [clickedEventId, setClickedEventId] = useState("");
    const initialized = useRef(false);

    // Au chargement des données : positionne le calendrier sur le mois du
    // prochain événement à venir (sinon le mois courant).
    useEffect(() => {
        if (initialized.current || events.length === 0) return;
        initialized.current = true;
        const now = new Date();
        const upcoming = events
            .filter((e) => new Date(e.date) >= now)
            .sort((a, b) => new Date(a.date) - new Date(b.date));
        const target = upcoming[0] ?? [...events].sort((a, b) => new Date(a.date) - new Date(b.date))[0];
        const targetDate = parseEventDate(target.date);
        if (targetDate) {
            // oxlint-disable-next-line react/set-state-in-effect
            setViewMonth(new Date(targetDate.getFullYear(), targetDate.getMonth(), 1));
        }
    }, [events]);

    // Un événement sélectionné ailleurs (hero, cartes) s'affiche aussi
    // dans le détail : dérivation directe au rendu, sans effet.

    const eventsByDay = useMemo(() => {
        const map = new Map();
        for (const event of events) {
            const date = parseEventDate(event.date);
            if (!date) continue;
            const key = dateKey(date);
            if (!map.has(key)) map.set(key, []);
            map.get(key).push(event);
        }
        for (const list of map.values()) {
            list.sort((a, b) => new Date(a.date) - new Date(b.date));
        }
        return map;
    }, [events]);

    const cells = useMemo(() => buildMonthCells(viewMonth), [viewMonth]);
    const todayKey = dateKey(today);

    function shiftMonth(delta) {
        setViewMonth(
            new Date(viewMonth.getFullYear(), viewMonth.getMonth() + delta, 1),
        );
    }

    function goToday() {
        setViewMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    }

    const detailEvent = events.find(
        (e) =>
            String(e.id) === String(clickedEventId) ||
            String(e.id) === String(selectedEventId),
    );

    if (loading) {
        return (
            <div className="calendar-layout">
                <div className="loading-panel" role="status">
                    <span className="spinner" aria-hidden="true" />
                    Chargement du calendrier…
                </div>
            </div>
        );
    }

    return (
        <div className="calendar-layout">
            <div className="calendar-card">
                <div className="calendar-toolbar">
                    <h3 className="cal-month-label" aria-live="polite">
                        {MONTHS[viewMonth.getMonth()]} {viewMonth.getFullYear()}
                    </h3>
                    <div className="cal-nav-group">
                        <button
                            type="button"
                            className="cal-today-btn"
                            onClick={goToday}
                            aria-label="Revenir au mois en cours"
                        >
                            Aujourd'hui
                        </button>
                        <button
                            type="button"
                            className="cal-nav-btn"
                            onClick={() => shiftMonth(-1)}
                            aria-label="Mois précédent"
                        >
                            <ChevronLeftIcon size={17} />
                        </button>
                        <button
                            type="button"
                            className="cal-nav-btn"
                            onClick={() => shiftMonth(1)}
                            aria-label="Mois suivant"
                        >
                            <ChevronRightIcon size={17} />
                        </button>
                    </div>
                </div>

                <div className="calendar-grid">
                    {WEEKDAYS.map((day) => (
                        <div key={day} className="cal-weekday" aria-hidden="true">
                            {day}
                        </div>
                    ))}

                    {cells.map((cell) => {
                        const key = dateKey(cell);
                        const dayEvents = eventsByDay.get(key) ?? [];
                        const isOtherMonth = cell.getMonth() !== viewMonth.getMonth();
                        const isToday = key === todayKey;
                        const visible = dayEvents.slice(0, MAX_CHIPS);
                        const overflow = dayEvents.length - visible.length;

                        return (
                            <div
                                key={key}
                                className={[
                                    "cal-day",
                                    isOtherMonth ? "cal-day-other" : "",
                                    isToday ? "cal-day-today" : "",
                                ]
                                    .filter(Boolean)
                                    .join(" ")}
                            >
                                <span className="cal-day-num">{cell.getDate()}</span>
                                {visible.map((event) => {
                                    const isFull = event.available_seats <= 0;
                                    return (
                                        <button
                                            key={event.id}
                                            type="button"
                                            className={`cal-event-chip ${isFull ? "chip-full" : "chip-open"}`}
                                            title={`${event.title} — ${formatTime(event.date)} — ${
                                                isFull ? "Complet" : "Places disponibles"
                                            }`}
                                            aria-label={`${event.title} à ${formatTime(event.date)}${
                                                isFull ? " (complet)" : ""
                                            }`}
                                            onClick={() => setClickedEventId(String(event.id))}
                                        >
                                            <span className="chip-dot" aria-hidden="true" />
                                            <span className="chip-label">{event.title}</span>
                                        </button>
                                    );
                                })}
                                {overflow > 0 && (
                                    <span className="cal-overflow">+{overflow} autre(s)</span>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="calendar-legend">
                    <span className="legend-item">
                        <span className="legend-dot legend-open" aria-hidden="true" />
                        Places disponibles
                    </span>
                    <span className="legend-item">
                        <span className="legend-dot legend-full" aria-hidden="true" />
                        Événement complet
                    </span>
                </div>
            </div>

            <aside className="event-detail" aria-label="Détail de l'événement sélectionné">
                {detailEvent ? (
                    <>
                        <span
                            className={`badge ${
                                detailEvent.available_seats > 0 ? "badge-open" : "badge-full"
                            }`}
                        >
                            {detailEvent.available_seats > 0
                                ? "Inscriptions ouvertes"
                                : "Complet"}
                        </span>
                        <h3 className="event-detail-title">{detailEvent.title}</h3>
                        <p className="event-detail-desc">{detailEvent.description}</p>
                        <ul className="event-detail-meta">
                            <li>
                                <span className="meta-label">Date</span>
                                <span className="meta-value">
                                    {formatEventDateTime(detailEvent.date)}
                                </span>
                            </li>
                            <li>
                                <span className="meta-label">Lieu</span>
                                <span className="meta-value">{detailEvent.location}</span>
                            </li>
                            <li>
                                <span className="meta-label">Places</span>
                                <span className="meta-value">
                                    {detailEvent.available_seats} / {detailEvent.capacity}{" "}
                                    disponible(s)
                                </span>
                            </li>
                        </ul>
                        <CapacityMeter event={detailEvent} />
                        <button
                            type="button"
                            className="btn btn-primary btn-block"
                            disabled={detailEvent.available_seats <= 0}
                            onClick={() => onSelectEvent(detailEvent.id)}
                        >
                            {detailEvent.available_seats <= 0
                                ? "Événement complet"
                                : "Préparer l'inscription"}
                        </button>
                    </>
                ) : (
                    <div className="event-detail-empty">
                        <CalendarIcon size={34} />
                        <p>
                            Sélectionnez un événement dans le calendrier pour afficher ses
                            informations et préparer une inscription.
                        </p>
                    </div>
                )}
            </aside>
        </div>
    );
}
