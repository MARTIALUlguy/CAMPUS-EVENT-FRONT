import { useCallback, useEffect, useState } from "react";
import {
  fetchEvents,
  fetchRegistrations,
  fetchStudents,
} from "./services/api";
import { EventList } from "./components/EventList";
import { RegistrationForm } from "./components/RegistrationForm";
import { RegistrationList } from "./components/RegistrationList";
import "./App.css";

export default function App() {
  const [events, setEvents] = useState([]);
  const [students, setStudents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    setApiError(null);

    try {
      const [eventsData, studentsData, registrationsData] = await Promise.all([
        fetchEvents(),
        fetchStudents(),
        fetchRegistrations(),
      ]);
      setEvents(eventsData);
      setStudents(studentsData);
      setRegistrations(registrationsData);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  function handleSelectEvent(eventId) {
    setSelectedEventId(String(eventId));
    const section = document.getElementById("gestion-section");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  const totalCapacity = events.reduce((sum, e) => sum + e.capacity, 0);
  const totalAvailable = events.reduce((sum, e) => sum + e.available_seats, 0);
  const occupancyRate =
      totalCapacity > 0
          ? Math.round(((totalCapacity - totalAvailable) / totalCapacity) * 100)
          : 0;
  const pendingCount = registrations.filter((r) => r.status === "pending").length;

  return (
      <div className="dsfr-page">
        <div className="tricolore-bar" aria-hidden="true">
          <span className="bar-blue" />
          <span className="bar-white" />
          <span className="bar-red" />
        </div>

        <header className="dsfr-header">
          <div className="dsfr-container header-inner">
            <div className="header-identity">
              <div className="institution-block">
                <span className="institution-label">SYSTÈME D'INFORMATION UNIVERSITAIRE</span>
              </div>
              <div className="service-title">
                <h1>CAMPUS EVENT</h1>
                <p>Gestion centralisée des événements et des inscriptions étudiantes</p>
              </div>
            </div>

            <div className="header-tools">
            <span className={`service-status ${apiError ? "status-offline" : "status-online"}`}>
              {apiError ? "API hors ligne" : "API opérationnelle"}
            </span>
              <button
                  type="button"
                  className="dsfr-btn dsfr-btn-secondary"
                  onClick={loadAllData}
                  disabled={loading}
              >
                {loading ? "Actualisation..." : "Actualiser les données"}
              </button>
            </div>
          </div>
        </header>

        <main className="dsfr-container main-content">
          {!apiError && !loading && (
              <section className="kpi-strip" aria-label="Synthèse de l'activité">
                <div className="kpi-tile">
                  <span className="kpi-title">Événements programmés</span>
                  <span className="kpi-number">{events.length}</span>
                  <span className="kpi-caption">
                {events.filter((e) => e.available_seats > 0).length} ouvert(s) à l'inscription
              </span>
                </div>

                <div className="kpi-tile">
                  <span className="kpi-title">Places disponibles</span>
                  <span className="kpi-number">
                {totalAvailable} <small>/ {totalCapacity}</small>
              </span>
                  <span className="kpi-caption">Taux de remplissage : {occupancyRate} %</span>
                </div>

                <div className="kpi-tile">
                  <span className="kpi-title">Inscriptions enregistrées</span>
                  <span className="kpi-number">{registrations.length}</span>
                  <span className="kpi-caption">{pendingCount} dossier(s) en attente</span>
                </div>
              </section>
          )}

          <section className="page-section">
            <div className="section-title-block">
              <h2>Catalogue des événements</h2>
              <p>Consultez les disponibilités et sélectionnez un événement pour inscrire un étudiant.</p>
            </div>

            <EventList
                events={events}
                loading={loading}
                error={apiError}
                selectedEventId={selectedEventId}
                onSelectEvent={handleSelectEvent}
                onRetry={loadAllData}
            />
          </section>

          {!apiError && (
              <section id="gestion-section" className="page-section">
                <div className="section-title-block">
                  <h2>Gestion des inscriptions</h2>
                  <p>Enregistrement des demandes et validation administrative.</p>
                </div>

                <div className="management-layout">
                  <RegistrationForm
                      students={students}
                      events={events}
                      selectedEventId={selectedEventId}
                      onEventChange={setSelectedEventId}
                      onRegistrationCreated={loadAllData}
                  />

                  <RegistrationList
                      registrations={registrations}
                      students={students}
                      events={events}
                      onStatusUpdated={loadAllData}
                  />
                </div>
              </section>
          )}
        </main>
      </div>
  );
}