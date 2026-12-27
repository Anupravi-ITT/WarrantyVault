export default function StatCard({
  icon,
  label,
  value,
  tone = 'indigo',
}) {
  return (
    <div className="stat-card">
      {icon && <div className={`stat-icon stat-icon-${tone}`}>{icon}</div>}
      <div className="stat-body">
        <strong className="stat-value">{value}</strong>
        <span className="stat-label">{label}</span>
      </div>
    </div>
  );
}
