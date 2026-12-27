import { Search } from 'lucide-react';

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
}) {
  return (
    <div className="input-with-icon">
      <span className="input-leading-icon" aria-hidden="true">
        <Search size={15} />
      </span>
      <input
        type="search"
        className="form-control"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
    </div>
  );
}
