import {
  AlertCircle,
  Archive,
  CheckCircle2,
  Eye,
  Package,
  Pencil,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchActiveCategories } from '../api/categories';
import { archiveProduct, fetchProducts } from '../api/products';
import DataTable from '../components/DataTable';
import EmptyState from '../components/EmptyState';
import FilterDropdown from '../components/FilterDropdown';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import PrimaryButton from '../components/PrimaryButton';
import ProductCard from '../components/ProductCard';
import ProductFormModal from '../components/ProductFormModal';
import SearchInput from '../components/SearchInput';
import SecondaryButton from '../components/SecondaryButton';
import StatusBadge from '../components/StatusBadge';
import {
  formatCurrency,
  formatDate,
  formatDaysRemaining,
  getWarrantyStatusLabel,
} from '../utils/formatters';

const TABLE_COLUMNS = [
  { key: 'product', label: 'Product' },
  { key: 'category', label: 'Category' },
  { key: 'purchased', label: 'Purchased' },
  { key: 'price', label: 'Price' },
  { key: 'warranty', label: 'Warranty Status' },
  { key: 'actions', label: 'Actions', align: 'right' },
];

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

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    ...categories.map((cat) => ({ value: String(cat.id), label: cat.name })),
  ];

  const warrantyStatusOptions = [
    { value: 'all', label: 'All Warranty Statuses' },
    { value: 'active', label: 'Active' },
    { value: 'expiring_soon', label: 'Expiring Soon' },
    { value: 'expired', label: 'Expired' },
    { value: 'none', label: 'No Warranty' },
  ];

  const archiveOptions = [
    { value: 'active', label: 'Active Products' },
    { value: 'archived', label: 'Archived' },
    { value: 'all', label: 'All Products' },
  ];

  return (
    <div className="page-stack">
      <PageHeader
        title="My Products"
        subtitle="Manage purchased items, search by name or brand, and track warranty coverage."
        actions={
          <PrimaryButton onClick={openCreateModal}>
            <Plus size={15} />
            Add Product
          </PrimaryButton>
        }
      />

      {error && (
        <div className="alert-error" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
      {feedback && (
        <div className="alert-success" role="status">
          <CheckCircle2 size={16} />
          <span>{feedback}</span>
        </div>
      )}

      <section className="card">
        <div className="filter-bar">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product name, brand, or model..."
            ariaLabel="Search products"
          />

          <FilterDropdown
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={categoryOptions}
            ariaLabel="Filter by category"
          />

          <FilterDropdown
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={warrantyStatusOptions}
            ariaLabel="Filter by warranty status"
          />

          <FilterDropdown
            value={archiveFilter}
            onChange={(e) => setArchiveFilter(e.target.value)}
            options={archiveOptions}
            ariaLabel="Filter by archive status"
          />
        </div>

        {loading ? (
          <LoadingState message="Loading your products..." />
        ) : products.length === 0 ? (
          <EmptyState
            icon={<Package size={18} />}
            title="No products found"
            description="Try adjusting your search or filters, or add a new product to your vault."
            action={
              <PrimaryButton size="sm" onClick={openCreateModal}>
                <Plus size={14} />
                Add Product
              </PrimaryButton>
            }
          />
        ) : (
          <>
            <DataTable columns={TABLE_COLUMNS} className="desktop-table-wrap">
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
                    <div className="table-subtext">
                      {product.brand}
                      {product.model ? ` · ${product.model}` : ''}
                    </div>
                  </td>
                  <td>{product.category_name}</td>
                  <td>{formatDate(product.purchase_date)}</td>
                  <td><strong>{formatCurrency(product.purchase_price)}</strong></td>
                  <td>
                    <StatusBadge
                      variant={product.warranty_status}
                      label={getWarrantyStatusLabel(product.warranty_status)}
                    />
                    {product.warranty_status !== 'none' && (
                      <div className="table-subtext">
                        {formatDaysRemaining(
                          product.warranty_status,
                          product.warranty_days_remaining
                        )}
                      </div>
                    )}
                  </td>
                  <td className="text-right">
                    <div className="actions-cell">
                      <SecondaryButton
                        size="sm"
                        className="btn-icon"
                        title="View Product"
                        aria-label={`View ${product.name}`}
                        onClick={() => onSelectProduct(product.id)}
                      >
                        <Eye size={14} />
                      </SecondaryButton>
                      <SecondaryButton
                        size="sm"
                        className="btn-icon"
                        title="Edit Product"
                        aria-label={`Edit ${product.name}`}
                        onClick={() => openEditModal(product)}
                      >
                        <Pencil size={14} />
                      </SecondaryButton>
                      <SecondaryButton
                        size="sm"
                        className="btn-icon"
                        title={product.is_archived ? 'Restore Product' : 'Archive Product'}
                        aria-label={product.is_archived ? `Restore ${product.name}` : `Archive ${product.name}`}
                        onClick={() => handleArchiveToggle(product)}
                      >
                        {product.is_archived ? <RotateCcw size={14} /> : <Archive size={14} />}
                      </SecondaryButton>
                    </div>
                  </td>
                </tr>
              ))}
            </DataTable>

            <div className="mobile-product-cards">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onView={onSelectProduct}
                  onEdit={openEditModal}
                  onArchiveToggle={handleArchiveToggle}
                />
              ))}
            </div>
          </>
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
