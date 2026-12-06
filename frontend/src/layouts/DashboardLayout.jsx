import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { logoutUser } from '../store/authSlice';

const ROLE_LABELS = {
  admin: 'Administrateur',
  receptionist: 'Réceptionniste',
  dentist: 'Dentiste',
  patient: 'Patient',
};

export default function DashboardLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { clinicName } = useSelector((state) => state.queue);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login', { replace: true });
  };

  const isPatient = user?.role === 'patient';

  const navItems = isPatient
    ? [
        { to: '/', label: 'Mon espace', end: true },
        { to: '/queue', label: 'Mes tickets' },
        { to: '/consultations', label: 'Mes consultations' },
      ]
    : [
        { to: '/', label: 'Tableau de bord', end: true },
        { to: '/queue', label: 'File d’attente' },
        { to: '/consultations', label: 'Consultations du jour' },
        { to: '/patients', label: 'Patients' },
        { to: '/statistics', label: 'Statistiques' },
      ];

  if (user?.role === 'admin') {
    navItems.push({ to: '/staff', label: 'Administration' });
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7 3C4.8 3 3 4.8 3 7c0 3.2 1.8 5.2 2.4 8.5.4 2.1.8 4.5 2.1 4.5 1.1 0 1.6-1.8 2.2-3.5.5-1.3 1.1-2 2.3-2s1.8.7 2.3 2c.6 1.7 1.1 3.5 2.2 3.5 1.3 0 1.7-2.4 2.1-4.5C19.2 12.2 21 10.2 21 7c0-2.2-1.8-4-4-4-1.7 0-3.1.9-5 .9S8.7 3 7 3Z" />
            </svg>
          </div>
          <div>
            <div className="brand-title">{clinicName || 'Cabinet Dentaire'}</div>
            <div className="brand-subtitle">Gestion de file d’attente</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-summary">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{ROLE_LABELS[user?.role] || user?.role}</div>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-full"
            onClick={handleLogout}
          >
            Déconnexion
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="main-wrapper">
        <header className="topbar">
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Ouvrir le menu"
          >
            ☰
          </button>
          <div className="topbar-clinic">{clinicName || 'Cabinet Dentaire'}</div>
          <div className="topbar-user">
            <span>{user?.name}</span>
            <span className="role-pill">{ROLE_LABELS[user?.role] || user?.role}</span>
          </div>
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
