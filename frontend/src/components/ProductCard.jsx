import { Archive, Eye, Pencil, RotateCcw } from 'lucide-react';
import {
  formatCurrency,
  formatDate,
  formatDaysRemaining,
  getWarrantyStatusLabel,
} from '../utils/formatters';
import SecondaryButton from './SecondaryButton';
import StatusBadge from './StatusBadge';

export default function ProductCard({
  product,
  onView,
  onEdit,
  onArchiveToggle,
}) {
  return (
    <article className="product-mobile-card">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <button
            type="button"
            className="link-btn"
            style={{ fontSize: '15px' }}
            onClick={() => onView(product.id)}
          >
            {product.name}
          </button>
          <div className="table-subtext">
            {product.brand}
            {product.model ? ` · ${product.model}` : ''}
          </div>
        </div>
        <StatusBadge
          variant={product.warranty_status}
          label={getWarrantyStatusLabel(product.warranty_status)}
        />
      </div>

      <div className="product-mobile-meta">
        <div>
          <span className="detail-label">Category</span>
          <div>{product.category_name}</div>
        </div>
        <div>
          <span className="detail-label">Purchased</span>
          <div>{formatDate(product.purchase_date)}</div>
        </div>
        <div>
          <span className="detail-label">Price</span>
          <div><strong>{formatCurrency(product.purchase_price)}</strong></div>
        </div>
        <div>
          <span className="detail-label">Coverage</span>
          <div className="table-subtext">
            {formatDaysRemaining(product.warranty_status, product.warranty_days_remaining)}
          </div>
        </div>
      </div>

      <div className="actions-row">
        <SecondaryButton size="sm" onClick={() => onView(product.id)}>
          <Eye size={13} />
          View
        </SecondaryButton>
        <SecondaryButton size="sm" onClick={() => onEdit(product)}>
          <Pencil size={13} />
          Edit
        </SecondaryButton>
        <SecondaryButton size="sm" onClick={() => onArchiveToggle(product)}>
          {product.is_archived ? <RotateCcw size={13} /> : <Archive size={13} />}
          {product.is_archived ? 'Restore' : 'Archive'}
        </SecondaryButton>
      </div>
    </article>
  );
}
