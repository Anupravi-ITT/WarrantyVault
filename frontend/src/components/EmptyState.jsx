import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon = <Inbox size={18} />,
  title,
  description,
  action = null,
}) {
  return (
    <div className="state-box">
      <div className="state-box-icon" aria-hidden="true">
        {icon}
      </div>
      <h3>{title}</h3>
      {description && <p className="muted">{description}</p>}
      {action}
    </div>
  );
}
