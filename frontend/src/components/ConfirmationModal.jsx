import { AlertTriangle } from 'lucide-react';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';

export default function ConfirmationModal({
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = true,
  confirming = false,
  onConfirm,
  onCancel,
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card modal-card-sm">
        <div className="modal-header">
          <div className="title-row">
            {destructive && <AlertTriangle size={18} color="#DC2626" />}
            <h2>{title}</h2>
          </div>
        </div>

        <p className="muted" style={{ marginBottom: '18px', fontSize: '14px' }}>
          {message}
        </p>

        <div className="modal-actions">
          <SecondaryButton onClick={onCancel} disabled={confirming}>
            {cancelLabel}
          </SecondaryButton>
          {destructive ? (
            <SecondaryButton variant="danger" onClick={onConfirm} disabled={confirming}>
              {confirming ? 'Processing...' : confirmLabel}
            </SecondaryButton>
          ) : (
            <PrimaryButton onClick={onConfirm} disabled={confirming}>
              {confirming ? 'Processing...' : confirmLabel}
            </PrimaryButton>
          )}
        </div>
      </div>
    </div>
  );
}
