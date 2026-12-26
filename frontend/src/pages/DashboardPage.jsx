import { useEffect, useState } from 'react';
import { fetchDashboardSummary } from '../api/dashboard';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import {
  formatCurrency,
  formatDate,
  formatDaysRemaining,
  getWarrantyStatusLabel,
} from '../utils/formatters';

export default function DashboardPage({
  onOpenProducts,
  onOpenReminders,
  onSelectProduct,
}) {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchDashboardSummary()
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="card">
        <p className="muted">Loading your WarrantyVault dashboard...</p>
      </div>
    );
  }

  const metrics = summary?.metrics || {
    total_products: 0,
    total_purchase_value: 0,
    active_warranties: 0,
    expiring_soon_warranties: 0,
    expired_warranties: 0,
    due_this_week_count: 0,
    overdue_count: 0,
  };

  const kpiCards = [
    { label: 'Total Products', value: metrics.total_products },
    { label: 'Purchase Value', value: formatCurrency(metrics.total_purchase_value) },
    { label: 'Active Warranties', value: metrics.active_warranties },
    { label: 'Expiring Soon', value: metrics.expiring_soon_warranties },
    { label: 'Expired Warranties', value: metrics.expired_warranties },
  ];

  const upcomingExpiries = summary?.upcoming_expiries || [];
  const recentRepairs = summary?.recent_repairs || [];

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Welcome back, {user.name}</h1>
          <p className="muted">
            Quick overview of your registered products, warranty coverage, and recent repairs.
          </p>
        </div>

        <div className="actions-cell">
          <button type="button" className="btn-primary" onClick={onOpenProducts}>
            Manage Products
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {(metrics.due_this_week_count > 0 || metrics.overdue_count > 0) && (
        <div className="reminder-banner">
          <div>
            <strong>Expiry Attention Needed:</strong>{' '}
            {metrics.due_this_week_count} due this week · {metrics.overdue_count} overdue
          </div>
          <button type="button" className="btn-secondary btn-sm" onClick={onOpenReminders}>
            View Reminders
          </button>
        </div>
      )}

      <section className="kpi-grid">
        {kpiCards.map((card) => (
          <div key={card.label} className="kpi-card">
            <span className="kpi-label">{card.label}</span>
            <strong className="kpi-value">{card.value}</strong>
          </div>
        ))}
      </section>

      <div className="two-col-grid">
        <section className="card">
          <div className="section-header">
            <div>
              <h2>Upcoming Expiries</h2>
              <p className="muted">Warranties expiring within the next 30 days.</p>
            </div>
            <button type="button" className="link-btn" onClick={onOpenReminders}>
              All Reminders &rarr;
            </button>
          </div>

          {upcomingExpiries.length === 0 ? (
            <div className="empty-state">
              <h3>No upcoming expiries</h3>
              <p className="muted">
                No warranties are expiring within the next 30 days.
              </p>
            </div>
          ) : (
            <div className="warranty-list">
              {upcomingExpiries.map((item) => (
                <article key={item.warranty_id} className="warranty-card">
                  <div className="warranty-card-main">
                    <div className="title-row">
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => onSelectProduct(item.product_id)}
                      >
                        {item.product_name}
                      </button>
                      <StatusBadge
                        variant={item.status}
                        label={getWarrantyStatusLabel(item.status)}
                      />
                    </div>
                    <p className="muted">
                      {item.warranty_type} · {item.provider} ·{' '}
                      {formatDaysRemaining(item.status, item.days_remaining)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="section-header">
            <div>
              <h2>Recently Repaired Products</h2>
              <p className="muted">Latest maintenance and repair activity.</p>
            </div>
          </div>

          {recentRepairs.length === 0 ? (
            <div className="empty-state">
              <h3>No service records yet</h3>
              <p className="muted">
                Service and repair records you log will appear here.
              </p>
            </div>
          ) : (
            <div className="warranty-list">
              {recentRepairs.map((repair) => (
                <article key={repair.id} className="warranty-card">
                  <div className="warranty-card-main">
                    <div className="title-row">
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => onSelectProduct(repair.product_id)}
                      >
                        {repair.product_name}
                      </button>
                      <StatusBadge
                        variant={repair.cost > 0 ? 'warning' : 'active'}
                        label={formatCurrency(repair.cost)}
                      />
                    </div>
                    <p className="muted">
                      {formatDate(repair.service_date)} · {repair.provider}
                    </p>
                    <p className="warranty-coverage">{repair.issue_description}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
