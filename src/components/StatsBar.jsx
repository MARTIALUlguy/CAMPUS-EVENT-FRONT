export function StatsBar({ events, registrations, loading }) {
    if (loading) return null;

    const totalCapacity = events.reduce((sum, e) => sum + e.capacity, 0);
    const totalAvailable = events.reduce((sum, e) => sum + e.available_seats, 0);
    const pendingCount = registrations.filter((r) => r.status === "pending").length;

    const stats = [
        { label: "événement(s) programmé(s)", value: events.length },
        {
            label: "place(s) disponible(s)",
            value: `${totalAvailable} / ${totalCapacity}`,
        },
        { label: "inscription(s) enregistrée(s)", value: registrations.length },
        { label: "inscription(s) en attente", value: pendingCount },
    ];

    return (
        <section aria-label="Statistiques de la plateforme">
            <div className="stats-strip">
                {stats.map((stat) => (
                    <div className="stat-item" key={stat.label}>
                        <span className="stat-value">{stat.value}</span>
                        <span className="stat-label">{stat.label}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}
