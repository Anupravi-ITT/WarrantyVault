const VARIANT_CLASSES = {
  active: 'badge badge-success',
  expiring_soon: 'badge badge-warning',
  expired: 'badge badge-danger',
  none: 'badge badge-muted',
  inactive: 'badge badge-muted',
  admin: 'badge badge-info',
  user: 'badge badge-muted',
};

export default function StatusBadge({ variant, label }) {
  const className = VARIANT_CLASSES[variant] || 'badge badge-muted';
  return <span className={className}>{label}</span>;
}
