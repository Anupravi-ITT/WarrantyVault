export default function PrimaryButton({
  children,
  type = 'button',
  size = 'md',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      className={`btn btn-${size} btn-primary ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
