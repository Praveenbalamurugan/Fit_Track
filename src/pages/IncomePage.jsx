import React, { useMemo, useState } from 'react';
import { INCOME_CATEGORIES, getCategoryMeta } from '../data/constants';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDate, getMonthKey, getMonthLabel } from '../utils/formatters';
import ChartCanvas from '../components/common/ChartCanvas';
import EmptyState from '../components/common/EmptyState';

export default function IncomePage({ onOpenTransactionModal, onEditTransaction }) {
  const { state, selectedMonth, metrics, deleteTransaction } = useFinance();
  const currency = state.settings.currency;

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [monthScope, setMonthScope] = useState('all');
  const [search, setSearch] = useState('');

  const incomeTransactions = useMemo(
    () =>
      state.transactions
        .filter((tx) => tx.type === 'income')
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.transactions]
  );

  const visibleTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incomeTransactions.filter((tx) => {
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (monthScope === 'selected' && getMonthKey(tx.date) !== selectedMonth) return false;
      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.paymentMethod.toLowerCase().includes(q)
      );
    });
  }, [incomeTransactions, categoryFilter, monthScope, selectedMonth, search]);

  const categoryBreakdown = useMemo(() => {
    const sourceMap =
      monthScope === 'selected' ? metrics.incomeCategoryMonth : metrics.incomeCategoryAll;
    const denominator = monthScope === 'selected' ? metrics.monthIncome : metrics.totalIncome;
    return INCOME_CATEGORIES.map((cat) => {
      const amount = sourceMap[cat.id] || 0;
      const pct = denominator > 0 ? (amount / denominator) * 100 : 0;
      return { ...cat, amount, pct };
    });
  }, [monthScope, metrics]);

  const avgMonthlyIncome = useMemo(() => {
    const uniqueMonths = new Set(incomeTransactions.map((tx) => getMonthKey(tx.date)));
    if (uniqueMonths.size === 0) return 0;
    return metrics.totalIncome / uniqueMonths.size;
  }, [incomeTransactions, metrics.totalIncome]);

  const topSource = useMemo(() => {
    const sorted = categoryBreakdown.slice().sort((a, b) => b.amount - a.amount);
    return sorted[0]?.amount > 0 ? sorted[0] : null;
  }, [categoryBreakdown]);

  const chartData = useMemo(
    () => ({
      labels: categoryBreakdown.map((c) => c.label),
      datasets: [
        {
          label: 'Income',
          data: categoryBreakdown.map((c) => c.amount),
          backgroundColor: categoryBreakdown.map((c) => c.color),
          borderRadius: 8
        }
      ]
    }),
    [categoryBreakdown]
  );

  return (
    <div className="d-flex flex-column gap-4 anim-fade-up">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h2 className="h4 fw-bold mb-1">Income Management</h2>
          <p className="text-body-secondary small mb-0">
            Monitor salary, freelancing, business, investments, and secondary revenue streams.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2 align-items-center">
          <div className="btn-group btn-group-sm" role="group" aria-label="Income period scope">
            <button
              type="button"
              className={`btn ${monthScope === 'all' ? 'btn-navy' : 'btn-outline-secondary'}`}
              onClick={() => setMonthScope('all')}
            >
              All Time
            </button>
            <button
              type="button"
              className={`btn ${monthScope === 'selected' ? 'btn-navy' : 'btn-outline-secondary'}`}
              onClick={() => setMonthScope('selected')}
            >
              {getMonthLabel(selectedMonth, true)}
            </button>
          </div>

          <button
            type="button"
            className="btn btn-emerald btn-sm rounded-3 px-3 py-2"
            onClick={() => onOpenTransactionModal('income', true)}
          >
            <i className="bi bi-plus-lg me-2" />
            Add Income
          </button>
        </div>
      </div>

      {/* Income Summary Cards */}
      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <span className="text-body-secondary small fw-semibold">Total Income (All-Time)</span>
            <div className="kpi-value font-mono-num text-emerald mt-2">
              {formatCurrency(metrics.totalIncome, currency)}
            </div>
            <small className="text-body-secondary">{incomeTransactions.length} credits recorded</small>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <span className="text-body-secondary small fw-semibold">
              {getMonthLabel(selectedMonth)} Income
            </span>
            <div className="kpi-value font-mono-num mt-2">
              {formatCurrency(metrics.monthIncome, currency)}
            </div>
            <small className="text-emerald">Selected month inflow</small>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <span className="text-body-secondary small fw-semibold">Avg. Monthly Income</span>
            <div className="kpi-value font-mono-num mt-2">
              {formatCurrency(avgMonthlyIncome, currency)}
            </div>
            <small className="text-body-secondary">Across active months</small>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <span className="text-body-secondary small fw-semibold">Top Income Stream</span>
            <div className="kpi-value mt-2">{topSource ? topSource.label : '—'}</div>
            <small className="text-body-secondary font-mono-num">
              {topSource ? formatCurrency(topSource.amount, currency) : 'No income yet'}
            </small>
          </div>
        </div>
      </div>

      {incomeTransactions.length === 0 ? (
        <EmptyState
          variant="income"
          title="No Income Entries Recorded"
          description="Add your Salary, Freelancing, Business, or Investment income to track cashflow growth."
          actionLabel="Add First Income"
          onAction={() => onOpenTransactionModal('income', true)}
        />
      ) : (
        <>
          {/* Category Breakdown + Bar Chart */}
          <div className="row g-3">
            <div className="col-lg-6">
              <div className="ft-card p-3 p-md-4 h-100">
                <h5 className="fw-bold mb-1">Income by Category</h5>
                <small className="text-body-secondary d-block mb-3">
                  Click any category to filter the income ledger below
                </small>
                <div className="d-flex flex-column gap-3">
                  {categoryBreakdown.map((cat) => {
                    const active = categoryFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        className={`text-start p-3 rounded-3 border bg-transparent transition ${
                          active ? 'border-success shadow-sm' : ''
                        }`}
                        style={{
                          borderColor: active ? '#10B981' : 'var(--ft-border)',
                          backgroundColor: active ? 'var(--ft-emerald-soft)' : undefined
                        }}
                        onClick={() => setCategoryFilter(active ? 'all' : cat.id)}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <div className="d-flex align-items-center gap-2">
                            <span
                              className="rounded-3 d-inline-flex align-items-center justify-content-center"
                              style={{
                                width: '32px',
                                height: '32px',
                                backgroundColor: cat.bgLight,
                                color: cat.color
                              }}
                            >
                              <i className={`bi ${cat.icon}`} />
                            </span>
                            <span className="fw-semibold">{cat.label}</span>
                          </div>
                          <div className="text-end">
                            <span className="fw-bold font-mono-num">
                              {formatCurrency(cat.amount, currency)}
                            </span>
                            <span className="text-body-secondary small ms-2">
                              ({cat.pct.toFixed(1)}%)
                            </span>
                          </div>
                        </div>
                        <div className="ft-progress" style={{ height: '7px' }}>
                          <div
                            className="ft-progress-bar"
                            style={{ width: `${cat.pct}%`, backgroundColor: cat.color }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="ft-card p-3 p-md-4 h-100">
                <h5 className="fw-bold mb-1">Category Distribution</h5>
                <small className="text-body-secondary d-block mb-3">
                  {monthScope === 'selected'
                    ? `${getMonthLabel(selectedMonth)} income streams`
                    : 'All-time income distribution'}
                </small>
                <ChartCanvas
                  type="bar"
                  data={chartData}
                  heightClass="chart-box-lg"
                  options={{ plugins: { legend: { display: false } } }}
                  ariaLabel="Income by category bar chart"
                />
              </div>
            </div>
          </div>

          {/* Income Transactions Table */}
          <div className="ft-card p-3 p-md-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h5 className="fw-bold mb-0">
                  Income Ledger {categoryFilter !== 'all' ? `• ${categoryFilter}` : ''}
                </h5>
                <small className="text-body-secondary">
                  Showing {visibleTransactions.length} entries
                </small>
              </div>
              <div className="d-flex flex-wrap gap-2">
                {categoryFilter !== 'all' && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary rounded-3"
                    onClick={() => setCategoryFilter('all')}
                  >
                    Clear Category
                  </button>
                )}
                <input
                  type="search"
                  className="form-control form-control-sm"
                  style={{ width: '220px' }}
                  placeholder="Search income..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {visibleTransactions.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Source / Title</th>
                      <th>Category</th>
                      <th>Method</th>
                      <th>Date</th>
                      <th className="text-end">Amount</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleTransactions.map((tx) => {
                      const meta = getCategoryMeta('income', tx.category);
                      return (
                        <tr key={tx.id}>
                          <td>
                            <div className="fw-semibold">{tx.title}</div>
                            {tx.notes && <div className="small text-body-secondary">{tx.notes}</div>}
                          </td>
                          <td>
                            <span
                              className="category-badge-pill"
                              style={{ backgroundColor: meta.bgLight, color: meta.color }}
                            >
                              <i className={`bi ${meta.icon}`} />
                              {tx.category}
                            </span>
                          </td>
                          <td className="small text-body-secondary">{tx.paymentMethod}</td>
                          <td className="small text-body-secondary">{formatDate(tx.date)}</td>
                          <td className="text-end fw-bold font-mono-num text-emerald">
                            +{formatCurrency(tx.amount, currency)}
                          </td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-1">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary rounded-3"
                                onClick={() => onEditTransaction(tx)}
                                aria-label={`Edit ${tx.title}`}
                              >
                                <i className="bi bi-pencil" />
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger rounded-3"
                                onClick={() => deleteTransaction(tx)}
                                aria-label={`Delete ${tx.title}`}
                              >
                                <i className="bi bi-trash" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-body-secondary small">
                No income records match the current filter.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
