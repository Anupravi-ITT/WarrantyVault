import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Package,
  Plus,
  ShieldCheck,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchDashboardSummary } from '../api/dashboard';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/useAuth';
import {
  formatCurrency,
  formatDate,
  formatDaysRemaining,
  getWarrantyStatusLabel,
} from '../utils/formatters';

export default function DashboardPage({
  onOpenProducts,
  onOpenReminders,
  onOpenCostAnalysis,
  onSelectProduct,
  onAlertCountLoaded,
}) {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchDashboardSummary()
      .then((data) => {
        if (!active) return;
        setSummary(data);
        const totalAlerts =
          (data?.metrics?.due_this_week_count || 0) + (data?.metrics?.overdue_count || 0);
        onAlertCountLoaded?.(totalAlerts);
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
  }, [onAlertCountLoaded]);

  if (loading) {
    return <LoadingState message="Loading your WarrantyVault dashboard..." />;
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

  const upcomingExpiries = summary?.upcoming_expiries || [];
  const recentRepairs = summary?.recent_repairs || [];

  return (
    <div className="page-stack">
      <PageHeader
        title={`Welcome back, ${user.name}`}
        subtitle="Quick overview of your registered products, warranty coverage, and recent repairs."
        actions={
          <PrimaryButton onClick={onOpenProducts}>
            <Plus size={15} />
            Manage Products
          </PrimaryButton>
        }
      />

      {error && (
        <div className="alert-error" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {(metrics.due_this_week_count > 0 || metrics.overdue_count > 0) && (
        <div className="reminder-banner">
          <div className="reminder-banner-left">
            <CalendarClock size={17} />
            <span>
              <strong>Expiry Attention Needed:</strong> {metrics.due_this_week_count} due this week ·{' '}
              {metrics.overdue_count} overdue
            </span>
          </div>
          <SecondaryButton size="sm" onClick={onOpenReminders}>
            View Reminders
            <ArrowRight size={13} />
          </SecondaryButton>
        </div>
      )}

      <section className="kpi-grid">
        <StatCard
          icon={<Package size={19} />}
          label="Total Products"
          value={metrics.total_products}
          tone="indigo"
        />
        <StatCard
          icon={<Wallet size={19} />}
          label="Purchase Value"
          value={formatCurrency(metrics.total_purchase_value)}
          tone="indigo"
        />
        <StatCard
          icon={<ShieldCheck size={19} />}
          label="Active Warranties"
          value={metrics.active_warranties}
          tone="success"
        />
        <StatCard
          icon={<CalendarClock size={19} />}
          label="Expiring Soon"
          value={metrics.expiring_soon_warranties}
          tone="warning"
        />
        <StatCard
          icon={<AlertTriangle size={19} />}
          label="Expired Warranties"
          value={metrics.expired_warranties}
          tone="danger"
        />
      </section>

      <div className="two-col-grid">
        <section className="card">
          <div className="section-header">
            <div>
              <h2 className="section-heading">Upcoming Expiries</h2>
              <p className="muted">Warranties expiring within the next 30 days.</p>
            </div>
            <button type="button" className="link-btn" onClick={onOpenReminders}>
              See All
              <ArrowRight size={14} />
            </button>
          </div>

          {upcomingExpiries.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 size={18} />}
              title="No upcoming expiries"
              description="No warranties are expiring within the next 30 days."
            />
          ) : (
            <div className="item-list">
              {upcomingExpiries.map((item) => (
                <article
                  key={item.warranty_id}
                  className="list-card list-card-clickable"
                  onClick={() => onSelectProduct(item.product_id)}
                >
                  <div className="list-card-main">
                    <div className="title-row">
                      <span className="card-title-sm">{item.product_name}</span>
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
              <h2 className="section-heading">Recently Repaired Products</h2>
              <p className="muted">Latest maintenance and repair activity.</p>
            </div>
            <button type="button" className="link-btn" onClick={onOpenCostAnalysis}>
              Cost Analysis
              <ArrowRight size={14} />
            </button>
          </div>

          {recentRepairs.length === 0 ? (
            <EmptyState
              icon={<Wrench size={18} />}
              title="No service records yet"
              description="Service and repair records you log will appear here."
            />
          ) : (
            <div className="item-list">
              {recentRepairs.map((repair) => (
                <article
                  key={repair.id}
                  className="list-card list-card-clickable"
                  onClick={() => onSelectProduct(repair.product_id)}
                >
                  <div className="list-card-main">
                    <div className="title-row">
                      <span className="card-title-sm">{repair.product_name}</span>
                      <StatusBadge
                        variant={repair.cost > 0 ? 'warning' : 'active'}
                        label={formatCurrency(repair.cost)}
                      />
                    </div>
                    <p className="muted">
                      {formatDate(repair.service_date)} · {repair.provider}
                    </p>
                    <p className="card-body-text">{repair.issue_description}</p>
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
