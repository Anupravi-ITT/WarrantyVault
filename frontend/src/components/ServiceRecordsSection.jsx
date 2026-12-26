import { formatCurrency, formatDate } from '../utils/formatters';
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
    <section className="card">
      <div className="section-header">
        <div>
          <h2>Service &amp; Repair History</h2>
          <p className="muted">
            Log repairs, maintenance, provider details, and track total product ownership cost.
          </p>
        </div>
        <button type="button" className="btn-primary btn-sm" onClick={onAdd}>
          + Log Service
        </button>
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
        <div className="empty-state">
          <h3>No service or repair records yet</h3>
          <p className="muted">
            Click <strong>+ Log Service</strong> whenever this product is serviced or repaired.
          </p>
        </div>
      ) : (
        <div className="warranty-list">
          {records.map((record) => {
            const linkedDoc = record.document_id ? documentsById.get(record.document_id) : null;

            return (
              <article key={record.id} className="warranty-card">
                <div className="warranty-card-main">
                  <div className="title-row">
                    <h3>{record.provider}</h3>
                    <StatusBadge
                      variant={record.cost > 0 ? 'warning' : 'active'}
                      label={record.cost > 0 ? formatCurrency(record.cost) : 'Covered (Rs. 0.00)'}
                    />
                  </div>
                  <p className="muted">
                    Service Date: <strong>{formatDate(record.service_date)}</strong>
                    {record.receipt_filename ? ` · Receipt: ${record.receipt_filename}` : ''}
                  </p>
                  <p className="warranty-coverage">
                    <strong>Issue:</strong> {record.issue_description}
                  </p>
                  <p className="warranty-coverage">
                    <strong>Resolution:</strong> {record.work_performed}
                  </p>
                </div>

                <div className="actions-cell">
                  {linkedDoc && (
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => onPreviewDocument(linkedDoc)}
                    >
                      View Receipt
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => onEdit(record)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-danger-outline btn-sm"
                    onClick={() => onDelete(record)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
