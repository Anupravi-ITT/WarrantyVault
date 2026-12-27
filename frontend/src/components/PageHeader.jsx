import { ArrowLeft } from 'lucide-react';
import SecondaryButton from './SecondaryButton';

export default function PageHeader({
  title,
  subtitle,
  badge = null,
  onBack = null,
  backLabel = 'Back',
  actions = null,
}) {
  return (
    <div className="page-header">
      <div className="page-header-left">
        {onBack && (
          <SecondaryButton size="sm" onClick={onBack}>
            <ArrowLeft size={14} />
            {backLabel}
          </SecondaryButton>
        )}
        <div>
          <div className="title-row">
            <h1 className="page-heading">{title}</h1>
            {badge}
          </div>
          {subtitle && <p className="page-subheading">{subtitle}</p>}
        </div>
      </div>

      {actions && <div className="actions-row">{actions}</div>}
    </div>
  );
}
