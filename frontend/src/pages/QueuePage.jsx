import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import StatusBadge from '../components/StatusBadge';
import { clinicApi, queueApi } from '../services/api';
import { callNextPatient, clearQueueError, updateTicketStatus } from '../store/queueSlice';

const STATUS_OPTIONS = [
  { value: '', label: 'Tous les statuts' },
  { value: 'waiting', label: 'En attente' },
  { value: 'called', label: 'Appelé' },
  { value: 'in_consultation', label: 'En consultation' },
  { value: 'completed', label: 'Terminé' },
  { value: 'absent', label: 'Absent' },
  { value: 'cancelled', label: 'Annulé' },
];

export default function QueuePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { actionLoading, error: queueError } = useSelector((state) => state.queue);

  const [tickets, setTickets] = useState([]);
  const [patients, setPatients] = useState([]);
  const [dentists, setDentists] = useState([]);
  const [services, setServices] = useState([]);
  const [guichets, setGuichets] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    patient_id: '',
    service_id: '',
    guichet_id: '',
    dentist_id: '',
    reason: '',
  });
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const isPatient = user?.role === 'patient';
  const canCreateStaffTicket = user?.role === 'admin' || user?.role === 'receptionist';

  const loadData = async () => {
    setLoading(true);
    try {
      const ticketsRes = await queueApi.get('/tickets', {
        params: statusFilter ? { status: statusFilter } : {},
      });
      setTickets(ticketsRes.data);

      if (isPatient) {
        const servicesRes = await clinicApi.get('/services', { params: { active: 1 } });
        setServices(servicesRes.data);
      } else {
        const consultRes = await queueApi.get('/consultations/today');
        setDentists(consultRes.data.dentists || []);
        setServices(consultRes.data.services || []);
        setGuichets(consultRes.data.guichets || []);

        if (canCreateStaffTicket) {
          const patientsRes = await clinicApi.get('/patients');
          setPatients(patientsRes.data);
        }
      }
    } catch {
      setError('Erreur lors du chargement de la file d’attente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError('');
    setMessage('');
    try {
      const payload = isPatient
        ? {
            service_id: form.service_id ? Number(form.service_id) : null,
            reason: form.reason || null,
          }
        : {
            patient_id: Number(form.patient_id),
            service_id: form.service_id ? Number(form.service_id) : null,
            guichet_id: form.guichet_id ? Number(form.guichet_id) : null,
            dentist_id: form.dentist_id ? Number(form.dentist_id) : null,
            reason: form.reason || null,
          };

      const { data } = await queueApi.post('/tickets', payload);
      setMessage(`Ticket ${data.ticket_number} créé.`);
      setForm({ patient_id: '', service_id: '', guichet_id: '', dentist_id: '', reason: '' });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de créer le ticket.');
    } finally {
      setCreating(false);
    }
  };

  const handleCallNext = async () => {
    dispatch(clearQueueError());
    setError('');
    setMessage('');
    const res = await dispatch(callNextPatient({}));
    if (callNextPatient.fulfilled.match(res)) {
      setMessage(`Ticket ${res.payload.ticket_number} appelé.`);
      await loadData();
    }
  };

  const handleStatusChange = async (ticketId, status) => {
    dispatch(clearQueueError());
    setError('');
    setMessage('');
    const res = await dispatch(updateTicketStatus({ id: ticketId, status }));
    if (updateTicketStatus.fulfilled.match(res)) {
      setMessage('Statut du ticket mis à jour.');
      await loadData();
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{isPatient ? 'Mes tickets' : 'File d’attente'}</h1>
          <p className="page-subtitle">
            {isPatient ? 'Vos passages du jour' : 'Gestion des tickets du jour'}
          </p>
        </div>
        {!isPatient && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleCallNext}
            disabled={actionLoading}
          >
            Appeler le patient suivant
          </button>
        )}
      </div>

      {(error || queueError) && <div className="alert alert-error">{error || queueError}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {(canCreateStaffTicket || isPatient) && (
        <section className="card">
          <h2>{isPatient ? 'Prendre un ticket' : 'Créer un ticket'}</h2>
          <form onSubmit={handleCreateTicket} className="inline-form">
            {canCreateStaffTicket && (
              <div className="form-group">
                <label htmlFor="patient_id">Patient *</label>
                <select
                  id="patient_id"
                  value={form.patient_id}
                  onChange={(e) => setForm((p) => ({ ...p, patient_id: e.target.value }))}
                  required
                >
                  <option value="">Sélectionner un patient</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.full_name} ({p.phone})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="service_id">Service dentaire</label>
              <select
                id="service_id"
                value={form.service_id}
                onChange={(e) => setForm((p) => ({ ...p, service_id: e.target.value }))}
              >
                <option value="">Service général</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {canCreateStaffTicket && (
              <>
                <div className="form-group">
                  <label htmlFor="guichet_id">Guichet</label>
                  <select
                    id="guichet_id"
                    value={form.guichet_id}
                    onChange={(e) => setForm((p) => ({ ...p, guichet_id: e.target.value }))}
                  >
                    <option value="">Automatique</option>
                    {guichets.filter((g) => g.is_open).map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.code} — {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="dentist_id">Dentiste</label>
                  <select
                    id="dentist_id"
                    value={form.dentist_id}
                    onChange={(e) => setForm((p) => ({ ...p, dentist_id: e.target.value }))}
                  >
                    <option value="">Premier disponible</option>
                    {dentists.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="reason">Motif de visite</label>
              <input
                id="reason"
                type="text"
                value={form.reason}
                onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
                placeholder="ex. Détartrage, douleur..."
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Création...' : 'Ajouter à la file'}
            </button>
          </form>
        </section>
      )}

      <section className="card">
        <div className="card-header">
          <h2>Tickets du jour ({tickets.length})</h2>
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrer par statut"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="muted">Chargement des tickets...</p>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <p>Aucun ticket pour ce filtre aujourd’hui.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  {!isPatient && <th>Patient</th>}
                  <th>Service</th>
                  <th>Guichet</th>
                  <th>Praticien</th>
                  <th>Statut</th>
                  {!isPatient && <th>Modifier le statut</th>}
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td><strong>{ticket.ticket_number}</strong></td>
                    {!isPatient && (
                      <td>
                        <div>{ticket.patient?.full_name}</div>
                        <small className="muted">{ticket.patient?.phone}</small>
                      </td>
                    )}
                    <td>
                      <div>{ticket.service?.name || '—'}</div>
                      {ticket.reason && <small className="muted">{ticket.reason}</small>}
                    </td>
                    <td>{ticket.guichet?.code || '—'}</td>
                    <td>{ticket.dentist?.name || 'Non assigné'}</td>
                    <td><StatusBadge status={ticket.status} /></td>
                    {!isPatient && (
                      <td>
                        <select
                          className="status-select"
                          value={ticket.status}
                          onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                          disabled={actionLoading}
                          aria-label={`Statut du ticket ${ticket.ticket_number}`}
                        >
                          {STATUS_OPTIONS.filter((o) => o.value !== '').map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    )}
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
