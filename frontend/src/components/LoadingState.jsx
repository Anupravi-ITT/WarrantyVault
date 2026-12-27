import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="card state-box">
      <div className="state-box-icon" aria-hidden="true">
        <Loader2 size={18} />
      </div>
      <p className="muted">{message}</p>
    </div>
  );
}
