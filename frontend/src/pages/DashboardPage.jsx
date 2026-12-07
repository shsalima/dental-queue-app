import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { clinicApi, queueApi } from '../services/api';
import {
  callNextPatient,
  clearQueueError,
  fetchDashboard,
  updateTicketStatus,
} from '../store/queueSlice';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const {
    counts,
    currentPatient,
    waitingQueue,
    services,
    guichets,
    currentTicketNumber,
    currentGuichet,
    myTicket,
    aheadCount,
    loading,
    actionLoading,
    error,
  } = useSelector((state) => state.queue);

  const [feedback, setFeedback] = useState('');
  const [localError, setLocalError] = useState('');
  const [selectedGuichet, setSelectedGuichet] = useState('');
  const [ticketForm, setTicketForm] = useState({ service_id: '', reason: '' });
  const [creatingTicket, setCreatingTicket] = useState(false);

  const isPatient = user?.role === 'patient';
  const canManageGuichets = user?.role === 'admin' || user?.role === 'receptionist';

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
    setLocalError('');
    const payload = selectedGuichet ? { guichet_id: Number(selectedGuichet) } : {};
    const res = await dispatch(callNextPatient(payload));
    if (callNextPatient.fulfilled.match(res)) {
      setFeedback(`Patient ${res.payload.ticket_number} (${res.payload.patient?.full_name}) appelé.`);
    }
  };

  const handleStatusChange = async (ticketId, status) => {
    dispatch(clearQueueError());
    setFeedback('');
    setLocalError('');
    const res = await dispatch(updateTicketStatus({ id: ticketId, status }));
    if (updateTicketStatus.fulfilled.match(res)) {
      setFeedback('Statut mis à jour.');
    }
  };

  const handleToggleGuichet = async (g) => {
    setLocalError('');
    setFeedback('');
    try {
      await clinicApi.put(`/guichets/${g.id}`, {
        name: g.name,
        code: g.code,
        receptionist_id: g.receptionist_id,
        is_open: !g.is_open,
      });
      await dispatch(fetchDashboard());
      setFeedback(`Guichet ${g.code} ${!g.is_open ? 'ouvert' : 'fermé'}.`);
    } catch (err) {
      setLocalError(err.response?.data?.message || 'Impossible de modifier le guichet.');
    }
  };

  const handleTakePatientTicket = async (e) => {
    e.preventDefault();
    setCreatingTicket(true);
    setLocalError('');
    setFeedback('');
    try {
      const { data } = await queueApi.post('/tickets', {
        service_id: ticketForm.service_id ? Number(ticketForm.service_id) : null,
        reason: ticketForm.reason || null,
      });
      setTicketForm({ service_id: '', reason: '' });
      setFeedback(`Votre ticket ${data.ticket_number} a été créé.`);
      await dispatch(fetchDashboard());
    } catch (err) {
      setLocalError(err.response?.data?.message || 'Impossible de créer votre ticket.');
    } finally {
      setCreatingTicket(false);
    }
  };

  if (isPatient) {
    return (
      <div className="page">
        <div className="page-header">
          <div>
            <h1>Mon espace patient</h1>
            <p className="page-subtitle">Suivi en direct de votre passage au cabinet</p>
          </div>
          <Link to="/consultations" className="btn btn-secondary">
            Mes consultations
          </Link>
        </div>

        {(error || localError) && <div className="alert alert-error">{error || localError}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        <div className="stats-grid">
          <StatCard label="Patients en attente" value={counts.waiting} accent="warning" />
          <StatCard label="En consultation" value={counts.in_consultation} accent="info" />
          <StatCard
            label="Ticket appelé"
            value={currentTicketNumber || '—'}
            subtitle={currentGuichet || undefined}
          />
          <StatCard
            label="Personnes avant vous"
            value={myTicket?.status === 'waiting' ? aheadCount : 0}
            accent="success"
          />
        </div>

        <div className="dashboard-grid">
          <section className="card">
            <div className="card-header">
              <h2>Mon ticket du jour</h2>
              {myTicket && <StatusBadge status={myTicket.status} />}
            </div>

            {loading && !myTicket ? (
              <p className="muted">Chargement...</p>
            ) : myTicket ? (
              <div className="current-patient-box">
                <div className="ticket-highlight">{myTicket.ticket_number}</div>
                <div className="current-patient-details">
                  <p>Service : {myTicket.service?.name || 'Consultation générale'}</p>
                  <p>Motif : {myTicket.reason || '—'}</p>
                  {myTicket.guichet && <p>Guichet : {myTicket.guichet.name}</p>}
                  {myTicket.dentist && <p>Praticien : {myTicket.dentist.name}</p>}
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <p>Vous n’avez pas encore de ticket aujourd’hui.</p>
              </div>
            )}
          </section>

          <section className="card">
            <h2>Prendre un ticket</h2>
            <form onSubmit={handleTakePatientTicket} className="form-stack">
              <div className="form-group">
                <label htmlFor="pat-service">Service dentaire</label>
                <select
                  id="pat-service"
                  value={ticketForm.service_id}
                  onChange={(e) => setTicketForm((p) => ({ ...p, service_id: e.target.value }))}
                >
                  <option value="">Sélectionner un service</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.duration_minutes} min)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="pat-reason">Motif de visite</label>
                <input
                  id="pat-reason"
                  type="text"
                  value={ticketForm.reason}
                  onChange={(e) => setTicketForm((p) => ({ ...p, reason: e.target.value }))}
                  placeholder="ex. Contrôle annuel, douleur..."
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={creatingTicket || ['waiting', 'called', 'in_consultation'].includes(myTicket?.status)}
              >
                {creatingTicket ? 'Création...' : 'Obtenir un ticket'}
              </button>
            </form>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Tableau de bord</h1>
          <p className="page-subtitle">Vue d’ensemble de la journée en cours</p>
        </div>
        <div className="page-actions">
          {guichets.length > 0 && (
            <select
              className="filter-select"
              value={selectedGuichet}
              onChange={(e) => setSelectedGuichet(e.target.value)}
              aria-label="Guichet d'appel"
            >
              <option value="">Guichet automatique</option>
              {guichets.filter((g) => g.is_open).map((g) => (
                <option key={g.id} value={g.id}>
                  {g.code} — {g.name}
                </option>
              ))}
            </select>
          )}
          {canManageGuichets && (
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

      {(error || localError) && <div className="alert alert-error">{error || localError}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="stats-grid">
        <StatCard label="Patients aujourd’hui" value={counts.total_today} />
        <StatCard label="En attente" value={counts.waiting} accent="warning" />
        <StatCard label="En consultation" value={counts.in_consultation} accent="info" />
        <StatCard label="Consultations terminées" value={counts.completed} accent="success" />
      </div>

      {guichets.length > 0 && (
        <section className="card">
          <div className="card-header">
            <h2>Guichets d’accueil</h2>
          </div>
          <div className="guichet-strip">
            {guichets.map((g) => (
              <div key={g.id} className="guichet-chip">
                <div>
                  <strong>{g.code}</strong> — {g.name}
                  <div className="muted" style={{ fontSize: '0.78rem' }}>
                    {g.receptionist?.name || 'Non assigné'}
                  </div>
                </div>
                <div className="row-actions">
                  <span className={`badge ${g.is_open ? 'badge-completed' : 'badge-cancelled'}`}>
                    {g.is_open ? 'Ouvert' : 'Fermé'}
                  </span>
                  {canManageGuichets && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleToggleGuichet(g)}
                    >
                      {g.is_open ? 'Fermer' : 'Ouvrir'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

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
                {currentPatient.service && <p>Service : {currentPatient.service.name}</p>}
                {currentPatient.guichet && <p>Guichet : {currentPatient.guichet.name}</p>}
                {currentPatient.reason && <p>Motif : {currentPatient.reason}</p>}
                {currentPatient.dentist && <p>Praticien : {currentPatient.dentist.name}</p>}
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
                    <th>Service</th>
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
                      <td>{ticket.service?.name || ticket.reason || '—'}</td>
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
