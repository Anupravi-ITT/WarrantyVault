import {
  AlertCircle,
  Archive,
  BarChart3,
  CheckCircle2,
  Download,
  FileText,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Wallet,
  Wrench,
} from 'lucide-react';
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
import ConfirmationModal from '../components/ConfirmationModal';
import DocumentPreviewModal from '../components/DocumentPreviewModal';
import DocumentsSection from '../components/DocumentsSection';
import DocumentUploadModal from '../components/DocumentUploadModal';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import ProductFormModal from '../components/ProductFormModal';
import SecondaryButton from '../components/SecondaryButton';
import ServiceRecordFormModal from '../components/ServiceRecordFormModal';
import ServiceRecordsSection from '../components/ServiceRecordsSection';
import StatCard from '../components/StatCard';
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
  const [activeTab, setActiveTab] = useState('warranties');

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [warrantyModalOpen, setWarrantyModalOpen] = useState(false);
  const [editingWarranty, setEditingWarranty] = useState(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [previewDocument, setPreviewDocument] = useState(null);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceRecord, setEditingServiceRecord] = useState(null);

  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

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

  function handleDocumentUploaded(uploadedDoc) {
    setUploadModalOpen(false);
    setError('');
    setDocuments((prev) => [uploadedDoc, ...prev]);
    setFeedback(`"${uploadedDoc.original_filename}" uploaded.`);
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

  async function confirmDeletion() {
    if (!pendingDelete) return;
    setDeleting(true);
    setError('');
    setFeedback('');

    try {
      if (pendingDelete.kind === 'warranty') {
        await deleteWarranty(pendingDelete.item.id);
        setFeedback('Warranty record deleted.');
        await refreshProductAndWarranties();
      } else if (pendingDelete.kind === 'document') {
        await deleteDocument(pendingDelete.item.id);
        setDocuments((prev) => prev.filter((doc) => doc.id !== pendingDelete.item.id));
        setFeedback(`"${pendingDelete.item.original_filename}" deleted.`);
      } else if (pendingDelete.kind === 'service') {
        await deleteServiceRecord(pendingDelete.item.id);
        setFeedback('Service record deleted.');
        await refreshServiceHistory();
      }
      setPendingDelete(null);
    } catch (err) {
      setError(err.message || 'Unable to delete item.');
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <LoadingState message="Loading product details..." />;
  }

  if (error && !product) {
    return (
      <div className="page-stack">
        <PageHeader title="Product Not Found" onBack={onBack} backLabel="Back to Products" />
        <div className="alert-error" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'warranties', label: `Warranties (${warranties.length})`, icon: ShieldCheck },
    { id: 'service', label: `Service History (${serviceRecords.length})`, icon: Wrench },
    { id: 'documents', label: `Documents (${documents.length})`, icon: FileText },
    { id: 'cost', label: 'Cost Summary', icon: BarChart3 },
  ];

  const effectiveSummary = costSummary || {
    purchase_price: product.purchase_price,
    total_service_cost: 0,
    total_ownership_cost: product.purchase_price,
    total_repairs: 0,
  };

  return (
    <div className="page-stack">
      <PageHeader
        title={product.name}
        subtitle={`${product.brand}${product.model ? ` · ${product.model}` : ''} · ${product.category_name} · ${formatDaysRemaining(
          product.warranty_status,
          product.warranty_days_remaining
        )}`}
        onBack={onBack}
        badge={
          <>
            <StatusBadge
              variant={product.warranty_status}
              label={getWarrantyStatusLabel(product.warranty_status)}
            />
            {product.is_archived && <StatusBadge variant="inactive" label="Archived" />}
          </>
        }
        actions={
          <>
            <a href={getClaimPackPdfUrl(product.id)} className="btn btn-md btn-primary">
              <Download size={15} />
              Download Claim Pack (PDF)
            </a>
            <SecondaryButton onClick={() => setEditModalOpen(true)}>
              <Pencil size={14} />
              Edit Product
            </SecondaryButton>
            <SecondaryButton onClick={handleArchiveToggle}>
              {product.is_archived ? <RotateCcw size={14} /> : <Archive size={14} />}
              {product.is_archived ? 'Restore' : 'Archive'}
            </SecondaryButton>
          </>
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
        <div className="section-header">
          <div>
            <h2 className="section-heading">Purchase &amp; Identification Details</h2>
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

      <section className="card">
        <div className="detail-tabs" role="tablist" aria-label="Product sections">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`detail-tab ${activeTab === tab.id ? 'detail-tab-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'warranties' && (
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
            onDelete={(warranty) =>
              setPendingDelete({
                kind: 'warranty',
                item: warranty,
                title: 'Delete Warranty Record',
                message: `Delete "${warranty.warranty_type}" from ${warranty.provider}? This action cannot be undone.`,
              })
            }
          />
        )}

        {activeTab === 'service' && (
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
            onDelete={(record) =>
              setPendingDelete({
                kind: 'service',
                item: record,
                title: 'Delete Service Record',
                message: `Delete service record from "${record.provider}" on ${record.service_date}?`,
              })
            }
            onPreviewDocument={setPreviewDocument}
          />
        )}

        {activeTab === 'documents' && (
          <DocumentsSection
            documents={documents}
            onUploadClick={() => setUploadModalOpen(true)}
            onPreview={setPreviewDocument}
            onDelete={(doc) =>
              setPendingDelete({
                kind: 'document',
                item: doc,
                title: 'Delete Document',
                message: `Delete "${doc.original_filename}"? This file will be permanently removed.`,
              })
            }
          />
        )}

        {activeTab === 'cost' && (
          <div>
            <div className="section-header">
              <div>
                <h2 className="section-heading">Ownership Cost Summary</h2>
                <p className="muted">
                  Combined purchase price and logged service expenses for this product.
                </p>
              </div>
            </div>
            <div className="kpi-grid">
              <StatCard
                icon={<Wallet size={19} />}
                label="Purchase Cost"
                value={formatCurrency(effectiveSummary.purchase_price)}
                tone="indigo"
              />
              <StatCard
                icon={<Wrench size={19} />}
                label={`Repair Cost (${effectiveSummary.total_repairs})`}
                value={formatCurrency(effectiveSummary.total_service_cost)}
                tone={effectiveSummary.total_service_cost > 0 ? 'warning' : 'success'}
              />
              <StatCard
                icon={<BarChart3 size={19} />}
                label="Total Ownership Cost"
                value={formatCurrency(effectiveSummary.total_ownership_cost)}
                tone="indigo"
              />
            </div>
          </div>
        )}
      </section>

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

      {pendingDelete && (
        <ConfirmationModal
          title={pendingDelete.title}
          message={pendingDelete.message}
          confirmLabel="Delete"
          confirming={deleting}
          onConfirm={confirmDeletion}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
