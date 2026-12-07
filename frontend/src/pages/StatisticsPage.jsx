import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import { queueApi } from '../services/api';

export default function StatisticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    queueApi
      .get('/statistics')
      .then(({ data }) => setStats(data))
      .catch(() => setError('Impossible de charger les statistiques.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Chargement des statistiques...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  const maxDayTotal = Math.max(
    1,
    ...(stats?.daily_breakdown || []).map((d) => d.total)
  );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Statistiques</h1>
          <p className="page-subtitle">Activité du jour et des 7 derniers jours</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Passages aujourd’hui" value={stats.today.total} />
        <StatCard
          label="Consultations terminées"
          value={stats.today.completed}
          accent="success"
        />
        <StatCard label="Patients en attente" value={stats.today.waiting} accent="warning" />
        <StatCard
          label="Patients enregistrés"
          value={stats.totals.patients_registered}
          accent="info"
        />
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <h2>Activité des 7 derniers jours</h2>
          <div className="bar-chart">
            {stats.daily_breakdown.map((day) => {
              const heightPercent = Math.round((day.total / maxDayTotal) * 100);
              return (
                <div key={day.date} className="bar-col">
                  <div className="bar-count">{day.total}</div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ height: `${heightPercent}%` }}
                      title={`${day.label} : ${day.total} tickets`}
                    />
                  </div>
                  <div className="bar-label">{day.label}</div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card">
          <h2>Détail journalier</h2>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Terminées</th>
                  <th>En attente</th>
                  <th>Absents</th>
                </tr>
              </thead>
              <tbody>
                {stats.daily_breakdown.map((day) => (
                  <tr key={day.date}>
                    <td>{day.label}</td>
                    <td><strong>{day.total}</strong></td>
                    <td>{day.completed}</td>
                    <td>{day.waiting}</td>
                    <td>{day.absent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {stats.by_service?.length > 0 && (
        <section className="card">
          <h2>Répartition par service dentaire (7 derniers jours)</h2>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Nombre de tickets</th>
                </tr>
              </thead>
              <tbody>
                {stats.by_service.map((row) => (
                  <tr key={row.service}>
                    <td>{row.service}</td>
                    <td><strong>{row.count}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
