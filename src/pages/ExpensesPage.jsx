import React, { useMemo, useState } from 'react';
import { EXPENSE_CATEGORIES, getCategoryMeta } from '../data/constants';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDate, getMonthKey, getMonthLabel } from '../utils/formatters';
import ChartCanvas from '../components/common/ChartCanvas';
import EmptyState from '../components/common/EmptyState';

export default function ExpensesPage({ onOpenTransactionModal, onEditTransaction }) {
  const { state, selectedMonth, metrics, deleteTransaction } = useFinance();
  const currency = state.settings.currency;

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [monthScope, setMonthScope] = useState('selected');
  const [search, setSearch] = useState('');

  const expenseTransactions = useMemo(
    () =>
      state.transactions
        .filter((tx) => tx.type === 'expense')
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.transactions]
  );

  const visibleTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenseTransactions.filter((tx) => {
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (monthScope === 'selected' && getMonthKey(tx.date) !== selectedMonth) return false;
      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.paymentMethod.toLowerCase().includes(q)
      );
    });
  }, [expenseTransactions, categoryFilter, monthScope, selectedMonth, search]);

  const categoryCards = useMemo(() => {
    const spendMap =
      monthScope === 'selected' ? metrics.categorySpendMonth : metrics.categorySpendAll;
    const totalScope = monthScope === 'selected' ? metrics.monthExpenses : metrics.totalExpenses;

    return EXPENSE_CATEGORIES.map((cat) => {
      const amount = spendMap[cat.id] || 0;
      const pct = totalScope > 0 ? (amount / totalScope) * 100 : 0;
      const count = expenseTransactions.filter(
        (tx) =>
          tx.category === cat.id &&
          (monthScope === 'all' || getMonthKey(tx.date) === selectedMonth)
      ).length;
      const budgetLimit = Number(state.categoryBudgets[cat.id]) || 0;
      return { ...cat, amount, pct, count, budgetLimit };
    });
  }, [monthScope, metrics, expenseTransactions, selectedMonth, state.categoryBudgets]);

  const topExpenseCat = useMemo(() => {
    const sorted = categoryCards.slice().sort((a, b) => b.amount - a.amount);
    return sorted[0]?.amount > 0 ? sorted[0] : null;
  }, [categoryCards]);

  const avgDailyMonthSpend = useMemo(() => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const days = new Date(y, m, 0).getDate() || 30;
    return metrics.monthExpenses / days;
  }, [selectedMonth, metrics.monthExpenses]);

  const doughnutData = useMemo(() => {
    const active = categoryCards.filter((c) => c.amount > 0);
    return {
      labels: active.map((c) => c.label),
      datasets: [
        {
          label: 'Spent',
          data: active.map((c) => c.amount),
          backgroundColor: active.map((c) => c.color),
          borderWidth: 0,
          hoverOffset: 6
        }
      ]
    };
  }, [categoryCards]);

  return (
    <div className="d-flex flex-column gap-4 anim-fade-up">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h2 className="h4 fw-bold mb-1">Expense Management</h2>
          <p className="text-body-secondary small mb-0">
            Inspect category-wise spending across Food, Shopping, Transport, Bills, and more.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2 align-items-center">
          <div className="btn-group btn-group-sm" role="group" aria-label="Expense period scope">
            <button
              type="button"
              className={`btn ${monthScope === 'selected' ? 'btn-navy' : 'btn-outline-secondary'}`}
              onClick={() => setMonthScope('selected')}
            >
              {getMonthLabel(selectedMonth, true)}
            </button>
            <button
              type="button"
              className={`btn ${monthScope === 'all' ? 'btn-navy' : 'btn-outline-secondary'}`}
              onClick={() => setMonthScope('all')}
            >
              All Time
            </button>
          </div>

          <button
            type="button"
            className="btn btn-emerald btn-sm rounded-3 px-3 py-2"
            onClick={() => onOpenTransactionModal('expense', true)}
          >
            <i className="bi bi-plus-lg me-2" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Expense KPI Cards */}
      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <span className="text-body-secondary small fw-semibold">
              {getMonthLabel(selectedMonth)} Spend
            </span>
            <div className="kpi-value font-mono-num text-danger mt-2">
              {formatCurrency(metrics.monthExpenses, currency)}
            </div>
            <small className="text-body-secondary">Current period outflow</small>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <span className="text-body-secondary small fw-semibold">Total Expenses (All-Time)</span>
            <div className="kpi-value font-mono-num mt-2">
              {formatCurrency(metrics.totalExpenses, currency)}
            </div>
            <small className="text-body-secondary">{expenseTransactions.length} expense items</small>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <span className="text-body-secondary small fw-semibold">Daily Avg. Spend</span>
            <div className="kpi-value font-mono-num mt-2">
              {formatCurrency(avgDailyMonthSpend, currency)}
            </div>
            <small className="text-body-secondary">For {getMonthLabel(selectedMonth, true)}</small>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <span className="text-body-secondary small fw-semibold">Highest Category</span>
            <div className="kpi-value mt-2">{topExpenseCat ? topExpenseCat.label : '—'}</div>
            <small className="text-body-secondary font-mono-num">
              {topExpenseCat
                ? `${formatCurrency(topExpenseCat.amount, currency)} (${topExpenseCat.pct.toFixed(0)}%)`
                : 'No spending recorded'}
            </small>
          </div>
        </div>
      </div>

      {expenseTransactions.length === 0 ? (
        <EmptyState
          variant="expenses"
          title="No Expenses Recorded Yet"
          description="Log expenses across Food, Shopping, Transport, Education, Healthcare, or Bills to analyze spending."
          actionLabel="Add First Expense"
          onAction={() => onOpenTransactionModal('expense', true)}
        />
      ) : (
        <>
          {/* 8 Expense Categories Grid + Doughnut Chart */}
          <div className="row g-3">
            <div className="col-lg-8">
              <div className="row g-3">
                {categoryCards.map((cat) => {
                  const active = categoryFilter === cat.id;
                  return (
                    <div key={cat.id} className="col-sm-6 col-md-4 col-xl-3">
                      <button
                        type="button"
                        className={`ft-card ft-card-hover p-3 text-start w-100 h-100 ${
                          active ? 'border-success' : ''
                        }`}
                        style={{
                          backgroundColor: active ? 'var(--ft-emerald-soft)' : 'var(--ft-surface)'
                        }}
                        onClick={() => setCategoryFilter(active ? 'all' : cat.id)}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span
                            className="rounded-3 d-inline-flex align-items-center justify-content-center"
                            style={{
                              width: '36px',
                              height: '36px',
                              backgroundColor: cat.bgLight,
                              color: cat.color
                            }}
                          >
                            <i className={`bi ${cat.icon}`} />
                          </span>
                          <span className="small text-body-secondary fw-semibold">
                            {cat.pct.toFixed(0)}%
                          </span>
                        </div>
                        <div className="fw-bold small mb-1">{cat.label}</div>
                        <div className="fw-bold font-mono-num fs-6">
                          {formatCurrency(cat.amount, currency)}
                        </div>
                        <div className="text-body-secondary mt-1" style={{ fontSize: '0.72rem' }}>
                          {cat.count} {cat.count === 1 ? 'entry' : 'entries'}
                          {monthScope === 'selected' && cat.budgetLimit > 0
                            ? ` • Cap ${formatCurrency(cat.budgetLimit, currency)}`
                            : ''}
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="col-lg-4">
              <div className="ft-card p-3 p-md-4 h-100">
                <h5 className="fw-bold mb-1">Category Share</h5>
                <small className="text-body-secondary d-block mb-3">
                  {monthScope === 'selected'
                    ? `${getMonthLabel(selectedMonth)} expenses`
                    : 'All-time expense mix'}
                </small>
                {doughnutData.labels.length > 0 ? (
                  <ChartCanvas
                    type="doughnut"
                    data={doughnutData}
                    heightClass="chart-box"
                    options={{ cutout: '62%' }}
                    ariaLabel="Category wise expense doughnut chart"
                  />
                ) : (
                  <div className="text-center py-5 text-body-secondary small">
                    No expenses recorded for {getMonthLabel(selectedMonth)}.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Filtered Expense Table */}
          <div className="ft-card p-3 p-md-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h5 className="fw-bold mb-0">
                  Expense Records {categoryFilter !== 'all' ? `• ${categoryFilter}` : ''}
                </h5>
                <small className="text-body-secondary">
                  {visibleTransactions.length} matching records
                </small>
              </div>

              <div className="d-flex flex-wrap gap-2">
                {categoryFilter !== 'all' && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary rounded-3"
                    onClick={() => setCategoryFilter('all')}
                  >
                    Show All Categories
                  </button>
                )}
                <input
                  type="search"
                  className="form-control form-control-sm"
                  style={{ width: '220px' }}
                  placeholder="Search expenses..."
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
                      <th>Description</th>
                      <th>Category</th>
                      <th>Payment Method</th>
                      <th>Date</th>
                      <th className="text-end">Amount</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleTransactions.map((tx) => {
                      const meta = getCategoryMeta('expense', tx.category);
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
                          <td className="text-end fw-bold font-mono-num text-danger">
                            -{formatCurrency(tx.amount, currency)}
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
                No expenses match your filter for this period.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
