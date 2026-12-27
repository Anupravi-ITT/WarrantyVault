export default function FormField({
  label,
  required = false,
  error = '',
  hint = '',
  className = '',
  children,
}) {
  return (
    <label className={`form-field ${className}`.trim()}>
      {label && (
        <span className="form-label">
          {label}
          {required ? ' *' : ''}
        </span>
      )}
      {children}
      {error && (
        <span className="field-error" role="alert">
          {error}
        </span>
      )}
      {!error && hint && <span className="muted">{hint}</span>}
    </label>
  );
}
