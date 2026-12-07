import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import StatusBadge from '../components/StatusBadge';
import { queueApi } from '../services/api';
import { callNextPatient, clearQueueError, updateTicketStatus } from '../store/queueSlice';

export default function ConsultationsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { actionLoading, error: queueError } = useSelector((state) => state.queue);

  const [tickets, setTickets] = useState([]);
  const [myConsultations, setMyConsultations] = useState([]);
  const [fieldsById, setFieldsById] = useState({});
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const isPatient = user?.role === 'patient';
  const canEditConsult = user?.role === 'admin' || user?.role === 'dentist';

  const loadConsultations = async () => {
    setLoading(true);
    setError('');
    try {
      if (isPatient) {
        const { data } = await queueApi.get('/consultations');
        setMyConsultations(data);
      } else {
        const { data } = await queueApi.get('/consultations/today');
        const rows = data.tickets || [];
        setTickets(rows);
        const initial = {};
        rows.forEach((t) => {
          initial[t.id] = {
            diagnosis: t.consultation?.diagnosis || '',
            treatment: t.consultation?.treatment || '',
            notes: t.consultation?.notes || t.consultation_notes || '',
          };
        });
        setFieldsById(initial);
      }
    } catch {
      setError('Impossible de charger les consultations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultations();
  }, [isPatient]);

  const handleFieldChange = (ticketId, key, value) => {
    setFieldsById((prev) => ({
      ...prev,
      [ticketId]: {
        ...(prev[ticketId] || { diagnosis: '', treatment: '', notes: '' }),
        [key]: value,
      },
    }));
  };

  const handleCallNext = async () => {
    dispatch(clearQueueError());
    setFeedback('');
    setError('');
    const res = await dispatch(callNextPatient({}));
    if (callNextPatient.fulfilled.match(res)) {
      setFeedback(`Patient ${res.payload.ticket_number} appelé.`);
      await loadConsultations();
    }
  };

  const handleAction = async (ticketId, status) => {
    dispatch(clearQueueError());
    setFeedback('');
    setError('');
    const fields = fieldsById[ticketId] || {};
    const res = await dispatch(
      updateTicketStatus({
        id: ticketId,
        status,
        diagnosis: fields.diagnosis || null,
        treatment: fields.treatment || null,
        consultation_notes: fields.notes || null,
      })
    );
    if (updateTicketStatus.fulfilled.match(res)) {
      setFeedback('Consultation enregistrée.');
      await loadConsultations();
    }
  };

  if (isPatient) {
    return (
      <div className="page">
        <div className="page-header">
          <div>
            <h1>Mes consultations</h1>
            <p className="page-subtitle">Historique de vos soins dentaires</p>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <section className="card">
          {loading ? (
            <p className="muted">Chargement...</p>
          ) : myConsultations.length === 0 ? (
            <div className="empty-state">
              <p>Aucune consultation enregistrée pour le moment.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>Date</th>
                    <th>Service</th>
                    <th>Dentiste</th>
                    <th>Diagnostic</th>
                    <th>Traitement</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {myConsultations.map((c) => (
                    <tr key={c.id}>
                      <td><strong>{c.ticket?.ticket_number || '—'}</strong></td>
                      <td>{c.ticket?.queue_date || c.created_at?.slice(0, 10)}</td>
                      <td>{c.service?.name || 'Consultation'}</td>
                      <td>{c.dentist?.name || '—'}</td>
                      <td>{c.diagnosis || '—'}</td>
                      <td>{c.treatment || '—'}</td>
                      <td><StatusBadge status={c.status === 'in_progress' ? 'in_consultation' : c.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Consultations du jour</h1>
          <p className="page-subtitle">Suivi des passages, diagnostics et traitements</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleCallNext}
          disabled={actionLoading}
        >
          Appeler le patient suivant
        </button>
      </div>

      {(error || queueError) && <div className="alert alert-error">{error || queueError}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <section className="card">
        {loading ? (
          <p className="muted">Chargement des consultations...</p>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <p>Aucune consultation enregistrée aujourd’hui.</p>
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
                  <th>Diagnostic</th>
                  <th>Traitement / Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => {
                  const rowFields = fieldsById[ticket.id] || { diagnosis: '', treatment: '', notes: '' };
                  return (
                    <tr key={ticket.id}>
                      <td><strong>{ticket.ticket_number}</strong></td>
                      <td>
                        <div>{ticket.patient?.full_name}</div>
                        <small className="muted">{ticket.patient?.phone}</small>
                      </td>
                      <td>{ticket.service?.name || ticket.reason || '—'}</td>
                      <td><StatusBadge status={ticket.status} /></td>
                      <td>
                        <input
                          type="text"
                          className="table-input"
                          value={rowFields.diagnosis}
                          onChange={(e) => handleFieldChange(ticket.id, 'diagnosis', e.target.value)}
                          placeholder="Diagnostic..."
                          disabled={!canEditConsult || ticket.status === 'cancelled'}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="table-input"
                          value={rowFields.treatment || rowFields.notes}
                          onChange={(e) => {
                            handleFieldChange(ticket.id, 'treatment', e.target.value);
                            handleFieldChange(ticket.id, 'notes', e.target.value);
                          }}
                          placeholder="Traitement / note..."
                          disabled={!canEditConsult || ticket.status === 'cancelled'}
                        />
                      </td>
                      <td>
                        <div className="row-actions">
                          {(ticket.status === 'waiting' || ticket.status === 'called') && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleAction(ticket.id, 'in_consultation')}
                              disabled={actionLoading}
                            >
                              Démarrer
                            </button>
                          )}
                          {ticket.status === 'in_consultation' && (
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => handleAction(ticket.id, 'completed')}
                              disabled={actionLoading}
                            >
                              Terminer
                            </button>
                          )}
                          {(ticket.status === 'waiting' || ticket.status === 'called') && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleAction(ticket.id, 'absent')}
                              disabled={actionLoading}
                            >
                              Absent
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
