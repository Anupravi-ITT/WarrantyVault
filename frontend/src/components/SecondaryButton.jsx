export default function SecondaryButton({
  children,
  type = 'button',
  size = 'md',
  variant = 'secondary',
  className = '',
  ...props
}) {
  const variantClass =
    variant === 'danger-outline'
      ? 'btn-danger-outline'
      : variant === 'danger'
      ? 'btn-danger'
      : 'btn-secondary';

  return (
    <button
      type={type}
      className={`btn btn-${size} ${variantClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
