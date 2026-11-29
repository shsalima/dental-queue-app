import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';
import { callNextPatient, clearQueueError, updateTicketStatus } from '../store/queueSlice';

export default function ConsultationsPage() {
  const dispatch = useDispatch();
  const { actionLoading, error: queueError } = useSelector((state) => state.queue);

  const [tickets, setTickets] = useState([]);
  const [notesById, setNotesById] = useState({});
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadConsultations = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/consultations/today');
      setTickets(data.tickets || []);
      const initialNotes = {};
      (data.tickets || []).forEach((t) => {
        initialNotes[t.id] = t.consultation_notes || '';
      });
      setNotesById(initialNotes);
    } catch {
      setError('Impossible de charger les consultations du jour.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultations();
  }, []);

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
    const res = await dispatch(
      updateTicketStatus({
        id: ticketId,
        status,
        consultation_notes: notesById[ticketId] || null,
      })
    );
    if (updateTicketStatus.fulfilled.match(res)) {
      setFeedback('Consultation mise à jour.');
      await loadConsultations();
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Consultations du jour</h1>
          <p className="page-subtitle">Suivi des passages et notes de consultation</p>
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
                  <th>Motif</th>
                  <th>Statut</th>
                  <th>Notes de consultation</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td><strong>{ticket.ticket_number}</strong></td>
                    <td>
                      <div>{ticket.patient?.full_name}</div>
                      <small className="muted">{ticket.patient?.phone}</small>
                    </td>
                    <td>{ticket.reason || '—'}</td>
                    <td><StatusBadge status={ticket.status} /></td>
                    <td>
                      <input
                        type="text"
                        className="table-input"
                        value={notesById[ticket.id] ?? ''}
                        onChange={(e) =>
                          setNotesById((prev) => ({ ...prev, [ticket.id]: e.target.value }))
                        }
                        placeholder="Observation..."
                        disabled={ticket.status === 'cancelled'}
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
