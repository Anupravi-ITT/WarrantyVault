import { useAuth } from '../context/AuthContext';

export default function Navbar({ activePage, onNavigate }) {
  const { user, isAdmin, logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'products', label: 'Products' },
    { id: 'reminders', label: 'Reminders' },
    { id: 'cost-analysis', label: 'Cost Analysis' },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin Panel' }] : []),
  ];

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onNavigate('dashboard')}
        >
          WarrantyVault
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-tab ${activePage === item.id ? 'nav-tab-active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="topbar-right">
        <span className="user-badge">
          {user.name} <span className="role-tag">{user.role}</span>
        </span>
        <button type="button" className="btn-secondary" onClick={logout}>
          Sign Out
        </button>
      </div>
    </header>
  );
}
