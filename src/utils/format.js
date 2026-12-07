/* Helpers de formatage des dates — les dates viennent de l'API (ISO). */

export function parseEventDate(isoDate) {
    const date = new Date(isoDate);
    return Number.isNaN(date.getTime()) ? null : date;
}

export function formatEventDateTime(isoDate) {
    const date = parseEventDate(isoDate);
    if (!date) return isoDate;
    return date.toLocaleString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function formatDayMonth(isoDate) {
    const date = parseEventDate(isoDate);
    if (!date) return { day: "–", month: "" };
    return {
        day: date.toLocaleDateString("fr-FR", { day: "2-digit" }),
        month: date.toLocaleDateString("fr-FR", { month: "short" }).replace(".", ""),
    };
}

export function formatTime(isoDate) {
    const date = parseEventDate(isoDate);
    if (!date) return "";
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}
