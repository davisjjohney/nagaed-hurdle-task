import { useState } from 'react';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('jwt_token') || '');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('auth_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [view, setView] = useState(() => (localStorage.getItem('jwt_token') ? 'dashboard' : 'login'));

  const handleLoginSuccess = (newToken, userData) => {
    localStorage.setItem('jwt_token', newToken);
    localStorage.setItem('auth_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    setView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('auth_user');
    setToken('');
    setUser(null);
    setView('login');
  };

  return (
    <div className="app-wrapper">
      <header className="navbar">
        <div className="brand">
          NagaEd <span>Portal</span>
        </div>
        {!token && (
          <nav className="nav-tabs">
            <button
              type="button"
              className={`tab-btn ${view === 'login' ? 'active' : ''}`}
              onClick={() => setView('login')}
            >
              Login
            </button>
            <button
              type="button"
              className={`tab-btn ${view === 'register' ? 'active' : ''}`}
              onClick={() => setView('register')}
            >
              Register
            </button>
          </nav>
        )}
      </header>

      <main className="main-content">
        {token && user ? (
          <Dashboard token={token} user={user} onLogout={handleLogout} />
        ) : view === 'register' ? (
          <Register onSuccessNavigateToLogin={() => setView('login')} />
        ) : (
          <Login onLoginSuccess={handleLoginSuccess} />
        )}
      </main>
    </div>
  );
}
