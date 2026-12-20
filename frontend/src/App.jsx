import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import './App.css';

function AppShell() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [authMode, setAuthMode] = useState('login');

  if (loading) {
    return (
      <div className="center-screen">
        <p className="muted">Loading WarrantyVault...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="center-screen">
        {authMode === 'login' ? (
          <LoginPage onSwitchToRegister={() => setAuthMode('register')} />
        ) : (
          <RegisterPage onSwitchToLogin={() => setAuthMode('login')} />
        )}
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">WarrantyVault</div>
        <div className="topbar-right">
          <span className="user-badge">
            {user.name} ({user.role})
          </span>
          <button type="button" className="btn-secondary" onClick={logout}>
            Sign Out
          </button>
        </div>
      </header>

      <main className="main-content">
        <div className="card">
          <h2>Welcome, {user.name}</h2>
          <p className="muted">
            You are signed in as <strong>{user.email}</strong>.
          </p>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
