import { Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import {
  formatDate,
  formatDaysRemaining,
  getWarrantyStatusLabel,
} from '../utils/formatters';
import EmptyState from './EmptyState';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';
import StatusBadge from './StatusBadge';

export default function WarrantiesSection({
  warranties,
  onAdd,
  onEdit,
  onDelete,
}) {
  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-heading">Warranties &amp; Coverage</h2>
          <p className="muted">
            Track manufacturer, extended, and store warranty coverage with automatic expiry monitoring.
          </p>
        </div>
        <PrimaryButton size="sm" onClick={onAdd}>
          <Plus size={14} />
          Add Warranty
        </PrimaryButton>
      </div>

      {warranties.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck size={18} />}
          title="No warranties added yet"
          description="Record warranty coverage terms and dates to monitor expiry."
          action={
            <PrimaryButton size="sm" onClick={onAdd}>
              <Plus size={14} />
              Add Warranty
            </PrimaryButton>
          }
        />
      ) : (
        <div className="item-list">
          {warranties.map((warranty) => (
            <article key={warranty.id} className="list-card">
              <div className="list-card-main">
                <div className="title-row">
                  <h3 className="card-title-sm">{warranty.warranty_type}</h3>
                  <StatusBadge
                    variant={warranty.status}
                    label={getWarrantyStatusLabel(warranty.status)}
                  />
                </div>
                <p className="muted">
                  Provider: <strong>{warranty.provider}</strong> · Valid{' '}
                  {formatDate(warranty.start_date)} &rarr; {formatDate(warranty.expiry_date)} (
                  {formatDaysRemaining(warranty.status, warranty.days_remaining)})
                </p>
                {warranty.coverage_description && (
                  <p className="card-body-text">{warranty.coverage_description}</p>
                )}
              </div>

              <div className="actions-cell">
                <SecondaryButton
                  size="sm"
                  className="btn-icon"
                  title="Edit Warranty"
                  aria-label={`Edit ${warranty.warranty_type}`}
                  onClick={() => onEdit(warranty)}
                >
                  <Pencil size={14} />
                </SecondaryButton>
                <SecondaryButton
                  size="sm"
                  variant="danger-outline"
                  className="btn-icon"
                  title="Delete Warranty"
                  aria-label={`Delete ${warranty.warranty_type}`}
                  onClick={() => onDelete(warranty)}
                >
                  <Trash2 size={14} />
                </SecondaryButton>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
