import { Bell, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import SecondaryButton from './SecondaryButton';

function getInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Topbar({
  pageTitle,
  breadcrumb = '',
  reminderAlertCount = 0,
  onOpenReminders,
  onToggleMobileMenu,
}) {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <div className="topbar-title-group">
          <h2 className="topbar-title">{pageTitle}</h2>
          {breadcrumb && <span className="topbar-breadcrumb">/ {breadcrumb}</span>}
        </div>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="topbar-bell-btn"
          onClick={onOpenReminders}
          title={
            reminderAlertCount > 0
              ? `${reminderAlertCount} warranty reminder(s) need attention`
              : 'View expiry reminders'
          }
          aria-label="View expiry reminders"
        >
          <Bell size={17} />
          {reminderAlertCount > 0 && <span className="topbar-bell-dot" aria-hidden="true" />}
        </button>

        <div className="user-pill">
          <span className="user-avatar" aria-hidden="true">
            {getInitials(user?.name)}
          </span>
          <div className="user-meta">
            <span className="user-name">{user?.name}</span>
            <span className="user-role">{user?.role}</span>
          </div>
        </div>

        <SecondaryButton size="sm" onClick={logout}>
          <LogOut size={14} />
          Sign Out
        </SecondaryButton>
      </div>
    </header>
  );
}
