import { useEffect, useState } from 'react';
import { fetchCostAnalysis } from '../api/reports';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency } from '../utils/formatters';

export default function CostAnalysisPage({ onSelectProduct }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchCostAnalysis()
      .then((data) => {
        if (active) setAnalysis(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load cost analysis.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="card">
        <p className="muted">Loading cost analysis...</p>
      </div>
    );
  }

  const totals = analysis?.totals || {
    product_count: 0,
    total_purchase_spend: 0,
    total_repair_spend: 0,
    total_ownership_cost: 0,
    repair_to_purchase_percent: 0,
  };
  const byCategory = analysis?.by_category || [];
  const byProduct = analysis?.by_product || [];

  const summaryCards = [
    { label: 'Total Purchase Spend', value: formatCurrency(totals.total_purchase_spend) },
    { label: 'Total Repair Spend', value: formatCurrency(totals.total_repair_spend) },
    { label: 'Total Ownership Cost', value: formatCurrency(totals.total_ownership_cost) },
    { label: 'Repair vs. Purchase', value: `${totals.repair_to_purchase_percent}%` },
  ];

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Cost Analysis</h1>
          <p className="muted">
            Review purchase spending by category and compare each product&apos;s repair cost against its purchase price.
          </p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <section className="kpi-grid">
        {summaryCards.map((card) => (
          <div key={card.label} className="kpi-card">
            <span className="kpi-label">{card.label}</span>
            <strong className="kpi-value">{card.value}</strong>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="section-header">
          <div>
            <h2>Purchase Spending by Category</h2>
            <p className="muted">Distribution of active product purchase spend and repair totals across categories.</p>
          </div>
        </div>

        {byCategory.length === 0 ? (
          <div className="empty-state">
            <h3>No active products yet</h3>
            <p className="muted">Add products to view spending breakdown by category.</p>
          </div>
        ) : (
          <div className="warranty-list">
            {byCategory.map((category) => (
              <div key={category.category_id} className="analysis-bar-row">
                <div className="analysis-bar-header">
                  <div>
                    <strong>{category.category_name}</strong>{' '}
                    <span className="muted">
                      ({category.product_count} {category.product_count === 1 ? 'item' : 'items'})
                    </span>
                  </div>
                  <div className="analysis-bar-values">
                    <strong>{formatCurrency(category.total_purchase_spend)}</strong>
                    <span className="muted">
                      {' '}
                      · Repairs: {formatCurrency(category.total_repair_spend)} ({category.share_percent}%)
                    </span>
                  </div>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(100, category.share_percent)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <div className="section-header">
          <div>
            <h2>Repair Cost vs. Purchase Price by Product</h2>
            <p className="muted">Spot high-maintenance items relative to their original purchase price.</p>
          </div>
        </div>

        {byProduct.length === 0 ? (
          <div className="empty-state">
            <h3>No products to compare</h3>
            <p className="muted">Your products and repair ratios will appear here once added.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Purchase Price</th>
                  <th>Repairs</th>
                  <th>Repair Cost</th>
                  <th>Ownership Total</th>
                  <th>Repair / Price</th>
                </tr>
              </thead>
              <tbody>
                {byProduct.map((row) => (
                  <tr key={row.product_id}>
                    <td>
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => onSelectProduct(row.product_id)}
                      >
                        {row.name}
                      </button>
                      <div className="muted table-subtext">{row.brand}</div>
                    </td>
                    <td>{row.category_name}</td>
                    <td>{formatCurrency(row.purchase_price)}</td>
                    <td>{row.repair_count}</td>
                    <td>{formatCurrency(row.total_repair_cost)}</td>
                    <td><strong>{formatCurrency(row.total_ownership_cost)}</strong></td>
                    <td>
                      <StatusBadge
                        variant={
                          row.repair_ratio_percent >= 25
                            ? 'danger'
                            : row.repair_ratio_percent > 0
                            ? 'warning'
                            : 'active'
                        }
                        label={`${row.repair_ratio_percent}%`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
