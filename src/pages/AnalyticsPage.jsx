import React, { useMemo, useState } from 'react';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../data/constants';
import { useFinance } from '../context/FinanceContext';
import {
  formatCurrency,
  getLastNMonths,
  getMonthKey,
  getMonthLabel
} from '../utils/formatters';
import ChartCanvas from '../components/common/ChartCanvas';
import EmptyState from '../components/common/EmptyState';

export default function AnalyticsPage({ onOpenTransactionModal }) {
  const { state, selectedMonth, metrics } = useFinance();
  const currency = state.settings.currency;
  const [rangeMonths, setRangeMonths] = useState(6);

  const monthKeys = useMemo(
    () => getLastNMonths(rangeMonths, selectedMonth),
    [rangeMonths, selectedMonth]
  );

  const monthlySeries = useMemo(() => {
    return monthKeys.map((m) => {
      let income = 0;
      let expense = 0;
      for (const tx of state.transactions) {
        if (getMonthKey(tx.date) !== m) continue;
        if (tx.type === 'income') income += Number(tx.amount);
        else expense += Number(tx.amount);
      }
      const savings = income - expense;
      const savingsRate = income > 0 ? (savings / income) * 100 : 0;
      return {
        monthKey: m,
        label: getMonthLabel(m, true),
        fullLabel: getMonthLabel(m),
        income,
        expense,
        savings,
        savingsRate
      };
    });
  }, [monthKeys, state.transactions]);

  // 1. Income vs Expense Chart
  const incomeVsExpenseData = useMemo(
    () => ({
      labels: monthlySeries.map((m) => m.label),
      datasets: [
        {
          label: 'Income',
          data: monthlySeries.map((m) => m.income),
          backgroundColor: '#10B981',
          borderRadius: 7,
          barPercentage: 0.65
        },
        {
          label: 'Expenses',
          data: monthlySeries.map((m) => m.expense),
          backgroundColor: '#EF4444',
          borderRadius: 7,
          barPercentage: 0.65
        }
      ]
    }),
    [monthlySeries]
  );

  // 2. Monthly Spending Trend Line Chart
  const spendingTrendData = useMemo(
    () => ({
      labels: monthlySeries.map((m) => m.label),
      datasets: [
        {
          label: 'Monthly Spending',
          data: monthlySeries.map((m) => m.expense),
          borderColor: '#0EA5E9',
          backgroundColor: 'rgba(14, 165, 233, 0.14)',
          borderWidth: 3,
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: '#0EA5E9'
        }
      ]
    }),
    [monthlySeries]
  );

  // 3. Category-wise Expense Chart
  const categoryBreakdown = useMemo(() => {
    const allowedSet = new Set(monthKeys);
    const map = {};
    let total = 0;
    for (const tx of state.transactions) {
      if (tx.type === 'expense' && allowedSet.has(getMonthKey(tx.date))) {
        const amt = Number(tx.amount);
        map[tx.category] = (map[tx.category] || 0) + amt;
        total += amt;
      }
    }
    return EXPENSE_CATEGORIES.map((cat) => {
      const amount = map[cat.id] || 0;
      return { ...cat, amount, pct: total > 0 ? (amount / total) * 100 : 0 };
    })
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [monthKeys, state.transactions]);

  const categoryChartData = useMemo(
    () => ({
      labels: categoryBreakdown.map((c) => c.label),
      datasets: [
        {
          label: 'Expenses',
          data: categoryBreakdown.map((c) => c.amount),
          backgroundColor: categoryBreakdown.map((c) => c.color),
          borderWidth: 0,
          hoverOffset: 6
        }
      ]
    }),
    [categoryBreakdown]
  );

  // 4. Savings Analysis Chart
  const savingsAnalysisData = useMemo(
    () => ({
      labels: monthlySeries.map((m) => m.label),
      datasets: [
        {
          label: 'Net Savings',
          data: monthlySeries.map((m) => m.savings),
          backgroundColor: monthlySeries.map((m) =>
            m.savings >= 0 ? 'rgba(16, 185, 129, 0.85)' : 'rgba(239, 68, 68, 0.8)'
          ),
          borderRadius: 7
        }
      ]
    }),
    [monthlySeries]
  );

  // 6. Payment Method Trends
  const paymentMethodStats = useMemo(() => {
    const allowedSet = new Set(monthKeys);
    const map = {};
    let total = 0;
    for (const tx of state.transactions) {
      if (tx.type === 'expense' && allowedSet.has(getMonthKey(tx.date))) {
        const amt = Number(tx.amount);
        map[tx.paymentMethod] = (map[tx.paymentMethod] || 0) + amt;
        total += amt;
      }
    }
    return PAYMENT_METHODS.map((method) => ({
      method,
      amount: map[method] || 0,
      pct: total > 0 ? ((map[method] || 0) / total) * 100 : 0
    }))
      .filter((m) => m.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [monthKeys, state.transactions]);

  // Summary Metrics across Selected Window
  const windowTotals = useMemo(() => {
    const totalIncome = monthlySeries.reduce((s, m) => s + m.income, 0);
    const totalExpense = monthlySeries.reduce((s, m) => s + m.expense, 0);
    const netSavings = totalIncome - totalExpense;
    const avgSavings = monthlySeries.length ? netSavings / monthlySeries.length : 0;
    const bestSavingMonth = monthlySeries
      .slice()
      .sort((a, b) => b.savings - a.savings)[0];
    const peakSpendMonth = monthlySeries
      .slice()
      .sort((a, b) => b.expense - a.expense)[0];
    return {
      totalIncome,
      totalExpense,
      netSavings,
      avgSavings,
      bestSavingMonth,
      peakSpendMonth
    };
  }, [monthlySeries]);

  return (
    <div className="d-flex flex-column gap-4 anim-fade-up">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h2 className="h4 fw-bold mb-1">Analytics & Financial Reports</h2>
          <p className="text-body-secondary small mb-0">
            Deep insights into income vs expenses, spending trends, category mix, and savings velocity.
          </p>
        </div>

        <div className="btn-group btn-group-sm" role="group" aria-label="Analytics timeframe">
          {[3, 6, 12].map((n) => (
            <button
              key={n}
              type="button"
              className={`btn ${rangeMonths === n ? 'btn-emerald' : 'btn-outline-secondary'}`}
              onClick={() => setRangeMonths(n)}
            >
              Last {n} Months
            </button>
          ))}
        </div>
      </div>

      {state.transactions.length === 0 ? (
        <EmptyState
          variant="analytics"
          title="No Data for Analytics Yet"
          description="Add transactions to unlock live Chart.js cashflow comparisons, category breakdowns, and savings insights."
          actionLabel="Add First Transaction"
          onAction={() => onOpenTransactionModal('income')}
        />
      ) : (
        <>
          {/* Savings & Trend Insights KPIs */}
          <div className="row g-3">
            <div className="col-sm-6 col-xl-3">
              <div className="ft-card p-3 h-100">
                <div className="text-body-secondary small fw-semibold">
                  Period Net Savings ({rangeMonths}M)
                </div>
                <div
                  className={`kpi-value font-mono-num mt-2 ${
                    windowTotals.netSavings >= 0 ? 'text-emerald' : 'text-danger'
                  }`}
                >
                  {formatCurrency(windowTotals.netSavings, currency)}
                </div>
                <small className="text-body-secondary">
                  {windowTotals.totalIncome > 0
                    ? `${((windowTotals.netSavings / windowTotals.totalIncome) * 100).toFixed(1)}% savings rate`
                    : 'No income in range'}
                </small>
              </div>
            </div>

            <div className="col-sm-6 col-xl-3">
              <div className="ft-card p-3 h-100">
                <div className="text-body-secondary small fw-semibold">Avg. Monthly Savings</div>
                <div className="kpi-value font-mono-num mt-2">
                  {formatCurrency(windowTotals.avgSavings, currency)}
                </div>
                <small className="text-body-secondary">Mean net surplus per month</small>
              </div>
            </div>

            <div className="col-sm-6 col-xl-3">
              <div className="ft-card p-3 h-100">
                <div className="text-body-secondary small fw-semibold">Best Savings Month</div>
                <div className="kpi-value text-emerald mt-2">
                  {windowTotals.bestSavingMonth ? windowTotals.bestSavingMonth.label : '—'}
                </div>
                <small className="text-body-secondary font-mono-num">
                  {windowTotals.bestSavingMonth
                    ? formatCurrency(windowTotals.bestSavingMonth.savings, currency)
                    : '—'}
                </small>
              </div>
            </div>

            <div className="col-sm-6 col-xl-3">
              <div className="ft-card p-3 h-100">
                <div className="text-body-secondary small fw-semibold">Peak Spending Month</div>
                <div className="kpi-value text-danger mt-2">
                  {windowTotals.peakSpendMonth ? windowTotals.peakSpendMonth.label : '—'}
                </div>
                <small className="text-body-secondary font-mono-num">
                  {windowTotals.peakSpendMonth
                    ? formatCurrency(windowTotals.peakSpendMonth.expense, currency)
                    : '—'}
                </small>
              </div>
            </div>
          </div>

          {/* Row 1: Income vs Expense + Monthly Spending Trend */}
          <div className="row g-3">
            <div className="col-lg-6">
              <div className="ft-card p-3 p-md-4 h-100">
                <h5 className="fw-bold mb-1">Income vs Expense</h5>
                <small className="text-body-secondary d-block mb-3">
                  Side-by-side monthly inflow and outflow comparison
                </small>
                <ChartCanvas
                  type="bar"
                  data={incomeVsExpenseData}
                  heightClass="chart-box"
                  ariaLabel="Income versus expense analytics bar chart"
                />
              </div>
            </div>

            <div className="col-lg-6">
              <div className="ft-card p-3 p-md-4 h-100">
                <h5 className="fw-bold mb-1">Monthly Spending Trend</h5>
                <small className="text-body-secondary d-block mb-3">
                  Spending trajectory across the selected {rangeMonths}-month window
                </small>
                <ChartCanvas
                  type="line"
                  data={spendingTrendData}
                  heightClass="chart-box"
                  ariaLabel="Monthly spending trend line chart"
                />
              </div>
            </div>
          </div>

          {/* Row 2: Category-wise Expense + Savings Analysis */}
          <div className="row g-3">
            <div className="col-lg-5">
              <div className="ft-card p-3 p-md-4 h-100">
                <h5 className="fw-bold mb-1">Category-Wise Expenses</h5>
                <small className="text-body-secondary d-block mb-3">
                  Expense distribution across active categories ({rangeMonths}M)
                </small>
                {categoryBreakdown.length > 0 ? (
                  <ChartCanvas
                    type="doughnut"
                    data={categoryChartData}
                    heightClass="chart-box"
                    options={{ cutout: '60%' }}
                    ariaLabel="Category wise expense doughnut chart"
                  />
                ) : (
                  <div className="text-center py-5 text-body-secondary small">
                    No expense records in the selected timeframe.
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-7">
              <div className="ft-card p-3 p-md-4 h-100">
                <h5 className="fw-bold mb-1">Savings Analysis</h5>
                <small className="text-body-secondary d-block mb-3">
                  Monthly net savings surplus or deficit
                </small>
                <ChartCanvas
                  type="bar"
                  data={savingsAnalysisData}
                  heightClass="chart-box"
                  ariaLabel="Monthly net savings bar chart"
                />
              </div>
            </div>
          </div>

          {/* Row 3: Monthly Financial Comparison Table + Payment Channel Trends */}
          <div className="row g-3">
            <div className="col-lg-8">
              <div className="ft-card p-3 p-md-4 h-100">
                <h5 className="fw-bold mb-1">Monthly Financial Comparison</h5>
                <small className="text-body-secondary d-block mb-3">
                  Month-by-month breakdown of income, expenses, net savings, and savings rate
                </small>
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Month</th>
                        <th className="text-end">Income</th>
                        <th className="text-end">Expenses</th>
                        <th className="text-end">Net Savings</th>
                        <th className="text-end">Savings Rate</th>
                        <th className="text-end">Budget Used</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monthlySeries
                        .slice()
                        .reverse()
                        .map((row) => {
                          const budgetPct =
                            metrics.monthlyBudgetLimit > 0
                              ? (row.expense / metrics.monthlyBudgetLimit) * 100
                              : 0;
                          return (
                            <tr key={row.monthKey}>
                              <td className="fw-semibold small">{row.fullLabel}</td>
                              <td className="text-end font-mono-num small text-emerald">
                                {formatCurrency(row.income, currency)}
                              </td>
                              <td className="text-end font-mono-num small text-danger">
                                {formatCurrency(row.expense, currency)}
                              </td>
                              <td
                                className={`text-end font-mono-num small fw-bold ${
                                  row.savings >= 0 ? 'text-emerald' : 'text-danger'
                                }`}
                              >
                                {formatCurrency(row.savings, currency, { showSign: true })}
                              </td>
                              <td className="text-end font-mono-num small">
                                <span
                                  className={`badge rounded-pill ${
                                    row.savingsRate >= 25 ? 'bg-emerald-soft' : 'bg-warning-soft'
                                  }`}
                                >
                                  {row.savingsRate.toFixed(1)}%
                                </span>
                              </td>
                              <td className="text-end font-mono-num small text-body-secondary">
                                {metrics.monthlyBudgetLimit > 0
                                  ? `${Math.round(budgetPct)}%`
                                  : '—'}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="ft-card p-3 p-md-4 h-100">
                <h5 className="fw-bold mb-1">Spending by Payment Method</h5>
                <small className="text-body-secondary d-block mb-3">
                  Channel breakdown over {rangeMonths} months
                </small>

                {paymentMethodStats.length > 0 ? (
                  <div className="d-flex flex-column gap-3">
                    {paymentMethodStats.map((item) => (
                      <div key={item.method}>
                        <div className="d-flex justify-content-between small mb-1">
                          <span className="fw-semibold">{item.method}</span>
                          <span className="font-mono-num">
                            {formatCurrency(item.amount, currency)} ({item.pct.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="ft-progress" style={{ height: '7px' }}>
                          <div
                            className="ft-progress-bar"
                            style={{ width: `${item.pct}%`, backgroundColor: '#10B981' }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-body-secondary small">
                    No expense channels recorded in this range.
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
