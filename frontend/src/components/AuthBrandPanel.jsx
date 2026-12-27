import { BarChart3, CalendarCheck, FileText, ShieldCheck } from 'lucide-react';

export default function AuthBrandPanel() {
  return (
    <section className="auth-brand-panel" aria-label="WarrantyVault Overview">
      <div className="auth-shield-badge" aria-hidden="true">
        <ShieldCheck size={30} />
      </div>

      <div>
        <h2 className="auth-brand-title">WarrantyVault</h2>
        <p className="auth-brand-subtitle">
          Keep your products, warranties and service records in one place.
        </p>
      </div>

      <div className="auth-feature-row">
        <div className="auth-feature-item">
          <CalendarCheck size={18} />
          <span>Track Warranties</span>
        </div>
        <div className="auth-feature-item">
          <FileText size={18} />
          <span>Store Invoices</span>
        </div>
        <div className="auth-feature-item">
          <BarChart3 size={18} />
          <span>Analyze Costs</span>
        </div>
      </div>
    </section>
  );
}
