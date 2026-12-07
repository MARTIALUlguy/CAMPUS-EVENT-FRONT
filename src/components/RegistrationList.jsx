import { useState } from "react";
import { updateRegistrationStatus } from "../services/api";

const STATUS_LABELS = {
    pending: "En attente",
    accepted: "Acceptée",
    rejected: "Refusée",
};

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
        <div className="dsfr-box">
            <div className="table-header-bar">
                <div className="box-header">
                    <h3>Registre des inscriptions</h3>
                    <p>Suivi et instruction des demandes par l'administration.</p>
                </div>

                <div className="dsfr-tabs" role="tablist" aria-label="Filtrer par statut">
                    {[
                        { key: "all", label: `Toutes (${registrations.length})` },
                        {
                            key: "pending",
                            label: `En attente (${registrations.filter((r) => r.status === "pending").length})`,
                        },
                        {
                            key: "accepted",
                            label: `Acceptées (${registrations.filter((r) => r.status === "accepted").length})`,
                        },
                        {
                            key: "rejected",
                            label: `Refusées (${registrations.filter((r) => r.status === "rejected").length})`,
                        },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            className={`dsfr-tab ${filter === tab.key ? "dsfr-tab-active" : ""}`}
                            onClick={() => setFilter(tab.key)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {actionError && (
                <div className="dsfr-callout callout-error" role="alert">
                    <div>
                        <strong>Erreur de mise à jour</strong>
                        <p>{actionError}</p>
                    </div>
                </div>
            )}

            {filteredRegistrations.length === 0 ? (
                <div className="empty-box">
                    <p>Aucune inscription enregistrée pour ce filtre.</p>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="dsfr-table">
                        <thead>
                        <tr>
                            <th className="col-id">N°</th>
                            <th className="col-student">Étudiant</th>
                            <th className="col-event">Événement</th>
                            <th className="col-date">Date</th>
                            <th className="col-status">Statut</th>
                            <th className="col-actions">Instruction</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredRegistrations.map((reg) => {
                            const student = getStudentInfo(reg.student_id);
                            return (
                                <tr key={reg.id}>
                                    <td className="td-nowrap td-mono">#{reg.id}</td>
                                    <td>
                                        <div className="student-name">{student.name}</div>
                                        {student.number && (
                                            <div className="student-number">{student.number}</div>
                                        )}
                                    </td>
                                    <td className="event-cell">{getEventTitle(reg.event_id)}</td>
                                    <td className="td-nowrap td-mono">{reg.registration_date}</td>
                                    <td className="td-nowrap">
                      <span className={`dsfr-badge badge-${reg.status}`}>
                        {STATUS_LABELS[reg.status] || reg.status}
                      </span>
                                    </td>
                                    <td className="td-nowrap td-actions">
                                        <button
                                            type="button"
                                            className="dsfr-btn dsfr-btn-sm dsfr-btn-secondary"
                                            disabled={reg.status === "accepted"}
                                            onClick={() => handleStatusChange(reg.id, "accepted")}
                                        >
                                            Accepter
                                        </button>
                                        <button
                                            type="button"
                                            className="dsfr-btn dsfr-btn-sm dsfr-btn-tertiary"
                                            disabled={reg.status === "rejected"}
                                            onClick={() => handleStatusChange(reg.id, "rejected")}
                                        >
                                            Refuser
                                        </button>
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