import { AlertCircle, BarChart3, Percent, PieChart, Wallet, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchCostAnalysis } from '../api/reports';
import DataTable from '../components/DataTable';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency } from '../utils/formatters';

const CHART_PALETTE = ['#3347B8', '#4F46E5', '#0EA5E9', '#16A34A', '#D97706', '#64748B'];

const TABLE_COLUMNS = [
  { key: 'product', label: 'Product' },
  { key: 'category', label: 'Category' },
  { key: 'purchase', label: 'Purchase Price' },
  { key: 'repairs', label: 'Repairs' },
  { key: 'repair_cost', label: 'Repair Cost' },
  { key: 'total', label: 'Ownership Total' },
  { key: 'ratio', label: 'Repair / Price', align: 'right' },
];

function CategoryDonutChart({ categories, totalSpend }) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  const segments = categories.reduce((acc, category, index) => {
    const prevOffset = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0;
    const fraction = Math.max(0, Number(category.share_percent || 0)) / 100;
    const segmentLength = fraction * circumference;
    acc.push({
      ...category,
      color: CHART_PALETTE[index % CHART_PALETTE.length],
      segmentLength,
      dashOffset: -prevOffset,
      nextOffset: prevOffset + segmentLength,
    });
    return acc;
  }, []);

  return (
    <div className="donut-layout">
      <div className="donut-wrapper">
        <svg viewBox="0 0 172 172" width="172" height="172" role="img" aria-label="Purchase spending by category">
          <circle cx="86" cy="86" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="22" />
          {segments.map((seg) => (
            <circle
              key={seg.category_id}
              cx="86"
              cy="86"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="22"
              strokeDasharray={`${seg.segmentLength} ${circumference}`}
              strokeDashoffset={seg.dashOffset}
              transform="rotate(-90 86 86)"
            />
          ))}
        </svg>
        <div className="donut-center">
          <strong>{formatCurrency(totalSpend)}</strong>
          <span>Total Spend</span>
        </div>
      </div>

      <div className="donut-legend">
        {segments.map((cat) => (
          <div key={cat.category_id} className="legend-row">
            <div className="legend-label">
              <span className="legend-swatch" style={{ backgroundColor: cat.color }} />
              <div>
                <strong>{cat.category_name}</strong>{' '}
                <span className="muted">
                  ({cat.product_count} {cat.product_count === 1 ? 'item' : 'items'})
                </span>
                <div className="table-subtext">Repairs: {formatCurrency(cat.total_repair_spend)}</div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <strong>{formatCurrency(cat.total_purchase_spend)}</strong>
              <div className="table-subtext">{cat.share_percent}%</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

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
    return <LoadingState message="Loading cost analysis..." />;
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

  return (
    <div className="page-stack">
      <PageHeader
        title="Cost Analysis"
        subtitle="Review purchase spending by category and compare each product's repair cost against its purchase price."
      />

      {error && (
        <div className="alert-error" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <section className="kpi-grid">
        <StatCard
          icon={<Wallet size={19} />}
          label="Total Purchase Spend"
          value={formatCurrency(totals.total_purchase_spend)}
          tone="indigo"
        />
        <StatCard
          icon={<Wrench size={19} />}
          label="Total Repair Spend"
          value={formatCurrency(totals.total_repair_spend)}
          tone="warning"
        />
        <StatCard
          icon={<BarChart3 size={19} />}
          label="Total Ownership Cost"
          value={formatCurrency(totals.total_ownership_cost)}
          tone="success"
        />
        <StatCard
          icon={<Percent size={19} />}
          label="Repair vs. Purchase"
          value={`${totals.repair_to_purchase_percent}%`}
          tone="indigo"
        />
      </section>

      <section className="card">
        <div className="section-header">
          <div>
            <h2 className="section-heading">Purchase Spending by Category</h2>
            <p className="muted">
              Distribution of active product purchase spend and repair totals across categories.
            </p>
          </div>
        </div>

        {byCategory.length === 0 ? (
          <EmptyState
            icon={<PieChart size={18} />}
            title="No active products yet"
            description="Add products to view spending breakdown by category."
          />
        ) : (
          <CategoryDonutChart
            categories={byCategory}
            totalSpend={totals.total_purchase_spend}
          />
        )}
      </section>

      <section className="card">
        <div className="section-header">
          <div>
            <h2 className="section-heading">Repair Cost vs. Purchase Price by Product</h2>
            <p className="muted">
              Spot high-maintenance items relative to their original purchase price.
            </p>
          </div>
        </div>

        {byProduct.length === 0 ? (
          <EmptyState
            icon={<BarChart3 size={18} />}
            title="No products to compare"
            description="Your products and repair ratios will appear here once added."
          />
        ) : (
          <DataTable columns={TABLE_COLUMNS}>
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
                  <div className="table-subtext">{row.brand}</div>
                </td>
                <td>{row.category_name}</td>
                <td>{formatCurrency(row.purchase_price)}</td>
                <td>{row.repair_count}</td>
                <td>{formatCurrency(row.total_repair_cost)}</td>
                <td><strong>{formatCurrency(row.total_ownership_cost)}</strong></td>
                <td className="text-right">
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
          </DataTable>
        )}
      </section>
    </div>
  );
}
