import { ChevronRight } from 'lucide-react';
import {
  formatDate,
  formatDaysRemaining,
  getWarrantyStatusLabel,
} from '../utils/formatters';
import SecondaryButton from './SecondaryButton';
import StatusBadge from './StatusBadge';

export default function ReminderCard({ item, tone = 'amber', onOpenProduct }) {
  const toneClass = tone === 'danger' ? 'reminder-card-danger' : 'reminder-card-amber';

  return (
    <article className={`list-card ${toneClass}`}>
      <div className="list-card-main">
        <div className="title-row">
          <h3 className="card-title-sm">{item.product_name}</h3>
          <StatusBadge
            variant={item.status}
            label={getWarrantyStatusLabel(item.status)}
          />
        </div>
        <p className="muted">
          {item.brand} · {item.category_name} · {item.warranty_type} ({item.provider})
        </p>
        <p className="card-body-text">
          {item.days_remaining !== null && item.days_remaining < 0 ? 'Expired' : 'Expiry'}:{' '}
          <strong>{formatDate(item.expiry_date)}</strong> ·{' '}
          {formatDaysRemaining(item.status, item.days_remaining)}
        </p>
      </div>

      <SecondaryButton size="sm" onClick={() => onOpenProduct(item.product_id)}>
        Open Product
        <ChevronRight size={14} />
      </SecondaryButton>
    </article>
  );
}
