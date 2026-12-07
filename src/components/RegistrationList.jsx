import { useState } from "react";
import { updateRegistrationStatus } from "../services/api";
import { EmptyState, ErrorBanner } from "./EventList";
import { InboxIcon } from "./icons";

const STATUS_LABELS = {
    pending: "En attente",
    accepted: "Acceptée",
    rejected: "Refusée",
};

const FILTERS = [
    { key: "all", label: "Toutes" },
    { key: "pending", label: "En attente" },
    { key: "accepted", label: "Acceptées" },
    { key: "rejected", label: "Refusées" },
];

export function RegistrationList({
    registrations,
    students,
    events,
    onStatusUpdated,
}) {
    const [filter, setFilter] = useState("all");
    const [actionError, setActionError] = useState(null);

    function getStudentInfo(studentId) {
        const student = students.find((s) => s.id === studentId);
        if (!student) {
            return { name: `Étudiant #${studentId}`, number: "" };
        }
        return {
            name: `${student.last_name.toUpperCase()} ${student.first_name}`,
            number: student.student_number,
        };
    }

    function getEventTitle(eventId) {
        const event = events.find((e) => e.id === eventId);
        return event ? event.title : `Événement #${eventId}`;
    }

    async function handleStatusChange(registrationId, newStatus) {
        setActionError(null);
        try {
            await updateRegistrationStatus(registrationId, newStatus);
            onStatusUpdated();
        } catch (err) {
            setActionError(err.message);
        }
    }

    const filteredRegistrations =
        filter === "all"
            ? registrations
            : registrations.filter((reg) => reg.status === filter);

    return (
        <div className="panel-card">
            <div className="registry-toolbar">
                <div className="panel-head">
                    <h3>Registre des inscriptions</h3>
                    <p>Suivi des demandes et validation par l'administration.</p>
                </div>

                <div className="filter-group" role="group" aria-label="Filtrer par statut">
                    {FILTERS.map((f) => {
                        const count =
                            f.key === "all"
                                ? registrations.length
                                : registrations.filter((r) => r.status === f.key).length;
                        return (
                            <button
                                key={f.key}
                                type="button"
                                className={`filter-chip ${
                                    filter === f.key ? "filter-chip-active" : ""
                                }`}
                                onClick={() => setFilter(f.key)}
                                aria-pressed={filter === f.key}
                            >
                                {f.label}
                                <span className="filter-count">{count}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {actionError && (
                <div style={{ marginBottom: "1rem" }}>
                    <ErrorBanner title="Erreur de mise à jour" message={actionError} />
                </div>
            )}

            {filteredRegistrations.length === 0 ? (
                <EmptyState
                    icon={<InboxIcon />}
                    message="Aucune inscription pour ce filtre."
                />
            ) : (
                <div className="table-wrap">
                    <table className="registry-table">
                        <thead>
                            <tr>
                                <th scope="col">N°</th>
                                <th scope="col">Étudiant</th>
                                <th scope="col">Événement</th>
                                <th scope="col">Date</th>
                                <th scope="col">Statut</th>
                                <th scope="col">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRegistrations.map((reg) => {
                                const student = getStudentInfo(reg.student_id);
                                return (
                                    <tr key={reg.id}>
                                        <td data-label="N°" className="td-nowrap td-mono cell-id">
                                            #{reg.id}
                                        </td>
                                        <td data-label="Étudiant">
                                            <div className="student-name">{student.name}</div>
                                            {student.number && (
                                                <div className="student-number">
                                                    {student.number}
                                                </div>
                                            )}
                                        </td>
                                        <td data-label="Événement" className="event-cell">
                                            {getEventTitle(reg.event_id)}
                                        </td>
                                        <td data-label="Date" className="td-nowrap td-mono">
                                            {reg.registration_date}
                                        </td>
                                        <td data-label="Statut" className="cell-status">
                                            <span
                                                className={`badge badge-${reg.status}`}
                                            >
                                                {STATUS_LABELS[reg.status] || reg.status}
                                            </span>
                                        </td>
                                        <td data-label="Actions">
                                            <div className="row-actions">
                                                <button
                                                    type="button"
                                                    className="btn btn-secondary btn-sm"
                                                    disabled={reg.status === "accepted"}
                                                    onClick={() =>
                                                        handleStatusChange(reg.id, "accepted")
                                                    }
                                                >
                                                    Accepter
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-danger-ghost btn-sm"
                                                    disabled={reg.status === "rejected"}
                                                    onClick={() =>
                                                        handleStatusChange(reg.id, "rejected")
                                                    }
                                                >
                                                    Refuser
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
