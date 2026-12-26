import { useState } from 'react';
import { createServiceRecord, updateServiceRecord } from '../api/services';
import { getDocumentTypeLabel } from '../utils/formatters';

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
          <button type="button" className="btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        {generalError && <div className="alert-error">{generalError}</div>}

        <form onSubmit={handleSubmit} className="form-grid">
          <label className="field">
            <span>Service Date *</span>
            <input
              type="date"
              className={fieldErrors.service_date ? 'input-error' : ''}
              value={form.service_date}
              onChange={(e) => updateField('service_date', e.target.value)}
              required
            />
            {fieldErrors.service_date && (
              <span className="field-error">{fieldErrors.service_date}</span>
            )}
          </label>

          <label className="field">
            <span>Service Provider *</span>
            <input
              type="text"
              className={fieldErrors.provider ? 'input-error' : ''}
              placeholder="e.g. Apple Authorized Service, Local Repair Shop"
              value={form.provider}
              onChange={(e) => updateField('provider', e.target.value)}
              required
            />
            {fieldErrors.provider && (
              <span className="field-error">{fieldErrors.provider}</span>
            )}
          </label>

          <label className="field">
            <span>Cost (Rs.) *</span>
            <input
              type="number"
              step="0.01"
              min="0"
              className={fieldErrors.cost ? 'input-error' : ''}
              value={form.cost}
              onChange={(e) => updateField('cost', e.target.value)}
              required
            />
            {fieldErrors.cost && <span className="field-error">{fieldErrors.cost}</span>}
          </label>

          <label className="field">
            <span>Attach Uploaded Receipt (optional)</span>
            <select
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
          </label>

          <label className="field form-span-2">
            <span>Issue / Symptom *</span>
            <textarea
              rows={2}
              className={fieldErrors.issue_description ? 'input-error' : ''}
              placeholder="Describe the problem or routine maintenance reason..."
              value={form.issue_description}
              onChange={(e) => updateField('issue_description', e.target.value)}
              required
            />
            {fieldErrors.issue_description && (
              <span className="field-error">{fieldErrors.issue_description}</span>
            )}
          </label>

          <label className="field form-span-2">
            <span>Work Performed / Resolution *</span>
            <textarea
              rows={3}
              className={fieldErrors.work_performed ? 'input-error' : ''}
              placeholder="Describe parts replaced, diagnostics, or resolution..."
              value={form.work_performed}
              onChange={(e) => updateField('work_performed', e.target.value)}
              required
            />
            {fieldErrors.work_performed && (
              <span className="field-error">{fieldErrors.work_performed}</span>
            )}
          </label>

          <div className="modal-actions form-span-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Service Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
