import { Eye, Pencil, Plus, Trash2, Wrench } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';
import EmptyState from './EmptyState';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';
import StatusBadge from './StatusBadge';

export default function ServiceRecordsSection({
  records,
  summary,
  documents = [],
  onAdd,
  onEdit,
  onDelete,
  onPreviewDocument,
}) {
  const documentsById = new Map(documents.map((doc) => [doc.id, doc]));

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-heading">Service &amp; Repair History</h2>
          <p className="muted">
            Log repairs, maintenance, provider details, and track total product ownership cost.
          </p>
        </div>
        <PrimaryButton size="sm" onClick={onAdd}>
          <Plus size={14} />
          Log Service
        </PrimaryButton>
      </div>

      {summary && (
        <div className="cost-summary-strip">
          <div className="cost-pill">
            <span className="detail-label">Purchase Price</span>
            <strong>{formatCurrency(summary.purchase_price)}</strong>
          </div>
          <div className="cost-pill">
            <span className="detail-label">Service &amp; Repairs ({summary.total_repairs})</span>
            <strong>{formatCurrency(summary.total_service_cost)}</strong>
          </div>
          <div className="cost-pill cost-pill-highlight">
            <span className="detail-label">Total Ownership Cost</span>
            <strong>{formatCurrency(summary.total_ownership_cost)}</strong>
          </div>
        </div>
      )}

      {records.length === 0 ? (
        <EmptyState
          icon={<Wrench size={18} />}
          title="No service or repair records yet"
          description="Log maintenance or repairs whenever this product is serviced."
          action={
            <PrimaryButton size="sm" onClick={onAdd}>
              <Plus size={14} />
              Log Service
            </PrimaryButton>
          }
        />
      ) : (
        <div className="item-list">
          {records.map((record) => {
            const linkedDoc = record.document_id ? documentsById.get(record.document_id) : null;

            return (
              <article key={record.id} className="list-card">
                <div className="list-card-main">
                  <div className="title-row">
                    <h3 className="card-title-sm">{record.provider}</h3>
                    <StatusBadge
                      variant={record.cost > 0 ? 'warning' : 'active'}
                      label={record.cost > 0 ? formatCurrency(record.cost) : 'Covered (Rs. 0.00)'}
                    />
                  </div>
                  <p className="muted">
                    Service Date: <strong>{formatDate(record.service_date)}</strong>
                    {record.receipt_filename ? ` · Receipt: ${record.receipt_filename}` : ''}
                  </p>
                  <p className="card-body-text">
                    <strong>Issue:</strong> {record.issue_description}
                  </p>
                  <p className="card-body-text">
                    <strong>Resolution:</strong> {record.work_performed}
                  </p>
                </div>

                <div className="actions-cell">
                  {linkedDoc && (
                    <SecondaryButton
                      size="sm"
                      title="View Receipt"
                      onClick={() => onPreviewDocument(linkedDoc)}
                    >
                      <Eye size={13} />
                      Receipt
                    </SecondaryButton>
                  )}
                  <SecondaryButton
                    size="sm"
                    className="btn-icon"
                    title="Edit Service Record"
                    aria-label="Edit service record"
                    onClick={() => onEdit(record)}
                  >
                    <Pencil size={14} />
                  </SecondaryButton>
                  <SecondaryButton
                    size="sm"
                    variant="danger-outline"
                    className="btn-icon"
                    title="Delete Service Record"
                    aria-label="Delete service record"
                    onClick={() => onDelete(record)}
                  >
                    <Trash2 size={14} />
                  </SecondaryButton>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
