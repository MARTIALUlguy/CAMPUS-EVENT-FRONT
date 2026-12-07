import { useState } from "react";
import { createRegistration } from "../services/api";
import { AlertCircleIcon, CheckCircleIcon } from "./icons";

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

    const availableEvents = events.filter((event) => event.available_seats > 0);
    const selectedEvent = events.find((e) => String(e.id) === String(selectedEventId));
    const selectedEventFull = selectedEvent && selectedEvent.available_seats <= 0;

    async function handleSubmit(e) {
        e.preventDefault();
        setFeedback(null);
        setSubmitting(true);

        try {
            const created = await createRegistration(studentId, selectedEventId);
            setFeedback({
                type: "success",
                title: "Inscription enregistrée",
                message: `Votre demande n°${created.id} a bien été créée. Elle est actuellement « ${created.status} » — vous serez informé(e) lors de sa validation.`,
            });
            setStudentId("");
            onEventChange("");
            onRegistrationCreated();
        } catch (err) {
            setFeedback({
                type: "error",
                title: "Impossible d'enregistrer l'inscription",
                message: err.message,
            });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form
            id="inscription-form"
            className="panel-card"
            onSubmit={handleSubmit}
            aria-label="Formulaire d'inscription à un événement"
        >
            <div className="panel-head">
                <h3>Nouvelle inscription</h3>
                <p>Choisissez un étudiant et un événement, puis validez votre demande.</p>
            </div>

            <div className="form-group">
                <label htmlFor="student-select">Étudiant</label>
                <select
                    id="student-select"
                    className="form-select"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    required
                >
                    <option value="">Sélectionner un étudiant</option>
                    {students.map((student) => (
                        <option key={student.id} value={student.id}>
                            {student.last_name.toUpperCase()} {student.first_name} (
                            {student.student_number})
                        </option>
                    ))}
                </select>
            </div>

            <div className="form-group">
                <label htmlFor="event-select">Événement</label>
                <select
                    id="event-select"
                    className="form-select"
                    value={selectedEventId}
                    onChange={(e) => onEventChange(e.target.value)}
                    required
                    aria-describedby={selectedEventFull ? "event-full-hint" : undefined}
                >
                    <option value="">Sélectionner un événement</option>
                    {availableEvents.map((event) => (
                        <option key={event.id} value={event.id}>
                            {event.title} — {event.available_seats} place(s) disponible(s)
                        </option>
                    ))}
                    {selectedEventFull && (
                        <option value={selectedEvent.id}>
                            {selectedEvent.title} — complet
                        </option>
                    )}
                </select>
                {selectedEventFull && (
                    <p id="event-full-hint" className="form-hint">
                        Cet événement est complet : choisissez-en un autre pour vous inscrire.
                    </p>
                )}
            </div>

            <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={submitting || !studentId || !selectedEventId || selectedEventFull}
            >
                {submitting ? (
                    <>
                        <span className="spinner" aria-hidden="true" />
                        Enregistrement en cours…
                    </>
                ) : (
                    "Valider l'inscription"
                )}
            </button>

            {feedback && (
                <div
                    className={`feedback ${
                        feedback.type === "success" ? "feedback-success" : "feedback-error"
                    }`}
                    role={feedback.type === "success" ? "status" : "alert"}
                >
                    {feedback.type === "success" ? (
                        <CheckCircleIcon size={19} />
                    ) : (
                        <AlertCircleIcon size={19} />
                    )}
                    <div>
                        <strong>{feedback.title}</strong>
                        <p>{feedback.message}</p>
                    </div>
                </div>
            )}
        </form>
    );
}
