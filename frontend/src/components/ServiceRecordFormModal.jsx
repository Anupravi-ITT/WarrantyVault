import { AlertCircle, X } from 'lucide-react';
import { useState } from 'react';
import { createServiceRecord, updateServiceRecord } from '../api/services';
import { getDocumentTypeLabel } from '../utils/formatters';
import FormField from './FormField';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';

function buildInitialState(initialRecord) {
  if (initialRecord) {
    return {
      service_date: initialRecord.service_date || '',
      provider: initialRecord.provider || '',
      cost: String(initialRecord.cost ?? '0'),
      issue_description: initialRecord.issue_description || '',
      work_performed: initialRecord.work_performed || '',
      document_id: initialRecord.document_id ? String(initialRecord.document_id) : '',
    };
  }

  return {
    service_date: new Date().toISOString().slice(0, 10),
    provider: '',
    cost: '0.00',
    issue_description: '',
    work_performed: '',
    document_id: '',
  };
}

export default function ServiceRecordFormModal({
  productId,
  documents = [],
  initialRecord = null,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(initialRecord);
  const [form, setForm] = useState(() => buildInitialState(initialRecord));
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setGeneralError('');
    setSubmitting(true);

    try {
      const payload = {
        ...form,
        cost: Number(form.cost),
        document_id: form.document_id ? Number(form.document_id) : null,
      };

      const data = isEditing
        ? await updateServiceRecord(initialRecord.id, payload)
        : await createServiceRecord(productId, payload);

      onSaved(data.record, isEditing);
    } catch (err) {
      if (err.errors && Object.keys(err.errors).length > 0) {
        setFieldErrors(err.errors);
      } else {
        setGeneralError(err.message || 'Unable to save service record.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2>{isEditing ? 'Edit Service Record' : 'Log Service or Repair'}</h2>
            <p className="muted">
              Record maintenance details, provider, cost, and link an uploaded service receipt if available.
            </p>
          </div>
          <SecondaryButton size="sm" className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={15} />
          </SecondaryButton>
        </div>

        {generalError && (
          <div className="alert-error" role="alert" style={{ marginBottom: '14px' }}>
            <AlertCircle size={16} />
            <span>{generalError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          <FormField label="Service Date" required error={fieldErrors.service_date}>
            <input
              type="date"
              className={`form-control ${fieldErrors.service_date ? 'input-error' : ''}`}
              value={form.service_date}
              onChange={(e) => updateField('service_date', e.target.value)}
              required
            />
          </FormField>

          <FormField label="Service Provider" required error={fieldErrors.provider}>
            <input
              type="text"
              className={`form-control ${fieldErrors.provider ? 'input-error' : ''}`}
              placeholder="e.g. Authorized Service Center"
              value={form.provider}
              onChange={(e) => updateField('provider', e.target.value)}
              required
            />
          </FormField>

          <FormField label="Cost (Rs.)" required error={fieldErrors.cost}>
            <input
              type="number"
              step="0.01"
              min="0"
              className={`form-control ${fieldErrors.cost ? 'input-error' : ''}`}
              value={form.cost}
              onChange={(e) => updateField('cost', e.target.value)}
              required
            />
          </FormField>

          <FormField label="Attach Uploaded Receipt">
            <select
              className="form-control"
              value={form.document_id}
              onChange={(e) => updateField('document_id', e.target.value)}
            >
              <option value="">No receipt attached</option>
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.original_filename} ({getDocumentTypeLabel(doc.document_type)})
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="Issue / Symptom"
            required
            error={fieldErrors.issue_description}
            className="form-span-2"
          >
            <textarea
              rows={2}
              className={`form-control ${fieldErrors.issue_description ? 'input-error' : ''}`}
              placeholder="Describe the problem or routine maintenance reason..."
              value={form.issue_description}
              onChange={(e) => updateField('issue_description', e.target.value)}
              required
            />
          </FormField>

          <FormField
            label="Work Performed / Resolution"
            required
            error={fieldErrors.work_performed}
            className="form-span-2"
          >
            <textarea
              rows={3}
              className={`form-control ${fieldErrors.work_performed ? 'input-error' : ''}`}
              placeholder="Describe parts replaced, diagnostics, or resolution..."
              value={form.work_performed}
              onChange={(e) => updateField('work_performed', e.target.value)}
              required
            />
          </FormField>

          <div className="modal-actions form-span-2">
            <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Service Record'}
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
}
