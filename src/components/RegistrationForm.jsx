import { useState } from "react";
import { createRegistration } from "../services/api";

export function RegistrationForm({
                                     students,
                                     events,
                                     selectedEventId,
                                     onEventChange,
                                     onRegistrationCreated,
                                 }) {
    const [studentId, setStudentId] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState(null);

    async function handleSubmit(e) {
        e.preventDefault();
        setFeedback(null);
        setSubmitting(true);

        try {
            const created = await createRegistration(studentId, selectedEventId);
            setFeedback({
                type: "success",
                title: "Demande enregistrée",
                message: `Inscription n°${created.id} créée avec le statut « ${created.status} ».`,
            });
            setStudentId("");
            onEventChange("");
            onRegistrationCreated();
        } catch (err) {
            setFeedback({
                type: "error",
                title: err.status ? `Rejet de la demande (Code ${err.status})` : "Erreur",
                message: err.message,
            });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form className="dsfr-box form-box" onSubmit={handleSubmit}>
            <div className="box-header">
                <h3>Nouvelle inscription</h3>
                <p>Tous les champs sont obligatoires.</p>
            </div>

            <div className="dsfr-form-group">
                <label htmlFor="student-select">Étudiant concerné</label>
                <select
                    id="student-select"
                    className="dsfr-select"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    required
                >
                    <option value="">Sélectionner un étudiant</option>
                    {students.map((student) => (
                        <option key={student.id} value={student.id}>
                            {student.last_name.toUpperCase()} {student.first_name} ({student.student_number})
                        </option>
                    ))}
                </select>
            </div>

            <div className="dsfr-form-group">
                <label htmlFor="event-select">Événement universitaire</label>
                <select
                    id="event-select"
                    className="dsfr-select"
                    value={selectedEventId}
                    onChange={(e) => onEventChange(e.target.value)}
                    required
                >
                    <option value="">Sélectionner un événement</option>
                    {events.map((event) => (
                        <option key={event.id} value={event.id}>
                            {event.title} — {event.available_seats} place(s) disponible(s)
                        </option>
                    ))}
                </select>
            </div>

            <button
                type="submit"
                className="dsfr-btn dsfr-btn-primary dsfr-btn-full"
                disabled={submitting || !studentId || !selectedEventId}
            >
                {submitting ? "Enregistrement..." : "Valider l'inscription"}
            </button>

            {feedback && (
                <div
                    className={`dsfr-callout ${
                        feedback.type === "success" ? "callout-success" : "callout-error"
                    }`}
                    role="status"
                >
                    <div>
                        <strong>{feedback.title}</strong>
                        <p>{feedback.message}</p>
                    </div>
                </div>
            )}
        </form>
    );
}