import { useCallback, useEffect, useState } from "react";
import {
    fetchEvents,
    fetchRegistrations,
    fetchStudents,
} from "./services/api";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { StatsBar } from "./components/StatsBar";
import { EventCalendar } from "./components/EventCalendar";
import { EventList, ErrorBanner, EmptyState } from "./components/EventList";
import { RegistrationForm } from "./components/RegistrationForm";
import { RegistrationList } from "./components/RegistrationList";
import { CalendarIcon, InboxIcon } from "./components/icons";
import "./App.css";

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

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
        // Chargement initial des données depuis l'API : motif volontaire.
        // oxlint-disable-next-line react/set-state-in-effect
        loadAllData();
    }, [loadAllData]);

    // Depuis le calendrier ou les cartes : sélectionne l'événement
    // puis rejoint le formulaire d'inscription.
    function handleSelectEvent(eventId) {
        setSelectedEventId(String(eventId));
        scrollToSection("inscriptions");
    }

    // Depuis l'accueil : sélectionne l'événement et affiche son
    // détail dans le calendrier.
    function handleSelectEventFromHero(eventId) {
        setSelectedEventId(String(eventId));
        scrollToSection("evenements");
    }

    return (
        <div className="page">
            <a href="#evenements" className="skip-link">
                Aller au contenu principal
            </a>

            <Header
                apiOnline={!apiError}
                loading={loading}
                onRefresh={loadAllData}
            />

            <main id="contenu" className="container main-content">
                <Hero
                    events={events}
                    loading={loading}
                    onSelectEvent={handleSelectEventFromHero}
                />

                <StatsBar events={events} registrations={registrations} loading={loading} />

                <section id="evenements" className="anchor-section" aria-label="Événements du campus">
                    <div className="section-head">
                        <p className="section-kicker">Agenda du campus</p>
                        <h2>Explorez les événements du calendrier</h2>
                        <p className="section-sub">
                            Naviguez de mois en mois, cliquez sur un événement pour découvrir
                            tous ses détails et vérifier les places disponibles.
                        </p>
                    </div>

                    {apiError && !loading ? (
                        <ErrorBanner
                            title="Impossible de récupérer les événements"
                            message={apiError}
                            onRetry={loadAllData}
                            retryLabel="Actualiser la connexion"
                        />
                    ) : (
                        <>
                            <EventCalendar
                                events={events}
                                loading={loading}
                                selectedEventId={selectedEventId}
                                onSelectEvent={handleSelectEvent}
                            />

                            <div style={{ marginTop: "2.75rem" }}>
                                <div className="section-head">
                                    <h2>Tous les événements</h2>
                                    <p className="section-sub">
                                        Vue d'ensemble du programme, événements complets compris.
                                    </p>
                                </div>
                                <EventList
                                    events={events}
                                    loading={loading}
                                    error={null}
                                    selectedEventId={selectedEventId}
                                    onSelectEvent={handleSelectEvent}
                                    onRetry={loadAllData}
                                />
                            </div>
                        </>
                    )}
                </section>

                {!apiError && (
                    <section
                        id="inscriptions"
                        className="anchor-section"
                        aria-label="Gestion des inscriptions"
                    >
                        <div className="section-head">
                            <p className="section-kicker">Votre participation</p>
                            <h2>Inscrivez-vous en quelques clics</h2>
                            <p className="section-sub">
                                Enregistrez une demande d'inscription puis suivez son statut
                                dans le registre ci-dessous.
                            </p>
                        </div>

                        {loading ? (
                            <div className="loading-panel" role="status">
                                <span className="spinner" aria-hidden="true" />
                                Préparation du formulaire…
                            </div>
                        ) : (
                            <div className="management-layout">
                                <RegistrationForm
                                    students={students}
                                    events={events}
                                    selectedEventId={selectedEventId}
                                    onEventChange={setSelectedEventId}
                                    onRegistrationCreated={loadAllData}
                                />

                                <div id="registre" className="anchor-section">
                                    {registrations.length === 0 && !loading ? (
                                        <EmptyState
                                            icon={<InboxIcon size={34} />}
                                            message="Aucune inscription enregistrée pour le moment."
                                        />
                                    ) : (
                                        <RegistrationList
                                            registrations={registrations}
                                            students={students}
                                            events={events}
                                            onStatusUpdated={loadAllData}
                                        />
                                    )}
                                </div>
                            </div>
                        )}
                    </section>
                )}

                {apiError && !loading && (
                    <ErrorBanner
                        title="Service actuellement indisponible"
                        message={`${apiError} Les inscriptions et le registre réapparaîtront dès que la connexion sera rétablie.`}
                        onRetry={loadAllData}
                        retryLabel="Réessayer la connexion"
                    />
                )}
            </main>

            <footer className="site-footer">
                <div className="container footer-inner">
                    <span className="footer-brand">
                        <CalendarIcon size={16} />
                        CAMPUS EVENT
                    </span>
                    <span>
                        Plateforme universitaire d'événements — propulsée par la vie étudiante.
                    </span>
                </div>
            </footer>
        </div>
    );
}
