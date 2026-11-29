import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import {
  callNextPatient,
  clearQueueError,
  fetchDashboard,
  updateTicketStatus,
} from '../store/queueSlice';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { counts, currentPatient, waitingQueue, loading, actionLoading, error } =
    useSelector((state) => state.queue);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    dispatch(fetchDashboard());
    const interval = setInterval(() => {
      dispatch(fetchDashboard());
    }, 30000);
    return () => clearInterval(interval);
  }, [dispatch]);

  const handleCallNext = async () => {
    dispatch(clearQueueError());
    setFeedback('');
    const res = await dispatch(callNextPatient({}));
    if (callNextPatient.fulfilled.match(res)) {
      setFeedback(`Patient ${res.payload.ticket_number} (${res.payload.patient?.full_name}) appelé.`);
    }
  };

  const handleStatusChange = async (ticketId, status) => {
    dispatch(clearQueueError());
    setFeedback('');
    const res = await dispatch(updateTicketStatus({ id: ticketId, status }));
    if (updateTicketStatus.fulfilled.match(res)) {
      setFeedback('Statut mis à jour.');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Tableau de bord</h1>
          <p className="page-subtitle">Vue d’ensemble de la journée en cours</p>
        </div>
        <div className="page-actions">
          {(user?.role === 'admin' || user?.role === 'receptionist') && (
            <Link to="/queue" className="btn btn-secondary">
              Nouveau ticket
            </Link>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleCallNext}
            disabled={actionLoading || waitingQueue.length === 0}
          >
            {actionLoading ? 'Traitement...' : 'Appeler le patient suivant'}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="stats-grid">
        <StatCard label="Patients aujourd’hui" value={counts.total_today} />
        <StatCard label="En attente" value={counts.waiting} accent="warning" />
        <StatCard label="En consultation" value={counts.in_consultation} accent="info" />
        <StatCard label="Consultations terminées" value={counts.completed} accent="success" />
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <h2>Patient actuel</h2>
            {currentPatient && <StatusBadge status={currentPatient.status} />}
          </div>

          {loading && !currentPatient ? (
            <p className="muted">Chargement...</p>
          ) : currentPatient ? (
            <div className="current-patient-box">
              <div className="ticket-highlight">{currentPatient.ticket_number}</div>
              <div className="current-patient-details">
                <h3>{currentPatient.patient?.full_name}</h3>
                <p>Tél. : {currentPatient.patient?.phone}</p>
                {currentPatient.reason && <p>Motif : {currentPatient.reason}</p>}
                {currentPatient.dentist && (
                  <p>Praticien : {currentPatient.dentist.name}</p>
                )}
              </div>
              <div className="current-patient-actions">
                {currentPatient.status === 'called' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleStatusChange(currentPatient.id, 'in_consultation')}
                    disabled={actionLoading}
                  >
                    Démarrer la consultation
                  </button>
                )}
                {currentPatient.status === 'in_consultation' && (
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={() => handleStatusChange(currentPatient.id, 'completed')}
                    disabled={actionLoading}
                  >
                    Terminer la consultation
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleStatusChange(currentPatient.id, 'absent')}
                  disabled={actionLoading}
                >
                  Marquer absent
                </button>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <p>Aucun patient n’est actuellement appelé ou en consultation.</p>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <h2>File d’attente ({waitingQueue.length})</h2>
            <Link to="/queue" className="text-link">
              Voir toute la file
            </Link>
          </div>

          {waitingQueue.length === 0 ? (
            <div className="empty-state">
              <p>Aucun patient en attente.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>Patient</th>
                    <th>Motif</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {waitingQueue.map((ticket) => (
                    <tr key={ticket.id}>
                      <td><strong>{ticket.ticket_number}</strong></td>
                      <td>
                        <div>{ticket.patient?.full_name}</div>
                        <small className="muted">{ticket.patient?.phone}</small>
                      </td>
                      <td>{ticket.reason || '—'}</td>
                      <td><StatusBadge status={ticket.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
