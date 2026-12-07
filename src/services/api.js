const API_BASE_URL = "http://127.0.0.1:5000";

async function request(endpoint, options = {}) {
    let response;

    try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
            ...options,
        });
    } catch {
        throw new Error(
            "Impossible de contacter le serveur API. Vérifiez que Flask est démarré sur le port 5000."
        );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const message = data?.error || `Erreur serveur (HTTP ${response.status})`;
        const error = new Error(message);
        error.status = response.status;
        throw error;
    }

    return data;
}

export function fetchEvents() {
    return request("/events");
}

export function fetchStudents() {
    return request("/students");
}

export function fetchRegistrations() {
    return request("/registrations");
}

export function createRegistration(studentId, eventId) {
    return request("/registrations", {
        method: "POST",
        body: JSON.stringify({
            student_id: Number(studentId),
            event_id: Number(eventId),
        }),
    });
}

export function updateRegistrationStatus(registrationId, status) {
    return request(`/registrations/${registrationId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
    });
}