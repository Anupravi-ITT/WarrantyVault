import { getDocumentFileUrl } from '../api/documents';
import {
  formatDate,
  formatFileSize,
  getDocumentTypeLabel,
} from '../utils/formatters';

export default function DocumentPreviewModal({ document, onClose }) {
  const previewUrl = getDocumentFileUrl(document.id, false);
  const downloadUrl = getDocumentFileUrl(document.id, true);
  const isPdf = document.mime_type === 'application/pdf';
  const isImage = document.mime_type.startsWith('image/');

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card preview-modal-card">
        <div className="modal-header">
          <div>
            <h2>{document.original_filename}</h2>
            <p className="muted">
              {getDocumentTypeLabel(document.document_type)} · {formatFileSize(document.file_size)} · Uploaded {formatDate(document.uploaded_at)}
            </p>
          </div>
          <div className="actions-cell">
            <a
              href={downloadUrl}
              className="btn-secondary btn-sm btn-link"
              download={document.original_filename}
            >
              Download
            </a>
            <button type="button" className="btn-secondary btn-sm" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <div className="preview-surface">
          {isPdf ? (
            <iframe
              src={previewUrl}
              title={document.original_filename}
              className="preview-frame"
            />
          ) : isImage ? (
            <img
              src={previewUrl}
              alt={document.original_filename}
              className="preview-image"
            />
          ) : (
            <div className="empty-state">
              <p className="muted">
                Inline preview is unavailable for this file type. Use the Download button above to open it.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
