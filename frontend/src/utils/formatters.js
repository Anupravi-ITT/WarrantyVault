export function formatCurrency(amount) {
  const numericAmount = Number(amount || 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(numericAmount);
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
