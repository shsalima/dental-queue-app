import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api';

const ROLE_LABELS = {
  admin: 'Administrateur',
  receptionist: 'Réceptionniste',
  dentist: 'Dentiste',
};

const EMPTY_USER = {
  name: '',
  email: '',
  password: '',
  role: 'receptionist',
  is_active: true,
};

export default function StaffPage() {
  const { user: currentUser } = useSelector((state) => state.auth);
  const [users, setUsers] = useState([]);
  const [userForm, setUserForm] = useState(EMPTY_USER);
  const [editingId, setEditingId] = useState(null);
  const [settings, setSettings] = useState({
    clinic_name: '',
    phone: '',
    address: '',
    opening_hours: '',
    ticket_prefix: 'D',
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [usersRes, settingsRes] = await Promise.all([
        api.get('/users'),
        api.get('/settings'),
      ]);
      setUsers(usersRes.data);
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

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      if (editingId) {
        await api.put(`/users/${editingId}`, userForm);
        setMessage('Compte mis à jour avec succès.');
      } else {
        await api.post('/users', userForm);
        setMessage('Nouveau membre ajouté avec succès.');
      }
      setUserForm(EMPTY_USER);
      setEditingId(null);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l’enregistrement.');
    }
  };

  const handleEditUser = (u) => {
    setEditingId(u.id);
    setUserForm({
      name: u.name,
      email: u.email,
      password: '',
      role: u.role,
      is_active: Boolean(u.is_active),
    });
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Supprimer le compte de ${u.name} ?`)) return;
    setError('');
    setMessage('');
    try {
      await api.delete(`/users/${u.id}`);
      setMessage('Compte supprimé.');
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
      const { data } = await api.put('/settings', settings);
      setSettings(data);
      setMessage('Paramètres du cabinet enregistrés.');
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
          <h1>Équipe & Paramètres</h1>
          <p className="page-subtitle">Gestion des comptes utilisateurs et informations du cabinet</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="dashboard-grid">
        <section className="card">
          <h2>{editingId ? 'Modifier un membre' : 'Ajouter un membre'}</h2>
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
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="staff-password">
                  Mot de passe {editingId ? '(optionnel)' : '*'}
                </label>
                <input
                  id="staff-password"
                  type="password"
                  value={userForm.password}
                  onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))}
                  required={!editingId}
                  minLength={6}
                />
              </div>
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={userForm.is_active}
                onChange={(e) => setUserForm((p) => ({ ...p, is_active: e.target.checked }))}
              />
              <span>Compte actif</span>
            </label>

            <div className="form-actions">
              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingId(null);
                    setUserForm(EMPTY_USER);
                  }}
                >
                  Annuler
                </button>
              )}
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Mettre à jour' : 'Créer le compte'}
              </button>
            </div>
          </form>
        </section>

        <section className="card">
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
      </div>

      <section className="card">
        <h2>Membres de l’équipe ({users.length})</h2>
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>E-mail</th>
                <th>Rôle</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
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
                        onClick={() => handleEditUser(u)}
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
  );
}
