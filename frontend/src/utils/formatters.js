export function formatCurrency(amount) {
  const numericAmount = Number(amount || 0);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericAmount);

  return `Rs. ${formatted}`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getWarrantyStatusLabel(status) {
  switch (status) {
    case 'active':
      return 'Active';
    case 'expiring_soon':
      return 'Expiring Soon';
    case 'expired':
      return 'Expired';
    case 'none':
      return 'No Warranty';
    default:
      return 'Unknown';
  }
}

export function formatDaysRemaining(status, daysRemaining) {
  if (status === 'none' || daysRemaining === null || daysRemaining === undefined) {
    return 'No coverage recorded';
  }

  if (daysRemaining === 0) {
    return 'Expires today';
  }

  if (daysRemaining === 1) {
    return '1 day remaining';
  }

  if (daysRemaining > 1) {
    return `${daysRemaining} days remaining`;
  }

  const overdueDays = Math.abs(daysRemaining);
  return overdueDays === 1 ? 'Expired 1 day ago' : `Expired ${overdueDays} days ago`;
}

export function getDocumentTypeLabel(documentType) {
  switch (documentType) {
    case 'invoice':
      return 'Purchase Invoice';
    case 'warranty_certificate':
      return 'Warranty Certificate';
    case 'service_receipt':
      return 'Service Receipt';
    case 'other':
      return 'Other Document';
    default:
      return 'Document';
  }
}

export function formatFileSize(bytes) {
  const size = Number(bytes || 0);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}
