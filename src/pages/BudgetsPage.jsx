import React, { useEffect, useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import {
  formatCurrency,
  getCurrencyConfig,
  getLastNMonths,
  getMonthKey,
  getMonthLabel
} from '../utils/formatters';
import ChartCanvas from '../components/common/ChartCanvas';

export default function BudgetsPage() {
  const { state, selectedMonth, metrics, updateMonthlyBudget, updateCategoryBudget, showToast } =
    useFinance();
  const currency = state.settings.currency;
  const currencyCfg = getCurrencyConfig(currency);

  const [monthlyInput, setMonthlyInput] = useState(String(state.monthlyBudget || ''));
  const [editingCategory, setEditingCategory] = useState(null);
  const [catInput, setCatInput] = useState('');

  useEffect(() => {
    setMonthlyInput(state.monthlyBudget ? String(state.monthlyBudget) : '');
  }, [state.monthlyBudget]);

  const handleSaveMonthlyBudget = (e) => {
    e.preventDefault();
    const numeric = Number(monthlyInput);
    if (!Number.isFinite(numeric) || numeric < 0) {
      showToast('Enter a valid non-negative monthly budget amount.', 'danger');
      return;
    }
    updateMonthlyBudget(numeric);
  };

  const openCategoryModal = (row) => {
    setEditingCategory(row);
    setCatInput(row.limit > 0 ? String(row.limit) : '');
  };

  const handleSaveCategoryBudget = (e) => {
    e.preventDefault();
    if (!editingCategory) return;
    const numeric = Number(catInput);
    if (catInput !== '' && (!Number.isFinite(numeric) || numeric < 0)) {
      showToast('Enter a valid positive budget limit or leave 0 to remove.', 'danger');
      return;
    }
    updateCategoryBudget(editingCategory.id, numeric || 0);
    setEditingCategory(null);
  };

  const totalCategoryAllocated = useMemo(
    () => metrics.categoryBudgetRows.reduce((sum, row) => sum + row.limit, 0),
    [metrics.categoryBudgetRows]
  );

  // 6-Month Budget vs Actual Spending Comparison
  const comparisonRows = useMemo(() => {
    const months = getLastNMonths(6, selectedMonth);
    return months.map((m) => {
      const actual = state.transactions
        .filter((tx) => tx.type === 'expense' && getMonthKey(tx.date) === m)
        .reduce((sum, tx) => sum + Number(tx.amount), 0);
      const limit = metrics.monthlyBudgetLimit;
      const variance = limit - actual;
      const pct = limit > 0 ? (actual / limit) * 100 : 0;
      return { monthKey: m, label: getMonthLabel(m, true), limit, actual, variance, pct };
    });
  }, [state.transactions, selectedMonth, metrics.monthlyBudgetLimit]);

  const comparisonChartData = useMemo(
    () => ({
      labels: comparisonRows.map((r) => r.label),
      datasets: [
        {
          label: 'Monthly Budget Cap',
          data: comparisonRows.map((r) => r.limit),
          backgroundColor: '#0EA5E9',
          borderRadius: 7,
          barPercentage: 0.65
        },
        {
          label: 'Actual Spending',
          data: comparisonRows.map((r) => r.actual),
          backgroundColor: comparisonRows.map((r) =>
            r.limit > 0 && r.actual > r.limit
              ? '#EF4444'
              : r.limit > 0 && r.actual >= r.limit * 0.8
                ? '#F59E0B'
                : '#10B981'
          ),
          borderRadius: 7,
          barPercentage: 0.65
        }
      ]
    }),
    [comparisonRows]
  );

  const overallBarColor =
    metrics.overallBudgetStatus === 'danger'
      ? '#EF4444'
      : metrics.overallBudgetStatus === 'warning'
        ? '#F59E0B'
        : '#10B981';

  return (
    <div className="d-flex flex-column gap-4 anim-fade-up">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h2 className="h4 fw-bold mb-1">Smart Budget Management</h2>
          <p className="text-body-secondary small mb-0">
            Configure monthly caps, monitor category limits, and catch overspending early.
          </p>
        </div>
        <span className="badge bg-emerald-soft px-3 py-2 rounded-pill">
          Tracking Period: {getMonthLabel(selectedMonth)}
        </span>
      </div>

      {/* Warning Banner when approaching or exceeding limits */}
      {(metrics.overallBudgetStatus === 'warning' ||
        metrics.overallBudgetStatus === 'danger' ||
        metrics.budgetWarnings.length > 0) && (
        <div
          className="ft-card p-3 p-md-4 border-warning border-opacity-50"
          role="alert"
        >
          <div className="d-flex align-items-start gap-3">
            <div className="kpi-icon-pill bg-warning-soft">
              <i className="bi bi-exclamation-triangle-fill" />
            </div>
            <div>
              <h6 className="fw-bold mb-1">Spending Approaching or Exceeding Budget Limit</h6>
              <p className="text-body-secondary small mb-2">
                Proactive threshold alert triggered at 80% utilization for{' '}
                {getMonthLabel(selectedMonth)}:
              </p>
              <div className="d-flex flex-wrap gap-2">
                {(metrics.overallBudgetStatus === 'warning' ||
                  metrics.overallBudgetStatus === 'danger') && (
                  <span
                    className={`badge rounded-pill px-3 py-2 ${
                      metrics.overallBudgetStatus === 'danger' ? 'bg-danger' : 'bg-warning text-dark'
                    }`}
                  >
                    Overall Budget: {Math.round(metrics.monthlyBudgetPercent)}% used
                  </span>
                )}
                {metrics.budgetWarnings.map((w) => (
                  <span
                    key={w.id}
                    className={`badge rounded-pill px-3 py-2 ${
                      w.status === 'danger' ? 'bg-danger' : 'bg-warning text-dark'
                    }`}
                  >
                    {w.label}: {Math.round(w.percent)}% used (
                    {w.remaining < 0
                      ? `${formatCurrency(Math.abs(w.remaining), currency)} over`
                      : `${formatCurrency(w.remaining, currency)} left`}
                    )
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Overall Monthly Budget Card + Set Monthly Budget Form */}
      <div className="row g-3">
        <div className="col-lg-7">
          <div className="ft-card p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h5 className="fw-bold mb-1">Monthly Budget Overview</h5>
                <small className="text-body-secondary">
                  {getMonthLabel(selectedMonth)} spending vs monthly limit
                </small>
              </div>
              <span
                className={`badge rounded-pill px-3 py-2 ${
                  metrics.overallBudgetStatus === 'danger'
                    ? 'bg-danger-soft'
                    : metrics.overallBudgetStatus === 'warning'
                      ? 'bg-warning-soft'
                      : metrics.overallBudgetStatus === 'safe'
                        ? 'bg-emerald-soft'
                        : 'bg-body-secondary text-body'
                }`}
              >
                {metrics.overallBudgetStatus === 'danger'
                  ? 'Over Budget'
                  : metrics.overallBudgetStatus === 'warning'
                    ? 'Approaching Limit'
                    : metrics.overallBudgetStatus === 'safe'
                      ? 'On Track'
                      : 'Not Configured'}
              </span>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-4">
                <div className="text-body-secondary small">Budget Limit</div>
                <div className="fw-bold fs-5 font-mono-num">
                  {formatCurrency(metrics.monthlyBudgetLimit, currency)}
                </div>
              </div>
              <div className="col-4">
                <div className="text-body-secondary small">Used Budget</div>
                <div className="fw-bold fs-5 font-mono-num text-danger">
                  {formatCurrency(metrics.monthExpenses, currency)}
                </div>
              </div>
              <div className="col-4">
                <div className="text-body-secondary small">
                  {metrics.monthlyBudgetRemaining >= 0 ? 'Remaining' : 'Over By'}
                </div>
                <div
                  className={`fw-bold fs-5 font-mono-num ${
                    metrics.monthlyBudgetRemaining >= 0 ? 'text-emerald' : 'text-danger'
                  }`}
                >
                  {formatCurrency(Math.abs(metrics.monthlyBudgetRemaining), currency)}
                </div>
              </div>
            </div>

            <div className="ft-progress mb-2" style={{ height: '12px' }}>
              <div
                className="ft-progress-bar"
                style={{
                  width: `${Math.min(100, metrics.monthlyBudgetPercent)}%`,
                  backgroundColor: overallBarColor
                }}
              />
            </div>

            <div className="d-flex justify-content-between small text-body-secondary">
              <span>{metrics.monthlyBudgetPercent.toFixed(1)}% utilized</span>
              <span>
                Category caps sum: {formatCurrency(totalCategoryAllocated, currency)}
              </span>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="ft-card p-3 p-md-4 h-100">
            <h5 className="fw-bold mb-1">Set Monthly Budget</h5>
            <p className="text-body-secondary small mb-3">
              Define your overall target spending cap per month.
            </p>
            <form onSubmit={handleSaveMonthlyBudget}>
              <label htmlFor="monthly-budget-input" className="form-label small fw-semibold">
                Monthly Budget Limit ({currencyCfg.code})
              </label>
              <div className="input-group mb-3">
                <span className="input-group-text fw-bold">{currencyCfg.symbol}</span>
                <input
                  id="monthly-budget-input"
                  type="number"
                  min="0"
                  step="any"
                  className="form-control font-mono-num"
                  placeholder="e.g., 60000"
                  value={monthlyInput}
                  onChange={(e) => setMonthlyInput(e.target.value)}
                />
              </div>
              <div className="d-flex flex-wrap gap-2">
                <button type="submit" className="btn btn-emerald rounded-3 px-4">
                  <i className="bi bi-check2-circle me-2" />
                  Save Monthly Budget
                </button>
                {[40000, 60000, 80000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className="btn btn-outline-secondary btn-sm rounded-3 font-mono-num"
                    onClick={() => {
                      setMonthlyInput(String(preset));
                      updateMonthlyBudget(preset);
                    }}
                  >
                    {formatCurrency(preset, currency)}
                  </button>
                ))}
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Category-wise Budget Cards */}
      <div className="ft-card p-3 p-md-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-0">Category-Wise Budgets</h5>
            <small className="text-body-secondary">
              Set custom monthly spending limits for each expense category
            </small>
          </div>
        </div>

        <div className="row g-3">
          {metrics.categoryBudgetRows.map((row) => {
            const barColor =
              row.status === 'danger'
                ? '#EF4444'
                : row.status === 'warning'
                  ? '#F59E0B'
                  : '#10B981';
            return (
              <div key={row.id} className="col-md-6 col-xl-3">
                <div
                  className="p-3 rounded-4 border h-100 d-flex flex-column justify-content-between"
                  style={{
                    backgroundColor: 'var(--ft-surface-muted)',
                    borderColor:
                      row.status === 'danger'
                        ? 'rgba(239, 68, 68, 0.5)'
                        : row.status === 'warning'
                          ? 'rgba(245, 158, 11, 0.5)'
                          : 'var(--ft-border)'
                  }}
                >
                  <div>
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span
                          className="rounded-3 d-inline-flex align-items-center justify-content-center"
                          style={{
                            width: '34px',
                            height: '34px',
                            backgroundColor: row.bgLight,
                            color: row.color
                          }}
                        >
                          <i className={`bi ${row.icon}`} />
                        </span>
                        <span className="fw-bold small">{row.label}</span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary rounded-3 py-0 px-2"
                        onClick={() => openCategoryModal(row)}
                        title={`Edit ${row.label} budget`}
                      >
                        {row.limit > 0 ? 'Edit' : 'Set'}
                      </button>
                    </div>

                    <div className="d-flex justify-content-between small mb-1">
                      <span className="text-body-secondary">Used:</span>
                      <span className="fw-bold font-mono-num">
                        {formatCurrency(row.spent, currency)}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between small mb-2">
                      <span className="text-body-secondary">Budget:</span>
                      <span className="fw-semibold font-mono-num">
                        {row.limit > 0 ? formatCurrency(row.limit, currency) : 'Not set'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="ft-progress mb-2" style={{ height: '8px' }}>
                      <div
                        className="ft-progress-bar"
                        style={{
                          width: `${row.limit > 0 ? Math.min(100, row.percent) : 0}%`,
                          backgroundColor: barColor
                        }}
                      />
                    </div>
                    <div className="d-flex justify-content-between align-items-center" style={{ fontSize: '0.75rem' }}>
                      {row.limit > 0 ? (
                        <>
                          <span
                            className={`fw-semibold ${
                              row.status === 'danger'
                                ? 'text-danger'
                                : row.status === 'warning'
                                  ? 'text-warning'
                                  : 'text-emerald'
                            }`}
                          >
                            {Math.round(row.percent)}% used
                          </span>
                          <span className="text-body-secondary font-mono-num">
                            {row.remaining >= 0
                              ? `${formatCurrency(row.remaining, currency)} left`
                              : `${formatCurrency(Math.abs(row.remaining), currency)} over`}
                          </span>
                        </>
                      ) : (
                        <span className="text-body-secondary">Click Set to assign limit</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Monthly Budget Comparison Chart & Table */}
      <div className="row g-3">
        <div className="col-lg-7">
          <div className="ft-card p-3 p-md-4 h-100">
            <h5 className="fw-bold mb-1">Monthly Budget Comparison</h5>
            <small className="text-body-secondary d-block mb-3">
              Budget cap vs actual spending across the past 6 months
            </small>
            <ChartCanvas
              type="bar"
              data={comparisonChartData}
              heightClass="chart-box"
              ariaLabel="Monthly budget versus actual spending chart"
            />
          </div>
        </div>

        <div className="col-lg-5">
          <div className="ft-card p-3 p-md-4 h-100">
            <h5 className="fw-bold mb-1">6-Month Adherence Log</h5>
            <small className="text-body-secondary d-block mb-3">
              Variance between budget cap and actual spend
            </small>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th className="text-end">Spent</th>
                    <th className="text-end">Variance</th>
                    <th className="text-end">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row) => (
                    <tr key={row.monthKey}>
                      <td className="fw-semibold small">{row.label}</td>
                      <td className="text-end font-mono-num small">
                        {formatCurrency(row.actual, currency)}
                      </td>
                      <td
                        className={`text-end font-mono-num small fw-semibold ${
                          row.limit === 0
                            ? 'text-body-secondary'
                            : row.variance >= 0
                              ? 'text-emerald'
                              : 'text-danger'
                        }`}
                      >
                        {row.limit > 0
                          ? formatCurrency(row.variance, currency, { showSign: true })
                          : '—'}
                      </td>
                      <td className="text-end">
                        <span
                          className={`badge rounded-pill ${
                            row.limit === 0
                              ? 'bg-body-secondary text-body'
                              : row.actual > row.limit
                                ? 'bg-danger-soft'
                                : row.actual >= row.limit * 0.8
                                  ? 'bg-warning-soft'
                                  : 'bg-emerald-soft'
                          }`}
                        >
                          {row.limit === 0
                            ? 'No Cap'
                            : row.actual > row.limit
                              ? 'Exceeded'
                              : row.actual >= row.limit * 0.8
                                ? 'Near Cap'
                                : 'Within'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Category Budget Edit Modal */}
      {editingCategory && (
        <div
          className="ft-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingCategory(null)}
        >
          <div className="ft-modal-dialog" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-content p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">{editingCategory.label} Budget Limit</h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setEditingCategory(null)}
                />
              </div>

              <p className="text-body-secondary small mb-3">
                Current month spent:{' '}
                <strong className="font-mono-num">
                  {formatCurrency(editingCategory.spent, currency)}
                </strong>
              </p>

              <form onSubmit={handleSaveCategoryBudget}>
                <label htmlFor="cat-budget-input" className="form-label small fw-semibold">
                  Monthly Cap ({currencyCfg.code})
                </label>
                <div className="input-group mb-4">
                  <span className="input-group-text fw-bold">{currencyCfg.symbol}</span>
                  <input
                    id="cat-budget-input"
                    type="number"
                    min="0"
                    step="any"
                    className="form-control font-mono-num"
                    placeholder="Enter 0 to remove cap"
                    value={catInput}
                    onChange={(e) => setCatInput(e.target.value)}
                    autoFocus
                  />
                </div>

                <div className="d-flex justify-content-between gap-2">
                  {editingCategory.limit > 0 ? (
                    <button
                      type="button"
                      className="btn btn-outline-danger rounded-3"
                      onClick={() => {
                        updateCategoryBudget(editingCategory.id, 0);
                        setEditingCategory(null);
                      }}
                    >
                      Remove Cap
                    </button>
                  ) : (
                    <span />
                  )}

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-secondary rounded-3"
                      onClick={() => setEditingCategory(null)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-emerald rounded-3 px-3">
                      Save Limit
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
