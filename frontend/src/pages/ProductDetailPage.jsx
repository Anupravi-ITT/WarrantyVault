import { useCallback, useEffect, useState } from 'react';
import { fetchActiveCategories } from '../api/categories';
import { deleteDocument, fetchProductDocuments } from '../api/documents';
import { archiveProduct, fetchProduct } from '../api/products';
import { getClaimPackPdfUrl } from '../api/reports';
import {
  deleteServiceRecord,
  fetchProductServiceRecords,
} from '../api/services';
import { deleteWarranty, fetchProductWarranties } from '../api/warranties';
import DocumentPreviewModal from '../components/DocumentPreviewModal';
import DocumentsSection from '../components/DocumentsSection';
import DocumentUploadModal from '../components/DocumentUploadModal';
import ProductFormModal from '../components/ProductFormModal';
import ServiceRecordFormModal from '../components/ServiceRecordFormModal';
import ServiceRecordsSection from '../components/ServiceRecordsSection';
import StatusBadge from '../components/StatusBadge';
import WarrantiesSection from '../components/WarrantiesSection';
import WarrantyFormModal from '../components/WarrantyFormModal';
import {
  formatCurrency,
  formatDate,
  formatDaysRemaining,
  getWarrantyStatusLabel,
} from '../utils/formatters';

export default function ProductDetailPage({ productId, onBack }) {
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [warranties, setWarranties] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [serviceRecords, setServiceRecords] = useState([]);
  const [costSummary, setCostSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [warrantyModalOpen, setWarrantyModalOpen] = useState(false);
  const [editingWarranty, setEditingWarranty] = useState(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [previewDocument, setPreviewDocument] = useState(null);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceRecord, setEditingServiceRecord] = useState(null);

  const refreshProductAndWarranties = useCallback(async () => {
    const [productRes, warrantiesRes] = await Promise.all([
      fetchProduct(productId),
      fetchProductWarranties(productId),
    ]);
    setProduct(productRes.product);
    setWarranties(warrantiesRes.warranties || []);
  }, [productId]);

  const refreshServiceHistory = useCallback(async () => {
    const serviceRes = await fetchProductServiceRecords(productId);
    setServiceRecords(serviceRes.records || []);
    setCostSummary(serviceRes.summary || null);
  }, [productId]);

  useEffect(() => {
    let active = true;

    async function loadProductDetail() {
      try {
        const [productRes, categoriesRes, warrantiesRes, documentsRes, serviceRes] =
          await Promise.all([
            fetchProduct(productId),
            fetchActiveCategories(),
            fetchProductWarranties(productId),
            fetchProductDocuments(productId),
            fetchProductServiceRecords(productId),
          ]);
        if (!active) return;
        setProduct(productRes.product);
        setCategories(categoriesRes.categories || []);
        setWarranties(warrantiesRes.warranties || []);
        setDocuments(documentsRes.documents || []);
        setServiceRecords(serviceRes.records || []);
        setCostSummary(serviceRes.summary || null);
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

  async function handleWarrantySaved(_savedWarranty, isEditing) {
    setWarrantyModalOpen(false);
    setEditingWarranty(null);
    setError('');
    setFeedback(isEditing ? 'Warranty record updated.' : 'Warranty record added.');

    try {
      await refreshProductAndWarranties();
    } catch (err) {
      setError(err.message || 'Warranty saved, but failed to refresh view.');
    }
  }

  async function handleDeleteWarranty(warranty) {
    if (!window.confirm(`Delete "${warranty.warranty_type}" from ${warranty.provider}?`)) {
      return;
    }

    setError('');
    setFeedback('');
    try {
      await deleteWarranty(warranty.id);
      setFeedback('Warranty record deleted.');
      await refreshProductAndWarranties();
    } catch (err) {
      setError(err.message || 'Unable to delete warranty record.');
    }
  }

  function handleDocumentUploaded(uploadedDoc) {
    setUploadModalOpen(false);
    setError('');
    setDocuments((prev) => [uploadedDoc, ...prev]);
    setFeedback(`"${uploadedDoc.original_filename}" uploaded.`);
  }

  async function handleDeleteDocument(document) {
    if (!window.confirm(`Delete document "${document.original_filename}"?`)) {
      return;
    }

    setError('');
    setFeedback('');
    try {
      await deleteDocument(document.id);
      setDocuments((prev) => prev.filter((item) => item.id !== document.id));
      setFeedback(`"${document.original_filename}" deleted.`);
    } catch (err) {
      setError(err.message || 'Unable to delete document.');
    }
  }

  async function handleServiceSaved(_savedRecord, isEditing) {
    setServiceModalOpen(false);
    setEditingServiceRecord(null);
    setError('');
    setFeedback(isEditing ? 'Service record updated.' : 'Service record added.');

    try {
      await refreshServiceHistory();
    } catch (err) {
      setError(err.message || 'Service record saved, but failed to refresh history.');
    }
  }

  async function handleDeleteServiceRecord(record) {
    if (!window.confirm(`Delete service record from "${record.provider}" on ${record.service_date}?`)) {
      return;
    }

    setError('');
    setFeedback('');
    try {
      await deleteServiceRecord(record.id);
      setFeedback('Service record deleted.');
      await refreshServiceHistory();
    } catch (err) {
      setError(err.message || 'Unable to delete service record.');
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
              {product.model ? ` · ${product.model}` : ''} · {product.category_name} ·{' '}
              {formatDaysRemaining(product.warranty_status, product.warranty_days_remaining)}
            </p>
          </div>
        </div>

        <div className="actions-cell">
          <a
            href={getClaimPackPdfUrl(product.id)}
            className="btn-primary btn-link"
          >
            Download Claim Pack (PDF)
          </a>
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

      <WarrantiesSection
        warranties={warranties}
        onAdd={() => {
          setEditingWarranty(null);
          setWarrantyModalOpen(true);
        }}
        onEdit={(warranty) => {
          setEditingWarranty(warranty);
          setWarrantyModalOpen(true);
        }}
        onDelete={handleDeleteWarranty}
      />

      <ServiceRecordsSection
        records={serviceRecords}
        summary={costSummary}
        documents={documents}
        onAdd={() => {
          setEditingServiceRecord(null);
          setServiceModalOpen(true);
        }}
        onEdit={(record) => {
          setEditingServiceRecord(record);
          setServiceModalOpen(true);
        }}
        onDelete={handleDeleteServiceRecord}
        onPreviewDocument={setPreviewDocument}
      />

      <DocumentsSection
        documents={documents}
        onUploadClick={() => setUploadModalOpen(true)}
        onPreview={setPreviewDocument}
        onDelete={handleDeleteDocument}
      />

      {editModalOpen && (
        <ProductFormModal
          categories={categories}
          initialProduct={product}
          onClose={() => setEditModalOpen(false)}
          onSaved={async (updatedProduct) => {
            setProduct(updatedProduct);
            setEditModalOpen(false);
            setFeedback('Product details updated.');
            await refreshServiceHistory().catch(() => {});
          }}
        />
      )}

      {warrantyModalOpen && (
        <WarrantyFormModal
          productId={product.id}
          defaultStartDate={product.purchase_date}
          initialWarranty={editingWarranty}
          onClose={() => {
            setWarrantyModalOpen(false);
            setEditingWarranty(null);
          }}
          onSaved={handleWarrantySaved}
        />
      )}

      {serviceModalOpen && (
        <ServiceRecordFormModal
          productId={product.id}
          documents={documents}
          initialRecord={editingServiceRecord}
          onClose={() => {
            setServiceModalOpen(false);
            setEditingServiceRecord(null);
          }}
          onSaved={handleServiceSaved}
        />
      )}

      {uploadModalOpen && (
        <DocumentUploadModal
          productId={product.id}
          warranties={warranties}
          onClose={() => setUploadModalOpen(false)}
          onUploaded={handleDocumentUploaded}
        />
      )}

      {previewDocument && (
        <DocumentPreviewModal
          document={previewDocument}
          onClose={() => setPreviewDocument(null)}
        />
      )}
    </div>
  );
}
