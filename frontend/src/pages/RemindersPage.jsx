import { AlertCircle, AlertTriangle, CalendarClock, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchReminders } from '../api/dashboard';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import ReminderCard from '../components/ReminderCard';

function ReminderPanel({
  title,
  subtitle,
  icon,
  panelClass,
  tone,
  items,
  emptyTitle,
  emptyDescription,
  onSelectProduct,
}) {
  return (
    <section className={`card ${panelClass}`}>
      <div className="section-header">
        <div>
          <div className="title-row">
            {icon}
            <h2 className="section-heading">
              {title} ({items.length})
            </h2>
          </div>
          <p className="muted">{subtitle}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 size={18} />}
          title={emptyTitle}
          description={emptyDescription}
        />
      ) : (
        <div className="item-list">
          {items.map((item) => (
            <ReminderCard
              key={item.warranty_id}
              item={item}
              tone={tone}
              onOpenProduct={onSelectProduct}
            />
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
    return <LoadingState message="Loading expiry reminders..." />;
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Expiry Reminders"
        subtitle="Separate tracking for warranties expiring within 7 days and already overdue warranties."
      />

      {error && (
        <div className="alert-error" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="two-col-grid">
        <ReminderPanel
          title="Due This Week"
          subtitle="Warranties expiring today or within the next 7 days."
          icon={<CalendarClock size={18} color="#D97706" />}
          panelClass="reminder-panel-amber"
          tone="amber"
          items={dueThisWeek}
          emptyTitle="Nothing due this week"
          emptyDescription="No active product warranties expire within the next 7 days."
          onSelectProduct={onSelectProduct}
        />

        <ReminderPanel
          title="Overdue"
          subtitle="Warranties whose coverage period has already passed."
          icon={<AlertTriangle size={18} color="#DC2626" />}
          panelClass="reminder-panel-danger"
          tone="danger"
          items={overdue}
          emptyTitle="No overdue warranties"
          emptyDescription="You have no expired warranties on active products."
          onSelectProduct={onSelectProduct}
        />
      </div>
    </div>
  );
}
