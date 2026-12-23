import { useEffect, useState } from 'react';
import { fetchActiveCategories } from '../api/categories';
import { archiveProduct, fetchProducts } from '../api/products';
import ProductFormModal from '../components/ProductFormModal';
import StatusBadge from '../components/StatusBadge';
import {
  formatCurrency,
  formatDate,
  formatDaysRemaining,
  getWarrantyStatusLabel,
} from '../utils/formatters';

export default function ProductsPage({ onSelectProduct }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [archiveFilter, setArchiveFilter] = useState('active');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    let active = true;

    fetchActiveCategories()
      .then((data) => {
        if (active) setCategories(data.categories || []);
      })
      .catch(() => {
        if (active) setCategories([]);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadFilteredProducts() {
      try {
        const data = await fetchProducts({
          q: searchQuery.trim(),
          category_id: categoryFilter,
          warranty_status: statusFilter,
          archived: archiveFilter,
        });
        if (active) {
          setProducts(data.products || []);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load products.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFilteredProducts();
    return () => {
      active = false;
    };
  }, [searchQuery, categoryFilter, statusFilter, archiveFilter]);

  function openCreateModal() {
    setEditingProduct(null);
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditingProduct(product);
    setModalOpen(true);
  }

  function handleProductSaved(savedProduct, isEditing) {
    setModalOpen(false);
    setEditingProduct(null);
    setFeedback(
      isEditing
        ? `"${savedProduct.name}" updated.`
        : `"${savedProduct.name}" added to your vault.`
    );

    if (isEditing) {
      setProducts((prev) =>
        prev.map((item) => (item.id === savedProduct.id ? savedProduct : item))
      );
    } else if (archiveFilter !== 'archived') {
      setProducts((prev) => [savedProduct, ...prev]);
    }
  }

  async function handleArchiveToggle(product) {
    setError('');
    setFeedback('');
    const nextArchived = !product.is_archived;

    try {
      const data = await archiveProduct(product.id, nextArchived);
      if (archiveFilter !== 'all') {
        setProducts((prev) => prev.filter((item) => item.id !== product.id));
      } else {
        setProducts((prev) =>
          prev.map((item) => (item.id === product.id ? data.product : item))
        );
      }
      setFeedback(
        `"${data.product.name}" ${nextArchived ? 'archived' : 'restored'}.`
      );
    } catch (err) {
      setError(err.message || 'Failed to update product archive status.');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>My Products</h1>
          <p className="muted">
            Manage purchased items, search by name or brand, and track warranty coverage.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={openCreateModal}>
          + Add Product
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {feedback && <div className="alert-success">{feedback}</div>}

      <section className="card">
        <div className="filter-bar">
          <input
            type="search"
            className="filter-search"
            placeholder="Search by product name, brand, or model..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by warranty status"
          >
            <option value="all">All Warranty Statuses</option>
            <option value="active">Active</option>
            <option value="expiring_soon">Expiring Soon</option>
            <option value="expired">Expired</option>
            <option value="none">No Warranty</option>
          </select>

          <select
            value={archiveFilter}
            onChange={(e) => setArchiveFilter(e.target.value)}
            aria-label="Filter by archive status"
          >
            <option value="active">Active Products</option>
            <option value="archived">Archived</option>
            <option value="all">All Products</option>
          </select>
        </div>

        {loading ? (
          <p className="muted">Loading your products...</p>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h3>No products found</h3>
            <p className="muted">
              Try adjusting your filters or click <strong>+ Add Product</strong> to record your first item.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Purchased</th>
                  <th>Price</th>
                  <th>Warranty</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => onSelectProduct(product.id)}
                      >
                        {product.name}
                      </button>
                      <div className="muted table-subtext">
                        {product.brand}
                        {product.model ? ` · ${product.model}` : ''}
                      </div>
                    </td>
                    <td>{product.category_name}</td>
                    <td>{formatDate(product.purchase_date)}</td>
                    <td>{formatCurrency(product.purchase_price)}</td>
                    <td>
                      <StatusBadge
                        variant={product.warranty_status}
                        label={getWarrantyStatusLabel(product.warranty_status)}
                      />
                      {product.warranty_status !== 'none' && (
                        <div className="muted table-subtext">
                          {formatDaysRemaining(
                            product.warranty_status,
                            product.warranty_days_remaining
                          )}
                        </div>
                      )}
                    </td>
                    <td className="text-right actions-cell">
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => onSelectProduct(product.id)}
                      >
                        View
                      </button>
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => openEditModal(product)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => handleArchiveToggle(product)}
                      >
                        {product.is_archived ? 'Restore' : 'Archive'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalOpen && (
        <ProductFormModal
          categories={categories}
          initialProduct={editingProduct}
          onClose={() => {
            setModalOpen(false);
            setEditingProduct(null);
          }}
          onSaved={handleProductSaved}
        />
      )}
    </div>
  );
}
