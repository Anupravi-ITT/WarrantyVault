import { getDocumentFileUrl } from '../api/documents';
import {
  formatDate,
  formatFileSize,
  getDocumentTypeLabel,
} from '../utils/formatters';
import StatusBadge from './StatusBadge';

export default function DocumentsSection({
  documents,
  onUploadClick,
  onPreview,
  onDelete,
}) {
  return (
    <section className="card">
      <div className="section-header">
        <div>
          <h2>Invoices, Certificates &amp; Receipts</h2>
          <p className="muted">
            Store purchase invoices, warranty certificates, and service receipts with instant in-page preview.
          </p>
        </div>
        <button type="button" className="btn-primary btn-sm" onClick={onUploadClick}>
          + Upload Document
        </button>
      </div>

      {documents.length === 0 ? (
        <div className="empty-state">
          <h3>No documents uploaded yet</h3>
          <p className="muted">
            Click <strong>+ Upload Document</strong> to attach a PDF or image invoice, certificate, or receipt.
          </p>
        </div>
      ) : (
        <div className="warranty-list">
          {documents.map((doc) => (
            <article key={doc.id} className="warranty-card">
              <div className="warranty-card-main">
                <div className="title-row">
                  <h3>{doc.original_filename}</h3>
                  <StatusBadge
                    variant="admin"
                    label={getDocumentTypeLabel(doc.document_type)}
                  />
                </div>
                <p className="muted">
                  {formatFileSize(doc.file_size)} · Uploaded {formatDate(doc.uploaded_at)}
                  {doc.warranty_type ? ` · Linked to ${doc.warranty_type}` : ''}
                </p>
              </div>

              <div className="actions-cell">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => onPreview(doc)}
                >
                  Preview
                </button>
                <a
                  href={getDocumentFileUrl(doc.id, true)}
                  className="btn-secondary btn-sm btn-link"
                  download={doc.original_filename}
                >
                  Download
                </a>
                <button
                  type="button"
                  className="btn-danger-outline btn-sm"
                  onClick={() => onDelete(doc)}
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
