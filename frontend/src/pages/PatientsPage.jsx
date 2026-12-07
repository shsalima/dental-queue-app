import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { clinicApi, queueApi } from '../services/api';

export default function PatientsPage() {
  const { user } = useSelector((state) => state.auth);
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const canManage = user?.role === 'admin' || user?.role === 'receptionist';
  const isAdmin = user?.role === 'admin';

  const loadPatients = async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const [patientsRes, ticketsRes] = await Promise.all([
        clinicApi.get('/patients', {
          params: query ? { search: query } : {},
        }),
        queueApi.get('/tickets', { params: { all: 1 } }).catch(() => ({ data: [] })),
      ]);

      const countsByPatient = {};
      (ticketsRes.data || []).forEach((t) => {
        countsByPatient[t.patient_id] = (countsByPatient[t.patient_id] || 0) + 1;
      });

      setPatients(
        patientsRes.data.map((p) => ({
          ...p,
          tickets_count: countsByPatient[p.id] || 0,
        }))
      );
    } catch {
      setError('Impossible de charger la liste des patients.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadPatients(search);
  };

  const handleDelete = async (patient) => {
    if (!window.confirm(`Supprimer le dossier de ${patient.full_name} ?`)) {
      return;
    }
    setError('');
    setFeedback('');
    try {
      await clinicApi.delete(`/patients/${patient.id}`);
      setFeedback('Patient supprimé avec succès.');
      loadPatients(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la suppression.');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Patients</h1>
          <p className="page-subtitle">Répertoire et dossiers des patients du cabinet</p>
        </div>
        {canManage && (
          <Link to="/patients/new" className="btn btn-primary">
            + Nouveau patient
          </Link>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="card">
        <form onSubmit={handleSearch} className="search-bar">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom ou téléphone..."
          />
          <button type="submit" className="btn btn-secondary">
            Rechercher
          </button>
          {search && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setSearch('');
                loadPatients('');
              }}
            >
              Réinitialiser
            </button>
          )}
        </form>

        {loading ? (
          <p className="muted">Chargement des patients...</p>
        ) : patients.length === 0 ? (
          <div className="empty-state">
            <p>Aucun patient trouvé.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Nom complet</th>
                  <th>Téléphone</th>
                  <th>Date de naissance</th>
                  <th>Genre</th>
                  <th>Visites</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((patient) => (
                  <tr key={patient.id}>
                    <td><strong>{patient.full_name}</strong></td>
                    <td>{patient.phone}</td>
                    <td>{patient.date_of_birth || '—'}</td>
                    <td>
                      {patient.gender === 'M'
                        ? 'Homme'
                        : patient.gender === 'F'
                        ? 'Femme'
                        : patient.gender === 'autre'
                        ? 'Autre'
                        : '—'}
                    </td>
                    <td>{patient.tickets_count ?? 0}</td>
                    <td>
                      <div className="row-actions">
                        <Link to={`/patients/${patient.id}`} className="btn btn-ghost btn-sm">
                          Détails
                        </Link>
                        {canManage && (
                          <Link
                            to={`/patients/${patient.id}/edit`}
                            className="btn btn-secondary btn-sm"
                          >
                            Modifier
                          </Link>
                        )}
                        {isAdmin && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(patient)}
                          >
                            Supprimer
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
      </div>
    </div>
  );
}
