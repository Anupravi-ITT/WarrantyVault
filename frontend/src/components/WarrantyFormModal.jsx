import { AlertCircle, X } from 'lucide-react';
import { useState } from 'react';
import { createWarranty, updateWarranty } from '../api/warranties';
import FormField from './FormField';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';

const WARRANTY_TYPES = [
  'Manufacturer Warranty',
  'Extended Warranty',
  'Store Protection Plan',
  'Seller Warranty',
  'Other',
];

function buildInitialState(initialWarranty, defaultStartDate) {
  if (initialWarranty) {
    return {
      warranty_type: initialWarranty.warranty_type || WARRANTY_TYPES[0],
      provider: initialWarranty.provider || '',
      coverage_description: initialWarranty.coverage_description || '',
      start_date: initialWarranty.start_date || '',
      expiry_date: initialWarranty.expiry_date || '',
    };
  }

  return {
    warranty_type: WARRANTY_TYPES[0],
    provider: '',
    coverage_description: '',
    start_date: defaultStartDate || '',
    expiry_date: '',
  };
}

export default function WarrantyFormModal({
  productId,
  defaultStartDate,
  initialWarranty = null,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(initialWarranty);
  const [form, setForm] = useState(() => buildInitialState(initialWarranty, defaultStartDate));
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
      const data = isEditing
        ? await updateWarranty(initialWarranty.id, form)
        : await createWarranty(productId, form);

      onSaved(data.warranty, isEditing);
    } catch (err) {
      if (err.errors && Object.keys(err.errors).length > 0) {
        setFieldErrors(err.errors);
      } else {
        setGeneralError(err.message || 'Unable to save warranty record.');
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
            <h2>{isEditing ? 'Edit Warranty' : 'Add Warranty'}</h2>
            <p className="muted">
              {isEditing
                ? 'Update coverage terms and validity dates.'
                : 'Attach manufacturer, extended, or store warranty coverage to this product.'}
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
          <FormField label="Warranty Type" required error={fieldErrors.warranty_type}>
            <select
              className={`form-control ${fieldErrors.warranty_type ? 'input-error' : ''}`}
              value={form.warranty_type}
              onChange={(e) => updateField('warranty_type', e.target.value)}
              required
            >
              {WARRANTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Provider" required error={fieldErrors.provider}>
            <input
              type="text"
              className={`form-control ${fieldErrors.provider ? 'input-error' : ''}`}
              placeholder="e.g. AppleCare+, Samsung, Croma"
              value={form.provider}
              onChange={(e) => updateField('provider', e.target.value)}
              required
            />
          </FormField>

          <FormField label="Start Date" required error={fieldErrors.start_date}>
            <input
              type="date"
              className={`form-control ${fieldErrors.start_date ? 'input-error' : ''}`}
              value={form.start_date}
              onChange={(e) => updateField('start_date', e.target.value)}
              required
            />
          </FormField>

          <FormField label="Expiry Date" required error={fieldErrors.expiry_date}>
            <input
              type="date"
              className={`form-control ${fieldErrors.expiry_date ? 'input-error' : ''}`}
              value={form.expiry_date}
              onChange={(e) => updateField('expiry_date', e.target.value)}
              required
            />
          </FormField>

          <FormField label="Coverage Description" className="form-span-2">
            <textarea
              rows={3}
              className="form-control"
              placeholder="e.g. Parts, labor, hardware defects, accidental damage..."
              value={form.coverage_description}
              onChange={(e) => updateField('coverage_description', e.target.value)}
            />
          </FormField>

          <div className="modal-actions form-span-2">
            <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Warranty'}
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
}
