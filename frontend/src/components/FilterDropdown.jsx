export default function FilterDropdown({
  value,
  onChange,
  options,
  ariaLabel,
}) {
  return (
    <select
      className="form-control"
      value={value}
      onChange={onChange}
      aria-label={ariaLabel}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
