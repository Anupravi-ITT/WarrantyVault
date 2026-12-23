import { useState } from 'react';
import { uploadProductDocument } from '../api/documents';
import { formatFileSize } from '../utils/formatters';

const DOCUMENT_TYPES = [
  { value: 'invoice', label: 'Purchase Invoice' },
  { value: 'warranty_certificate', label: 'Warranty Certificate' },
  { value: 'service_receipt', label: 'Service Receipt' },
  { value: 'other', label: 'Other Document' },
];

export default function DocumentUploadModal({
  productId,
  warranties = [],
  onClose,
  onUploaded,
}) {
  const [documentType, setDocumentType] = useState('invoice');
  const [warrantyId, setWarrantyId] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!selectedFile) {
      setError('Please select a PDF or image file to upload.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('document_type', documentType);
      formData.append('file', selectedFile);
      if (documentType === 'warranty_certificate' && warrantyId) {
        formData.append('warranty_id', warrantyId);
      }

      const data = await uploadProductDocument(productId, formData);
      onUploaded(data.document);
    } catch (err) {
      setError(err.message || 'Unable to upload document.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2>Upload Document</h2>
            <p className="muted">
              Attach purchase invoices, warranty certificates, or service receipts (PDF, JPG, PNG, WEBP up to 5 MB).
            </p>
          </div>
          <button type="button" className="btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="stack">
          <label className="field">
            <span>Document Type *</span>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
            >
              {DOCUMENT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>

          {documentType === 'warranty_certificate' && warranties.length > 0 && (
            <label className="field">
              <span>Link to Warranty (optional)</span>
              <select
                value={warrantyId}
                onChange={(e) => setWarrantyId(e.target.value)}
              >
                <option value="">Not linked to a specific warranty</option>
                {warranties.map((warranty) => (
                  <option key={warranty.id} value={warranty.id}>
                    {warranty.warranty_type} — {warranty.provider}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="field">
            <span>Select File *</span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => {
                setSelectedFile(e.target.files?.[0] || null);
                if (error) setError('');
              }}
              required
            />
            {selectedFile && (
              <span className="muted table-subtext">
                Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
              </span>
            )}
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
