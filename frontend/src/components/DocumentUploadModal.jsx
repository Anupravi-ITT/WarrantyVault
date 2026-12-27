import { AlertCircle, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { uploadProductDocument } from '../api/documents';
import { formatFileSize } from '../utils/formatters';
import FormField from './FormField';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';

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
      <div className="modal-card modal-card-sm">
        <div className="modal-header">
          <div>
            <h2>Upload Document</h2>
            <p className="muted">
              PDF, JPG, PNG, or WEBP up to 5 MB.
            </p>
          </div>
          <SecondaryButton size="sm" className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={15} />
          </SecondaryButton>
        </div>

        {error && (
          <div className="alert-error" role="alert" style={{ marginBottom: '14px' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack">
          <FormField label="Document Type" required>
            <select
              className="form-control"
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
            >
              {DOCUMENT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </FormField>

          {documentType === 'warranty_certificate' && warranties.length > 0 && (
            <FormField label="Link to Warranty (optional)">
              <select
                className="form-control"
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
            </FormField>
          )}

          <FormField
            label="Select File"
            required
            hint={
              selectedFile
                ? `Selected: ${selectedFile.name} (${formatFileSize(selectedFile.size)})`
                : ''
            }
          >
            <input
              type="file"
              className="form-control"
              style={{ paddingTop: '7px' }}
              accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => {
                setSelectedFile(e.target.files?.[0] || null);
                if (error) setError('');
              }}
              required
            />
          </FormField>

          <div className="modal-actions">
            <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" disabled={submitting}>
              <Upload size={14} />
              {submitting ? 'Uploading...' : 'Upload Document'}
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
}
