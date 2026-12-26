import { useState } from 'react';
import { createProduct, updateProduct } from '../api/products';

const EMPTY_FORM = {
  name: '',
  brand: '',
  model: '',
  category_id: '',
  serial_number: '',
  purchase_date: '',
  purchase_price: '',
  seller: '',
};

function buildInitialState(initialProduct, categories) {
  if (initialProduct) {
    return {
      name: initialProduct.name || '',
      brand: initialProduct.brand || '',
      model: initialProduct.model || '',
      category_id: String(initialProduct.category_id || ''),
      serial_number: initialProduct.serial_number || '',
      purchase_date: initialProduct.purchase_date || '',
      purchase_price: String(initialProduct.purchase_price ?? ''),
      seller: initialProduct.seller || '',
    };
  }

  return {
    ...EMPTY_FORM,
    category_id: categories[0] ? String(categories[0].id) : '',
  };
}

export default function ProductFormModal({
  categories,
  initialProduct = null,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(initialProduct);
  const [form, setForm] = useState(() => buildInitialState(initialProduct, categories));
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
        category_id: Number(form.category_id),
        purchase_price: Number(form.purchase_price),
      };

      const data = isEditing
        ? await updateProduct(initialProduct.id, payload)
        : await createProduct(payload);

      onSaved(data.product, isEditing);
    } catch (err) {
      if (err.errors && Object.keys(err.errors).length > 0) {
        setFieldErrors(err.errors);
      } else {
        setGeneralError(err.message || 'Unable to save product.');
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
            <h2>{isEditing ? 'Edit Product' : 'Add Product'}</h2>
            <p className="muted">
              {isEditing
                ? 'Update purchase and identification details for this item.'
                : 'Record a purchased product to track warranties and service history.'}
            </p>
          </div>
          <button type="button" className="btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        {generalError && <div className="alert-error">{generalError}</div>}

        <form onSubmit={handleSubmit} className="form-grid">
          <label className="field">
            <span>Product Name *</span>
            <input
              type="text"
              className={fieldErrors.name ? 'input-error' : ''}
              placeholder="e.g. MacBook Pro 14"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              required
            />
            {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
          </label>

          <label className="field">
            <span>Brand *</span>
            <input
              type="text"
              className={fieldErrors.brand ? 'input-error' : ''}
              placeholder="e.g. Apple"
              value={form.brand}
              onChange={(e) => updateField('brand', e.target.value)}
              required
            />
            {fieldErrors.brand && <span className="field-error">{fieldErrors.brand}</span>}
          </label>

          <label className="field">
            <span>Model</span>
            <input
              type="text"
              placeholder="e.g. M3 Pro (optional)"
              value={form.model}
              onChange={(e) => updateField('model', e.target.value)}
            />
          </label>

          <label className="field">
            <span>Category *</span>
            <select
              className={fieldErrors.category_id ? 'input-error' : ''}
              value={form.category_id}
              onChange={(e) => updateField('category_id', e.target.value)}
              required
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {fieldErrors.category_id && (
              <span className="field-error">{fieldErrors.category_id}</span>
            )}
          </label>

          <label className="field">
            <span>Serial Number</span>
            <input
              type="text"
              placeholder="Optional"
              value={form.serial_number}
              onChange={(e) => updateField('serial_number', e.target.value)}
            />
          </label>

          <label className="field">
            <span>Seller / Store</span>
            <input
              type="text"
              placeholder="e.g. Amazon, Best Buy"
              value={form.seller}
              onChange={(e) => updateField('seller', e.target.value)}
            />
          </label>

          <label className="field">
            <span>Purchase Date *</span>
            <input
              type="date"
              className={fieldErrors.purchase_date ? 'input-error' : ''}
              value={form.purchase_date}
              onChange={(e) => updateField('purchase_date', e.target.value)}
              required
            />
            {fieldErrors.purchase_date && (
              <span className="field-error">{fieldErrors.purchase_date}</span>
            )}
          </label>

          <label className="field">
            <span>Purchase Price (Rs.) *</span>
            <input
              type="number"
              step="0.01"
              min="0"
              className={fieldErrors.purchase_price ? 'input-error' : ''}
              placeholder="0.00"
              value={form.purchase_price}
              onChange={(e) => updateField('purchase_price', e.target.value)}
              required
            />
            {fieldErrors.purchase_price && (
              <span className="field-error">{fieldErrors.purchase_price}</span>
            )}
          </label>

          <div className="modal-actions form-span-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
