import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clinicApi } from '../services/api';
import { fetchDashboard } from '../store/queueSlice';

const ROLE_LABELS = {
  admin: 'Administrateur',
  receptionist: 'Réceptionniste',
  dentist: 'Dentiste',
  patient: 'Patient',
};

const EMPTY_USER = {
  name: '',
  email: '',
  password: '',
  role: 'receptionist',
  phone: '',
  is_active: true,
};

const EMPTY_SERVICE = {
  name: '',
  description: '',
  duration_minutes: 30,
  price: 300,
  is_active: true,
};

const EMPTY_GUICHET = {
  name: '',
  code: '',
  receptionist_id: '',
  is_open: true,
};

export default function StaffPage() {
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [guichets, setGuichets] = useState([]);
  const [settings, setSettings] = useState({
    clinic_name: '',
    phone: '',
    address: '',
    opening_hours: '',
    ticket_prefix: 'D',
  });

  const [userForm, setUserForm] = useState(EMPTY_USER);
  const [editingUserId, setEditingUserId] = useState(null);

  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE);
  const [editingServiceId, setEditingServiceId] = useState(null);

  const [guichetForm, setGuichetForm] = useState(EMPTY_GUICHET);
  const [editingGuichetId, setEditingGuichetId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [usersRes, servicesRes, guichetsRes, settingsRes] = await Promise.all([
        clinicApi.get('/users'),
        clinicApi.get('/services'),
        clinicApi.get('/guichets'),
        clinicApi.get('/settings'),
      ]);
      setUsers(usersRes.data);
      setServices(servicesRes.data);
      setGuichets(guichetsRes.data);
      setSettings(settingsRes.data);
    } catch {
      setError('Erreur lors du chargement des données d’administration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const receptionists = users.filter((u) => u.role === 'receptionist' && u.is_active);

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (editingUserId) {
        await clinicApi.put(`/users/${editingUserId}`, userForm);
        setMessage('Compte mis à jour avec succès.');
      } else {
        await clinicApi.post('/users', userForm);
        setMessage('Nouvel utilisateur créé avec succès.');
      }
      setUserForm(EMPTY_USER);
      setEditingUserId(null);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l’enregistrement.');
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Supprimer le compte de ${u.name} ?`)) return;
    setError('');
    setMessage('');
    try {
      await clinicApi.delete(`/users/${u.id}`);
      setMessage('Compte supprimé.');
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression impossible.');
    }
  };

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const payload = {
        ...serviceForm,
        duration_minutes: Number(serviceForm.duration_minutes),
        price: Number(serviceForm.price),
      };
      if (editingServiceId) {
        await clinicApi.put(`/services/${editingServiceId}`, payload);
        setMessage('Service dentaire mis à jour.');
      } else {
        await clinicApi.post('/services', payload);
        setMessage('Service dentaire ajouté.');
      }
      setServiceForm(EMPTY_SERVICE);
      setEditingServiceId(null);
      await loadAll();
      dispatch(fetchDashboard());
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l’enregistrement du service.');
    }
  };

  const handleDeleteService = async (s) => {
    if (!window.confirm(`Supprimer le service "${s.name}" ?`)) return;
    setError('');
    setMessage('');
    try {
      await clinicApi.delete(`/services/${s.id}`);
      setMessage('Service supprimé.');
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression impossible.');
    }
  };

  const handleGuichetSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const payload = {
        ...guichetForm,
        receptionist_id: guichetForm.receptionist_id ? Number(guichetForm.receptionist_id) : null,
      };
      if (editingGuichetId) {
        await clinicApi.put(`/guichets/${editingGuichetId}`, payload);
        setMessage('Guichet mis à jour.');
      } else {
        await clinicApi.post('/guichets', payload);
        setMessage('Guichet créé.');
      }
      setGuichetForm(EMPTY_GUICHET);
      setEditingGuichetId(null);
      await loadAll();
      dispatch(fetchDashboard());
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l’enregistrement du guichet.');
    }
  };

  const handleDeleteGuichet = async (g) => {
    if (!window.confirm(`Supprimer le guichet "${g.name}" ?`)) return;
    setError('');
    setMessage('');
    try {
      await clinicApi.delete(`/guichets/${g.id}`);
      setMessage('Guichet supprimé.');
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression impossible.');
    }
  };

  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await clinicApi.put('/settings', settings);
      setSettings(data);
      setMessage('Paramètres du cabinet enregistrés.');
      dispatch(fetchDashboard());
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde.');
    }
  };

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Administration du cabinet</h1>
          <p className="page-subtitle">Utilisateurs, services dentaires, guichets et paramètres</p>
        </div>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'users' ? 'tab-btn-active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Utilisateurs ({users.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'services' ? 'tab-btn-active' : ''}`}
          onClick={() => setActiveTab('services')}
        >
          Services dentaires ({services.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'guichets' ? 'tab-btn-active' : ''}`}
          onClick={() => setActiveTab('guichets')}
        >
          Guichets ({guichets.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'settings' ? 'tab-btn-active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          Paramètres
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {activeTab === 'users' && (
        <div className="dashboard-grid">
          <section className="card">
            <h2>{editingUserId ? 'Modifier un utilisateur' : 'Ajouter un utilisateur'}</h2>
            <form onSubmit={handleUserSubmit} className="form-stack">
              <div className="form-group">
                <label htmlFor="staff-name">Nom complet *</label>
                <input
                  id="staff-name"
                  type="text"
                  value={userForm.name}
                  onChange={(e) => setUserForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="staff-email">E-mail *</label>
                <input
                  id="staff-email"
                  type="email"
                  value={userForm.email}
                  onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="staff-role">Rôle *</label>
                  <select
                    id="staff-role"
                    value={userForm.role}
                    onChange={(e) => setUserForm((p) => ({ ...p, role: e.target.value }))}
                  >
                    <option value="receptionist">Réceptionniste</option>
                    <option value="dentist">Dentiste</option>
                    <option value="admin">Administrateur</option>
                    <option value="patient">Patient</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="staff-password">
                    Mot de passe {editingUserId ? '(optionnel)' : '*'}
                  </label>
                  <input
                    id="staff-password"
                    type="password"
                    value={userForm.password}
                    onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))}
                    required={!editingUserId}
                    minLength={6}
                  />
                </div>
              </div>

              {userForm.role === 'patient' && !editingUserId && (
                <div className="form-group">
                  <label htmlFor="staff-phone">Téléphone du patient</label>
                  <input
                    id="staff-phone"
                    type="text"
                    value={userForm.phone}
                    onChange={(e) => setUserForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="06 00 00 00 00"
                  />
                </div>
              )}

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={userForm.is_active}
                  onChange={(e) => setUserForm((p) => ({ ...p, is_active: e.target.checked }))}
                />
                <span>Compte actif</span>
              </label>

              <div className="form-actions">
                {editingUserId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setEditingUserId(null);
                      setUserForm(EMPTY_USER);
                    }}
                  >
                    Annuler
                  </button>
                )}
                <button type="submit" className="btn btn-primary">
                  {editingUserId ? 'Mettre à jour' : 'Créer le compte'}
                </button>
              </div>
            </form>
          </section>

          <section className="card">
            <h2>Liste des utilisateurs ({users.length})</h2>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Rôle</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.name}</strong>
                        <div className="muted" style={{ fontSize: '0.78rem' }}>{u.email}</div>
                      </td>
                      <td>{ROLE_LABELS[u.role] || u.role}</td>
                      <td>
                        <span className={`badge ${u.is_active ? 'badge-completed' : 'badge-cancelled'}`}>
                          {u.is_active ? 'Actif' : 'Inactif'}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setEditingUserId(u.id);
                              setUserForm({
                                name: u.name,
                                email: u.email,
                                password: '',
                                role: u.role,
                                phone: '',
                                is_active: Boolean(u.is_active),
                              });
                            }}
                          >
                            Modifier
                          </button>
                          {u.id !== currentUser?.id && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteUser(u)}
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
          </section>
        </div>
      )}

      {activeTab === 'services' && (
        <div className="dashboard-grid">
          <section className="card">
            <h2>{editingServiceId ? 'Modifier le service' : 'Ajouter un service dentaire'}</h2>
            <form onSubmit={handleServiceSubmit} className="form-stack">
              <div className="form-group">
                <label htmlFor="svc-name">Nom du service *</label>
                <input
                  id="svc-name"
                  type="text"
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="svc-duration">Durée (minutes) *</label>
                  <input
                    id="svc-duration"
                    type="text"
                    value={serviceForm.duration_minutes}
                    onChange={(e) => setServiceForm((p) => ({ ...p, duration_minutes: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="svc-price">Tarif (MAD / €) *</label>
                  <input
                    id="svc-price"
                    type="text"
                    value={serviceForm.price}
                    onChange={(e) => setServiceForm((p) => ({ ...p, price: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="svc-desc">Description</label>
                <textarea
                  id="svc-desc"
                  rows="2"
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={serviceForm.is_active}
                  onChange={(e) => setServiceForm((p) => ({ ...p, is_active: e.target.checked }))}
                />
                <span>Service actif</span>
              </label>

              <div className="form-actions">
                {editingServiceId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setEditingServiceId(null);
                      setServiceForm(EMPTY_SERVICE);
                    }}
                  >
                    Annuler
                  </button>
                )}
                <button type="submit" className="btn btn-primary">
                  {editingServiceId ? 'Mettre à jour' : 'Ajouter le service'}
                </button>
              </div>
            </form>
          </section>

          <section className="card">
            <h2>Services dentaires ({services.length})</h2>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Durée</th>
                    <th>Tarif</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.name}</strong></td>
                      <td>{s.duration_minutes} min</td>
                      <td>{s.price}</td>
                      <td>
                        <span className={`badge ${s.is_active ? 'badge-completed' : 'badge-cancelled'}`}>
                          {s.is_active ? 'Actif' : 'Inactif'}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setEditingServiceId(s.id);
                              setServiceForm({
                                name: s.name,
                                description: s.description || '',
                                duration_minutes: s.duration_minutes,
                                price: s.price,
                                is_active: Boolean(s.is_active),
                              });
                            }}
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteService(s)}
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'guichets' && (
        <div className="dashboard-grid">
          <section className="card">
            <h2>{editingGuichetId ? 'Modifier le guichet' : 'Ajouter un guichet'}</h2>
            <form onSubmit={handleGuichetSubmit} className="form-stack">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="g-code">Code *</label>
                  <input
                    id="g-code"
                    type="text"
                    placeholder="ex. G-03"
                    value={guichetForm.code}
                    onChange={(e) => setGuichetForm((p) => ({ ...p, code: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="g-name">Nom du guichet *</label>
                  <input
                    id="g-name"
                    type="text"
                    placeholder="ex. Accueil principal"
                    value={guichetForm.name}
                    onChange={(e) => setGuichetForm((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="g-rec">Réceptionniste assigné</label>
                <select
                  id="g-rec"
                  value={guichetForm.receptionist_id}
                  onChange={(e) => setGuichetForm((p) => ({ ...p, receptionist_id: e.target.value }))}
                >
                  <option value="">Non assigné</option>
                  {receptionists.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={guichetForm.is_open}
                  onChange={(e) => setGuichetForm((p) => ({ ...p, is_open: e.target.checked }))}
                />
                <span>Guichet ouvert</span>
              </label>

              <div className="form-actions">
                {editingGuichetId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setEditingGuichetId(null);
                      setGuichetForm(EMPTY_GUICHET);
                    }}
                  >
                    Annuler
                  </button>
                )}
                <button type="submit" className="btn btn-primary">
                  {editingGuichetId ? 'Mettre à jour' : 'Créer le guichet'}
                </button>
              </div>
            </form>
          </section>

          <section className="card">
            <h2>Guichets d’accueil ({guichets.length})</h2>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Nom</th>
                    <th>Réceptionniste</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {guichets.map((g) => (
                    <tr key={g.id}>
                      <td><strong>{g.code}</strong></td>
                      <td>{g.name}</td>
                      <td>{g.receptionist?.name || '—'}</td>
                      <td>
                        <span className={`badge ${g.is_open ? 'badge-completed' : 'badge-cancelled'}`}>
                          {g.is_open ? 'Ouvert' : 'Fermé'}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setEditingGuichetId(g.id);
                              setGuichetForm({
                                name: g.name,
                                code: g.code,
                                receptionist_id: g.receptionist_id ? String(g.receptionist_id) : '',
                                is_open: Boolean(g.is_open),
                              });
                            }}
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteGuichet(g)}
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'settings' && (
        <section className="card" style={{ maxWidth: '640px' }}>
          <h2>Paramètres du cabinet</h2>
          <form onSubmit={handleSettingsSubmit} className="form-stack">
            <div className="form-group">
              <label htmlFor="clinic_name">Nom du cabinet *</label>
              <input
                id="clinic_name"
                type="text"
                value={settings.clinic_name || ''}
                onChange={(e) => setSettings((p) => ({ ...p, clinic_name: e.target.value }))}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="clinic_phone">Téléphone</label>
                <input
                  id="clinic_phone"
                  type="text"
                  value={settings.phone || ''}
                  onChange={(e) => setSettings((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label htmlFor="ticket_prefix">Préfixe des tickets *</label>
                <input
                  id="ticket_prefix"
                  type="text"
                  maxLength={5}
                  value={settings.ticket_prefix || 'D'}
                  onChange={(e) => setSettings((p) => ({ ...p, ticket_prefix: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="clinic_address">Adresse</label>
              <input
                id="clinic_address"
                type="text"
                value={settings.address || ''}
                onChange={(e) => setSettings((p) => ({ ...p, address: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label htmlFor="opening_hours">Horaires d’ouverture</label>
              <input
                id="opening_hours"
                type="text"
                value={settings.opening_hours || ''}
                onChange={(e) => setSettings((p) => ({ ...p, opening_hours: e.target.value }))}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Enregistrer les paramètres
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
