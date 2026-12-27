import {
  BarChart3,
  Bell,
  LayoutDashboard,
  Package,
  Shield,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';

export default function Sidebar({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}) {
  const { isAdmin } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'reminders', label: 'Reminders', icon: Bell },
    { id: 'cost-analysis', label: 'Cost Analysis', icon: BarChart3 },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin', icon: Users }] : []),
  ];

  function handleSelect(pageId) {
    onNavigate(pageId);
    onCloseMobile();
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`} aria-label="Sidebar">
        <div>
          <button
            type="button"
            className="sidebar-brand"
            onClick={() => handleSelect('dashboard')}
          >
            <span className="sidebar-logo-mark" aria-hidden="true">
              <ShieldCheck size={19} />
            </span>
            <span className="sidebar-brand-name">WarrantyVault</span>
          </button>

          <nav className="sidebar-nav" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
                  onClick={() => handleSelect(item.id)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-footer-icon" aria-hidden="true">
            <Shield size={16} />
          </div>
          <p className="sidebar-footer-text">
            Keep your products, warranties and service records in one place.
          </p>
        </div>
      </aside>
    </>
  );
}
