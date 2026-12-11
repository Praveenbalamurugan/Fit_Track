import React, { useMemo } from 'react';
import { EXPENSE_CATEGORIES, getCategoryMeta } from '../data/constants';
import { useFinance } from '../context/FinanceContext';
import {
  formatCurrency,
  formatDate,
  getLastNMonths,
  getMonthKey,
  getMonthLabel
} from '../utils/formatters';
import ChartCanvas from '../components/common/ChartCanvas';
import EmptyState from '../components/common/EmptyState';

export default function DashboardPage({ onNavigate, onOpenTransactionModal, onEditTransaction }) {
  const { state, selectedMonth, metrics } = useFinance();
  const currency = state.settings.currency;

  const recentTransactions = useMemo(
    () =>
      state.transactions
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
        .slice(0, 6),
    [state.transactions]
  );

  // 6-Month Cashflow Chart Data
  const cashflowChartData = useMemo(() => {
    const months = getLastNMonths(6, selectedMonth);
    const labels = months.map((m) => getMonthLabel(m, true));
    const incomeSeries = months.map((m) =>
      state.transactions
        .filter((tx) => tx.type === 'income' && getMonthKey(tx.date) === m)
        .reduce((sum, tx) => sum + Number(tx.amount), 0)
    );
    const expenseSeries = months.map((m) =>
      state.transactions
        .filter((tx) => tx.type === 'expense' && getMonthKey(tx.date) === m)
        .reduce((sum, tx) => sum + Number(tx.amount), 0)
    );

    return {
      labels,
      datasets: [
        {
          label: 'Income',
          data: incomeSeries,
          backgroundColor: '#10B981',
          borderRadius: 8,
          barPercentage: 0.65,
          categoryPercentage: 0.72
        },
        {
          label: 'Expenses',
          data: expenseSeries,
          backgroundColor: '#EF4444',
          borderRadius: 8,
          barPercentage: 0.65,
          categoryPercentage: 0.72
        }
      ]
    };
  }, [state.transactions, selectedMonth]);

  // Selected Month Category Expense Chart Data
  const categoryChartData = useMemo(() => {
    const populated = EXPENSE_CATEGORIES.map((cat) => ({
      ...cat,
      total: metrics.categorySpendMonth[cat.id] || 0
    })).filter((c) => c.total > 0);

    return {
      labels: populated.map((c) => c.label),
      datasets: [
        {
          label: 'Spent',
          data: populated.map((c) => c.total),
          backgroundColor: populated.map((c) => c.color),
          borderWidth: 0,
          hoverOffset: 6
        }
      ]
    };
  }, [metrics.categorySpendMonth]);

  const hasCategorySpendThisMonth = categoryChartData.labels.length > 0;
  const savingsRateClamped = Math.max(0, Math.min(100, metrics.savingsPercentage));
  const budgetBarColor =
    metrics.overallBudgetStatus === 'danger'
      ? '#EF4444'
      : metrics.overallBudgetStatus === 'warning'
        ? '#F59E0B'
        : '#10B981';

  return (
    <div className="d-flex flex-column gap-4 anim-fade-up">
      {/* Welcome & Quick Actions Row */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h2 className="h4 fw-bold mb-1">
            Financial Overview — {getMonthLabel(selectedMonth)}
          </h2>
          <p className="text-body-secondary small mb-0">
            Track your cashflow, monthly budget progress, and wealth goals at a glance.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-emerald btn-sm rounded-3 px-3 py-2"
            onClick={() => onOpenTransactionModal('income')}
          >
            <i className="bi bi-plus-circle me-2" />
            Add Income
          </button>
          <button
            type="button"
            className="btn btn-navy btn-sm rounded-3 px-3 py-2"
            onClick={() => onOpenTransactionModal('expense')}
          >
            <i className="bi bi-dash-circle me-2" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Proactive Budget Warning Banner */}
      {(metrics.overallBudgetStatus === 'warning' ||
        metrics.overallBudgetStatus === 'danger' ||
        metrics.budgetWarnings.length > 0) && (
        <div
          className={`ft-card p-3 d-flex flex-wrap align-items-center justify-content-between gap-3 ${
            metrics.overallBudgetStatus === 'danger' ||
            metrics.budgetWarnings.some((w) => w.status === 'danger')
              ? 'border-danger border-opacity-50'
              : 'border-warning border-opacity-50'
          }`}
          role="alert"
        >
          <div className="d-flex align-items-center gap-3">
            <div className="kpi-icon-pill bg-warning-soft">
              <i className="bi bi-exclamation-triangle-fill" />
            </div>
            <div>
              <div className="fw-bold small">Budget Alert for {getMonthLabel(selectedMonth)}</div>
              <div className="text-body-secondary small">
                {metrics.budgetWarnings.length > 0
                  ? `${metrics.budgetWarnings
                      .map((w) => `${w.label} (${Math.round(w.percent)}%)`)
                      .join(', ')} approaching or exceeding monthly cap.`
                  : `Monthly spending has reached ${Math.round(
                      metrics.monthlyBudgetPercent
                    )}% of your overall limit.`}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-emerald rounded-3"
            onClick={() => onNavigate('budgets')}
          >
            Review Budgets
          </button>
        </div>
      )}

      {/* 6 Required KPI Cards */}
      <div className="row g-3">
        {/* 1. Total Balance */}
        <div className="col-sm-6 col-xl-4">
          <div className="ft-card ft-card-hover kpi-card">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <span className="text-body-secondary small fw-semibold">Total Balance</span>
                <div className="kpi-value font-mono-num mt-1">
                  {formatCurrency(metrics.totalBalance, currency)}
                </div>
              </div>
              <div className="kpi-icon-pill bg-emerald-soft">
                <i className="bi bi-wallet2" />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between small">
              <span className="text-body-secondary">Net cashflow across all records</span>
              <span
                className={`badge rounded-pill ${
                  metrics.totalBalance >= 0 ? 'bg-emerald-soft' : 'bg-danger-soft'
                }`}
              >
                {metrics.totalBalance >= 0 ? 'Positive' : 'Deficit'}
              </span>
            </div>
          </div>
        </div>

        {/* 2. Total Income */}
        <div className="col-sm-6 col-xl-4">
          <div className="ft-card ft-card-hover kpi-card">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <span className="text-body-secondary small fw-semibold">Total Income</span>
                <div className="kpi-value font-mono-num text-emerald mt-1">
                  {formatCurrency(metrics.totalIncome, currency)}
                </div>
              </div>
              <div className="kpi-icon-pill bg-emerald-soft">
                <i className="bi bi-graph-up-arrow" />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between small">
              <span className="text-body-secondary">{getMonthLabel(selectedMonth, true)} inflow:</span>
              <span className="fw-bold font-mono-num text-emerald">
                {formatCurrency(metrics.monthIncome, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Total Expenses */}
        <div className="col-sm-6 col-xl-4">
          <div className="ft-card ft-card-hover kpi-card">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <span className="text-body-secondary small fw-semibold">Total Expenses</span>
                <div className="kpi-value font-mono-num text-danger mt-1">
                  {formatCurrency(metrics.totalExpenses, currency)}
                </div>
              </div>
              <div className="kpi-icon-pill bg-danger-soft">
                <i className="bi bi-credit-card-2-back" />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between small">
              <span className="text-body-secondary">{getMonthLabel(selectedMonth, true)} spend:</span>
              <span className="fw-bold font-mono-num text-danger">
                {formatCurrency(metrics.monthExpenses, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* 4. Available Savings */}
        <div className="col-sm-6 col-xl-4">
          <div className="ft-card ft-card-hover kpi-card">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <span className="text-body-secondary small fw-semibold">Available Savings</span>
                <div className="kpi-value font-mono-num mt-1">
                  {formatCurrency(metrics.availableSavings, currency)}
                </div>
              </div>
              <div className="kpi-icon-pill bg-info-soft">
                <i className="bi bi-piggy-bank-fill" />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between small">
              <span className="text-body-secondary">Allocated to goals:</span>
              <span className="fw-bold font-mono-num">
                {formatCurrency(metrics.totalGoalSaved, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* 5. Monthly Budget */}
        <div className="col-sm-6 col-xl-4">
          <div className="ft-card ft-card-hover kpi-card">
            <div className="d-flex justify-content-between align-items-start mb-2">
              <div>
                <span className="text-body-secondary small fw-semibold">Monthly Budget</span>
                <div className="kpi-value font-mono-num mt-1">
                  {metrics.monthlyBudgetLimit > 0
                    ? formatCurrency(metrics.monthlyBudgetLimit, currency)
                    : 'Not Set'}
                </div>
              </div>
              <div className="kpi-icon-pill bg-warning-soft">
                <i className="bi bi-sliders" />
              </div>
            </div>
            <div className="ft-progress my-2">
              <div
                className="ft-progress-bar"
                style={{
                  width: `${Math.min(100, metrics.monthlyBudgetPercent)}%`,
                  backgroundColor: budgetBarColor
                }}
              />
            </div>
            <div className="d-flex align-items-center justify-content-between small">
              <span className="text-body-secondary">
                Used: {formatCurrency(metrics.monthExpenses, currency)}
              </span>
              <span
                className={`fw-semibold font-mono-num ${
                  metrics.monthlyBudgetRemaining < 0 ? 'text-danger' : 'text-emerald'
                }`}
              >
                {metrics.monthlyBudgetLimit > 0
                  ? `${Math.round(metrics.monthlyBudgetPercent)}%`
                  : 'Set Cap'}
              </span>
            </div>
          </div>
        </div>

        {/* 6. Savings Percentage */}
        <div className="col-sm-6 col-xl-4">
          <div className="ft-card ft-card-hover kpi-card">
            <div className="d-flex justify-content-between align-items-start mb-2">
              <div>
                <span className="text-body-secondary small fw-semibold">Savings Percentage</span>
                <div
                  className={`kpi-value font-mono-num mt-1 ${
                    metrics.savingsPercentage >= 0 ? 'text-emerald' : 'text-danger'
                  }`}
                >
                  {metrics.savingsPercentage.toFixed(1)}%
                </div>
              </div>
              <div className="kpi-icon-pill bg-emerald-soft">
                <i className="bi bi-percent" />
              </div>
            </div>
            <div className="ft-progress my-2">
              <div
                className="ft-progress-bar"
                style={{
                  width: `${savingsRateClamped}%`,
                  backgroundColor: '#10B981'
                }}
              />
            </div>
            <div className="d-flex align-items-center justify-content-between small">
              <span className="text-body-secondary">
                Target: {state.profile.targetSavingsRate || 25}%
              </span>
              <span
                className={`badge rounded-pill ${
                  metrics.savingsPercentage >= (state.profile.targetSavingsRate || 25)
                    ? 'bg-emerald-soft'
                    : 'bg-warning-soft'
                }`}
              >
                {metrics.savingsPercentage >= (state.profile.targetSavingsRate || 25)
                  ? 'On Target'
                  : 'Building Up'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-3">
        <div className="col-lg-8">
          <div className="ft-card p-3 p-md-4 h-100">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h5 className="fw-bold mb-0">Income vs Expense Trend</h5>
                <small className="text-body-secondary">6-month cashflow performance</small>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary rounded-3"
                onClick={() => onNavigate('analytics')}
              >
                Full Analytics <i className="bi bi-arrow-right ms-1" />
              </button>
            </div>
            {state.transactions.length > 0 ? (
              <ChartCanvas
                type="bar"
                data={cashflowChartData}
                ariaLabel="Income versus expense 6 month bar chart"
              />
            ) : (
              <EmptyState
                variant="analytics"
                title="No Cashflow Data Yet"
                description="Add your first income or expense transaction to visualize your monthly cashflow trend."
                actionLabel="Add Transaction"
                onAction={() => onOpenTransactionModal('income')}
              />
            )}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="ft-card p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold mb-0">Spending Mix</h5>
                <small className="text-body-secondary">{getMonthLabel(selectedMonth)}</small>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary rounded-3"
                onClick={() => onNavigate('expenses')}
              >
                Details
              </button>
            </div>
            {hasCategorySpendThisMonth ? (
              <ChartCanvas
                type="doughnut"
                data={categoryChartData}
                heightClass="chart-box"
                options={{ cutout: '64%' }}
                ariaLabel="Expense breakdown by category"
              />
            ) : (
              <div className="text-center py-5 text-body-secondary small">
                <i className="bi bi-pie-chart fs-1 d-block mb-2 opacity-50" />
                No expenses recorded for {getMonthLabel(selectedMonth)}.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Transactions & Savings Goals */}
      <div className="row g-3">
        <div className="col-lg-7">
          <div className="ft-card p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold mb-0">Recent Transactions</h5>
                <small className="text-body-secondary">Latest recorded cashflow entries</small>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-emerald rounded-3"
                onClick={() => onNavigate('transactions')}
              >
                View All
              </button>
            </div>

            {recentTransactions.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th className="text-end">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map((tx) => {
                      const meta = getCategoryMeta(tx.type, tx.category);
                      return (
                        <tr
                          key={tx.id}
                          style={{ cursor: 'pointer' }}
                          onClick={() => onEditTransaction(tx)}
                        >
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <span
                                className="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
                                style={{
                                  width: '34px',
                                  height: '34px',
                                  backgroundColor: meta.bgLight,
                                  color: meta.color
                                }}
                              >
                                <i className={`bi ${meta.icon}`} />
                              </span>
                              <div>
                                <div className="fw-semibold small">{tx.title}</div>
                                <div className="text-body-secondary" style={{ fontSize: '0.73rem' }}>
                                  {tx.paymentMethod}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-body-secondary text-body rounded-pill fw-normal">
                              {tx.category}
                            </span>
                          </td>
                          <td className="small text-body-secondary">{formatDate(tx.date)}</td>
                          <td
                            className={`text-end fw-bold font-mono-num small ${
                              tx.type === 'income' ? 'text-emerald' : 'text-danger'
                            }`}
                          >
                            {tx.type === 'income' ? '+' : '-'}
                            {formatCurrency(tx.amount, currency)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                variant="transactions"
                title="No Transactions Yet"
                description="Start tracking by adding your salary, freelancing income, or daily expenses."
                actionLabel="Add First Transaction"
                onAction={() => onOpenTransactionModal('expense')}
              />
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="ft-card p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold mb-0">Savings Goals</h5>
                <small className="text-body-secondary">Milestones & target progress</small>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-emerald rounded-3"
                onClick={() => onNavigate('goals')}
              >
                Manage Goals
              </button>
            </div>

            {state.goals.length > 0 ? (
              <div className="d-flex flex-column gap-3">
                {state.goals.slice(0, 4).map((goal) => {
                  const pct =
                    goal.targetAmount > 0
                      ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
                      : 0;
                  return (
                    <div
                      key={goal.id}
                      className="p-3 rounded-3 border"
                      style={{ backgroundColor: 'var(--ft-surface-muted)' }}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <span className="kpi-icon-pill bg-emerald-soft" style={{ width: '34px', height: '34px', fontSize: '0.95rem' }}>
                            <i className={`bi ${goal.icon || 'bi-bullseye'}`} />
                          </span>
                          <div>
                            <div className="fw-semibold small">{goal.title}</div>
                            <div className="text-body-secondary" style={{ fontSize: '0.73rem' }}>
                              {formatCurrency(goal.savedAmount, currency)} of{' '}
                              {formatCurrency(goal.targetAmount, currency)}
                            </div>
                          </div>
                        </div>
                        <span className="badge bg-emerald-soft font-mono-num">{pct}%</span>
                      </div>
                      <div className="ft-progress">
                        <div
                          className="ft-progress-bar"
                          style={{ width: `${pct}%`, backgroundColor: '#10B981' }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                variant="goals"
                title="No Savings Goals"
                description="Create dedicated goals like an Emergency Fund, Bike, or Travel Fund."
                actionLabel="Create a Goal"
                onAction={() => onNavigate('goals')}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
