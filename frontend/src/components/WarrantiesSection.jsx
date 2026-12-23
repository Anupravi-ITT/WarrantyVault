import {
  formatDate,
  formatDaysRemaining,
  getWarrantyStatusLabel,
} from '../utils/formatters';
import StatusBadge from './StatusBadge';

export default function WarrantiesSection({
  warranties,
  onAdd,
  onEdit,
  onDelete,
}) {
  return (
    <section className="card">
      <div className="section-header">
        <div>
          <h2>Warranties &amp; Coverage</h2>
          <p className="muted">
            Track manufacturer, extended, and store warranty coverage with automatic expiry monitoring.
          </p>
        </div>
        <button type="button" className="btn-primary btn-sm" onClick={onAdd}>
          + Add Warranty
        </button>
      </div>

      {warranties.length === 0 ? (
        <div className="empty-state">
          <h3>No warranties added yet</h3>
          <p className="muted">
            Click <strong>+ Add Warranty</strong> to record coverage terms and track expiry dates.
          </p>
        </div>
      ) : (
        <div className="warranty-list">
          {warranties.map((warranty) => (
            <article key={warranty.id} className="warranty-card">
              <div className="warranty-card-main">
                <div className="title-row">
                  <h3>{warranty.warranty_type}</h3>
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
                  <p className="warranty-coverage">{warranty.coverage_description}</p>
                )}
              </div>

              <div className="actions-cell">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => onEdit(warranty)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-danger-outline btn-sm"
                  onClick={() => onDelete(warranty)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
