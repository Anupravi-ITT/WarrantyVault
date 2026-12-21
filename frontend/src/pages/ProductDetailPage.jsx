import { useEffect, useState } from 'react';
import { fetchActiveCategories } from '../api/categories';
import { archiveProduct, fetchProduct } from '../api/products';
import ProductFormModal from '../components/ProductFormModal';
import StatusBadge from '../components/StatusBadge';
import {
  formatCurrency,
  formatDate,
  getWarrantyStatusLabel,
} from '../utils/formatters';

export default function ProductDetailPage({ productId, onBack }) {
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProductDetail() {
      try {
        const [productRes, categoriesRes] = await Promise.all([
          fetchProduct(productId),
          fetchActiveCategories(),
        ]);
        if (!active) return;
        setProduct(productRes.product);
        setCategories(categoriesRes.categories || []);
        setError('');
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load product details.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProductDetail();
    return () => {
      active = false;
    };
  }, [productId]);

  async function handleArchiveToggle() {
    if (!product) return;
    setError('');
    setFeedback('');

    try {
      const data = await archiveProduct(product.id, !product.is_archived);
      setProduct(data.product);
      setFeedback(
        data.product.is_archived ? 'Product archived.' : 'Product restored to active vault.'
      );
    } catch (err) {
      setError(err.message || 'Unable to update archive status.');
    }
  }

  if (loading) {
    return (
      <div className="card">
        <p className="muted">Loading product details...</p>
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="page-stack">
        <button type="button" className="btn-secondary" onClick={onBack}>
          &larr; Back to Products
        </button>
        <div className="alert-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div className="detail-title-group">
          <button type="button" className="btn-secondary btn-sm" onClick={onBack}>
            &larr; Back
          </button>
          <div>
            <div className="title-row">
              <h1>{product.name}</h1>
              <StatusBadge
                variant={product.warranty_status}
                label={getWarrantyStatusLabel(product.warranty_status)}
              />
              {product.is_archived && (
                <StatusBadge variant="inactive" label="Archived" />
              )}
            </div>
            <p className="muted">
              {product.brand}
              {product.model ? ` · ${product.model}` : ''} · {product.category_name}
            </p>
          </div>
        </div>

        <div className="actions-cell">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setEditModalOpen(true)}
          >
            Edit Product
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleArchiveToggle}
          >
            {product.is_archived ? 'Restore Product' : 'Archive Product'}
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {feedback && <div className="alert-success">{feedback}</div>}

      <section className="card">
        <div className="section-header">
          <div>
            <h2>Purchase &amp; Identification Details</h2>
          </div>
        </div>

        <div className="detail-grid">
          <div className="detail-item">
            <span className="detail-label">Brand</span>
            <strong>{product.brand}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Model</span>
            <strong>{product.model || '—'}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Category</span>
            <strong>{product.category_name}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Serial Number</span>
            <strong>{product.serial_number || '—'}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Purchase Date</span>
            <strong>{formatDate(product.purchase_date)}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Purchase Price</span>
            <strong>{formatCurrency(product.purchase_price)}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Seller / Store</span>
            <strong>{product.seller || '—'}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Recorded On</span>
            <strong>{formatDate(product.created_at)}</strong>
          </div>
        </div>
      </section>

      {editModalOpen && (
        <ProductFormModal
          categories={categories}
          initialProduct={product}
          onClose={() => setEditModalOpen(false)}
          onSaved={(updatedProduct) => {
            setProduct(updatedProduct);
            setEditModalOpen(false);
            setFeedback('Product details updated.');
          }}
        />
      )}
    </div>
  );
}
