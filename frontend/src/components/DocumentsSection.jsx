import { Download, Eye, FileText, Trash2, Upload } from 'lucide-react';
import { getDocumentFileUrl } from '../api/documents';
import {
  formatDate,
  formatFileSize,
  getDocumentTypeLabel,
} from '../utils/formatters';
import EmptyState from './EmptyState';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';
import StatusBadge from './StatusBadge';

export default function DocumentsSection({
  documents,
  onUploadClick,
  onPreview,
  onDelete,
}) {
  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-heading">Invoices, Certificates &amp; Receipts</h2>
          <p className="muted">
            Store purchase invoices, warranty certificates, and service receipts with instant in-page preview.
          </p>
        </div>
        <PrimaryButton size="sm" onClick={onUploadClick}>
          <Upload size={14} />
          Upload Document
        </PrimaryButton>
      </div>

      {documents.length === 0 ? (
        <EmptyState
          icon={<FileText size={18} />}
          title="No documents uploaded yet"
          description="Attach a PDF or image purchase invoice, warranty certificate, or service receipt."
          action={
            <PrimaryButton size="sm" onClick={onUploadClick}>
              <Upload size={14} />
              Upload Document
            </PrimaryButton>
          }
        />
      ) : (
        <div className="item-list">
          {documents.map((doc) => (
            <article key={doc.id} className="list-card">
              <div className="list-card-main">
                <div className="title-row">
                  <h3 className="card-title-sm">{doc.original_filename}</h3>
                  <StatusBadge
                    variant="info"
                    label={getDocumentTypeLabel(doc.document_type)}
                  />
                </div>
                <p className="muted">
                  {formatFileSize(doc.file_size)} · Uploaded {formatDate(doc.uploaded_at)}
                  {doc.warranty_type ? ` · Linked to ${doc.warranty_type}` : ''}
                </p>
              </div>

              <div className="actions-cell">
                <SecondaryButton
                  size="sm"
                  onClick={() => onPreview(doc)}
                  title="Preview Document"
                >
                  <Eye size={13} />
                  Preview
                </SecondaryButton>
                <a
                  href={getDocumentFileUrl(doc.id, true)}
                  className="btn btn-sm btn-secondary btn-icon"
                  download={doc.original_filename}
                  title="Download Document"
                  aria-label={`Download ${doc.original_filename}`}
                >
                  <Download size={14} />
                </a>
                <SecondaryButton
                  size="sm"
                  variant="danger-outline"
                  className="btn-icon"
                  title="Delete Document"
                  aria-label={`Delete ${doc.original_filename}`}
                  onClick={() => onDelete(doc)}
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
