import { useEffect, useState } from 'react';
import { fetchReminders } from '../api/dashboard';
import StatusBadge from '../components/StatusBadge';
import {
  formatDate,
  formatDaysRemaining,
  getWarrantyStatusLabel,
} from '../utils/formatters';

function ReminderSection({
  title,
  subtitle,
  items,
  emptyTitle,
  emptySubtitle,
  onSelectProduct,
}) {
  return (
    <section className="card">
      <div className="section-header">
        <div>
          <h2>
            {title} ({items.length})
          </h2>
          <p className="muted">{subtitle}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <h3>{emptyTitle}</h3>
          <p className="muted">{emptySubtitle}</p>
        </div>
      ) : (
        <div className="warranty-list">
          {items.map((item) => (
            <article key={item.warranty_id} className="warranty-card">
              <div className="warranty-card-main">
                <div className="title-row">
                  <h3>{item.product_name}</h3>
                  <StatusBadge
                    variant={item.status}
                    label={getWarrantyStatusLabel(item.status)}
                  />
                </div>
                <p className="muted">
                  {item.brand} · {item.category_name} · {item.warranty_type} ({item.provider})
                </p>
                <p className="warranty-coverage">
                  Expiry: <strong>{formatDate(item.expiry_date)}</strong> ·{' '}
                  {formatDaysRemaining(item.status, item.days_remaining)}
                </p>
              </div>

              <div className="actions-cell">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => onSelectProduct(item.product_id)}
                >
                  Open Product
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function RemindersPage({ onSelectProduct }) {
  const [dueThisWeek, setDueThisWeek] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchReminders()
      .then((data) => {
        if (!active) return;
        setDueThisWeek(data.due_this_week || []);
        setOverdue(data.overdue || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load reminders.');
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
        <p className="muted">Loading expiry reminders...</p>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Expiry Reminders</h1>
          <p className="muted">
            Separate tracking for warranties expiring within 7 days and already overdue warranties.
          </p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <ReminderSection
        title="Due This Week"
        subtitle="Warranties expiring today or within the next 7 days."
        items={dueThisWeek}
        emptyTitle="Nothing due this week"
        emptySubtitle="No active product warranties expire within the next 7 days."
        onSelectProduct={onSelectProduct}
      />

      <ReminderSection
        title="Overdue"
        subtitle="Warranties whose coverage period has already passed."
        items={overdue}
        emptyTitle="No overdue warranties"
        emptySubtitle="You have no expired warranties on active products."
        onSelectProduct={onSelectProduct}
      />
    </div>
  );
}
