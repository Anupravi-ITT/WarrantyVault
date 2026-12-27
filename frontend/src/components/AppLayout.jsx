import { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout({
  activePage,
  pageTitle,
  breadcrumb = '',
  reminderAlertCount = 0,
  onNavigate,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="app-main">
        <Topbar
          pageTitle={pageTitle}
          breadcrumb={breadcrumb}
          reminderAlertCount={reminderAlertCount}
          onOpenReminders={() => onNavigate('reminders')}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        />

        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}
