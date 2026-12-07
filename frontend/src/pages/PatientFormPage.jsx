import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import { clinicApi, queueApi } from '../services/api';

export default function PatientFormPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const isCreate = !id;
  const isEdit = Boolean(id) && location.pathname.endsWith('/edit');
  const isView = Boolean(id) && !isEdit;
  const canEdit = user?.role === 'admin' || user?.role === 'receptionist';

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    date_of_birth: '',
    gender: '',
    notes: '',
  });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(!isCreate);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    Promise.all([
      clinicApi.get(`/patients/${id}`),
      queueApi.get('/tickets', { params: { patient_id: id, all: 1 } }).catch(() => ({ data: [] })),
    ])
      .then(([patientRes, ticketsRes]) => {
        if (!active) return;
        const data = patientRes.data;
        setForm({
          full_name: data.full_name || '',
          phone: data.phone || '',
          date_of_birth: data.date_of_birth || '',
          gender: data.gender || '',
          notes: data.notes || '',
        });
        setHistory(ticketsRes.data || []);
      })
      .catch(() => {
        if (active) setError('Impossible de charger ce dossier patient.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      date_of_birth: form.date_of_birth || null,
      gender: form.gender || null,
      notes: form.notes || null,
    };

    try {
      if (isCreate) {
        await clinicApi.post('/patients', payload);
      } else {
        await clinicApi.put(`/patients/${id}`, payload);
      }
      navigate('/patients');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Veuillez vérifier les champs saisis.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Chargement du dossier...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>
            {isCreate
              ? 'Nouveau patient'
              : isEdit
              ? 'Modifier le patient'
              : form.full_name || 'Détails du patient'}
          </h1>
          <p className="page-subtitle">
            {isView ? 'Informations et historique des passages' : 'Renseignez les informations du patient'}
          </p>
        </div>
        <div className="page-actions">
          <Link to="/patients" className="btn btn-secondary">
            Retour
          </Link>
          {isView && canEdit && (
            <Link to={`/patients/${id}/edit`} className="btn btn-primary">
              Modifier
            </Link>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className={isView ? 'dashboard-grid' : ''}>
        <section className="card">
          <h2>Informations personnelles</h2>
          {isView ? (
            <dl className="detail-list">
              <div>
                <dt>Nom complet</dt>
                <dd>{form.full_name}</dd>
              </div>
              <div>
                <dt>Téléphone</dt>
                <dd>{form.phone}</dd>
              </div>
              <div>
                <dt>Date de naissance</dt>
                <dd>{form.date_of_birth || 'Non renseignée'}</dd>
              </div>
              <div>
                <dt>Genre</dt>
                <dd>
                  {form.gender === 'M'
                    ? 'Homme'
                    : form.gender === 'F'
                    ? 'Femme'
                    : form.gender === 'autre'
                    ? 'Autre'
                    : 'Non renseigné'}
                </dd>
              </div>
              <div>
                <dt>Notes médicales / remarques</dt>
                <dd>{form.notes || 'Aucune note.'}</dd>
              </div>
            </dl>
          ) : (
            <form onSubmit={handleSubmit} className="form-stack">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="full_name">Nom complet *</label>
                  <input
                    id="full_name"
                    name="full_name"
                    type="text"
                    value={form.full_name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Téléphone *</label>
                  <input
                    id="phone"
                    name="phone"
                    type="text"
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="date_of_birth">Date de naissance</label>
                  <input
                    id="date_of_birth"
                    name="date_of_birth"
                    type="date"
                    value={form.date_of_birth}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="gender">Genre</label>
                  <select id="gender" name="gender" value={form.gender} onChange={handleChange}>
                    <option value="">Non précisé</option>
                    <option value="M">Homme</option>
                    <option value="F">Femme</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="notes">Notes</label>
                <textarea
                  id="notes"
                  name="notes"
                  rows="3"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Allergies, antécédents ou remarques utiles..."
                />
              </div>

              <div className="form-actions">
                <Link to="/patients" className="btn btn-secondary">
                  Annuler
                </Link>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Enregistrement...' : isCreate ? 'Créer le patient' : 'Enregistrer'}
                </button>
              </div>
            </form>
          )}
        </section>

        {isView && (
          <section className="card">
            <h2>Historique des passages ({history.length})</h2>
            {history.length === 0 ? (
              <div className="empty-state">
                <p>Aucun passage enregistré pour ce patient.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Ticket</th>
                      <th>Service</th>
                      <th>Praticien</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((t) => (
                      <tr key={t.id}>
                        <td>{t.queue_date}</td>
                        <td><strong>{t.ticket_number}</strong></td>
                        <td>{t.service?.name || t.reason || '—'}</td>
                        <td>{t.dentist?.name || '—'}</td>
                        <td><StatusBadge status={t.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
