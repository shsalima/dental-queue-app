import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearAuthError, loginUser } from '../store/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, loading, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (token) {
      navigate('/', { replace: true });
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearAuthError());
    const result = await dispatch(loginUser({ email, password }));
    if (loginUser.fulfilled.match(result)) {
      navigate('/', { replace: true });
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="brand-mark brand-mark-lg" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7 3C4.8 3 3 4.8 3 7c0 3.2 1.8 5.2 2.4 8.5.4 2.1.8 4.5 2.1 4.5 1.1 0 1.6-1.8 2.2-3.5.5-1.3 1.1-2 2.3-2s1.8.7 2.3 2c.6 1.7 1.1 3.5 2.2 3.5 1.3 0 1.7-2.4 2.1-4.5C19.2 12.2 21 10.2 21 7c0-2.2-1.8-4-4-4-1.7 0-3.1.9-5 .9S8.7 3 7 3Z" />
            </svg>
          </div>
          <h1>Cabinet Dentaire</h1>
          <p>Connectez-vous pour gérer la file d’attente et les consultations.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="email">Adresse e-mail</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ex. accueil@clinique.fr"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Connexion en cours...' : 'Se connecter'}
          </button>
        </form>

        <div className="login-demo-box">
          <div className="demo-title">Comptes de démonstration</div>
          <div className="demo-row">
            <span>Administrateur :</span>
            <code>admin@clinique.fr / password123</code>
          </div>
          <div className="demo-row">
            <span>Réceptionniste :</span>
            <code>accueil@clinique.fr / password123</code>
          </div>
          <div className="demo-row">
            <span>Dentiste :</span>
            <code>dentiste@clinique.fr / password123</code>
          </div>
        </div>
      </div>
    </div>
  );
}
