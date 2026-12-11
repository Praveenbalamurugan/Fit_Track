import React, { useMemo, useState } from 'react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, getCategoryMeta } from '../data/constants';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDate, getMonthKey, getMonthLabel } from '../utils/formatters';
import EmptyState from '../components/common/EmptyState';

export default function TransactionsPage({ onOpenTransactionModal, onEditTransaction }) {
  const { state, metrics, deleteTransaction, handleExportCSV } = useFinance();
  const currency = state.settings.currency;

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  const allCategoryOptions = useMemo(() => {
    if (typeFilter === 'income') return INCOME_CATEGORIES;
    if (typeFilter === 'expense') return EXPENSE_CATEGORIES;
    return [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];
  }, [typeFilter]);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return state.transactions
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
        if (monthFilter !== 'all' && getMonthKey(tx.date) !== monthFilter) return false;
        if (!query) return true;
        return (
          tx.title.toLowerCase().includes(query) ||
          tx.category.toLowerCase().includes(query) ||
          tx.paymentMethod.toLowerCase().includes(query) ||
          (tx.notes || '').toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'date-desc') return b.date.localeCompare(a.date);
        if (sortBy === 'date-asc') return a.date.localeCompare(b.date);
        if (sortBy === 'amount-desc') return Number(b.amount) - Number(a.amount);
        if (sortBy === 'amount-asc') return Number(a.amount) - Number(b.amount);
        return 0;
      });
  }, [state.transactions, search, typeFilter, categoryFilter, monthFilter, sortBy]);

  const filteredSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredTransactions) {
      if (tx.type === 'income') income += Number(tx.amount);
      else expense += Number(tx.amount);
    }
    return { income, expense, net: income - expense };
  }, [filteredTransactions]);

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setMonthFilter('all');
    setSortBy('date-desc');
  };

  const hasFiltersActive =
    search.trim() !== '' || typeFilter !== 'all' || categoryFilter !== 'all' || monthFilter !== 'all';

  return (
    <div className="d-flex flex-column gap-4 anim-fade-up">
      {/* Header & Action Buttons */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h2 className="h4 fw-bold mb-1">All Transactions</h2>
          <p className="text-body-secondary small mb-0">
            Search, filter, sort, edit, and manage every income and expense record.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm rounded-3 px-3 py-2"
            onClick={handleExportCSV}
          >
            <i className="bi bi-download me-2" />
            Export CSV
          </button>
          <button
            type="button"
            className="btn btn-emerald btn-sm rounded-3 px-3 py-2"
            onClick={() => onOpenTransactionModal('income')}
          >
            <i className="bi bi-plus-lg me-1" />
            Add Income
          </button>
          <button
            type="button"
            className="btn btn-navy btn-sm rounded-3 px-3 py-2"
            onClick={() => onOpenTransactionModal('expense')}
          >
            <i className="bi bi-plus-lg me-1" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Filtered Summary Strip */}
      <div className="row g-3">
        <div className="col-6 col-md-3">
          <div className="ft-card p-3">
            <div className="text-body-secondary small">Matching Entries</div>
            <div className="fw-bold fs-5 font-mono-num">{filteredTransactions.length}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="ft-card p-3">
            <div className="text-body-secondary small">Filtered Income</div>
            <div className="fw-bold fs-5 font-mono-num text-emerald">
              {formatCurrency(filteredSummary.income, currency)}
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="ft-card p-3">
            <div className="text-body-secondary small">Filtered Expenses</div>
            <div className="fw-bold fs-5 font-mono-num text-danger">
              {formatCurrency(filteredSummary.expense, currency)}
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="ft-card p-3">
            <div className="text-body-secondary small">Net Total</div>
            <div
              className={`fw-bold fs-5 font-mono-num ${
                filteredSummary.net >= 0 ? 'text-emerald' : 'text-danger'
              }`}
            >
              {formatCurrency(filteredSummary.net, currency, { showSign: true })}
            </div>
          </div>
        </div>
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <div className="ft-card p-3">
        <div className="row g-2 align-items-center">
          <div className="col-lg-4">
            <div className="input-group">
              <span className="input-group-text">
                <i className="bi bi-search" />
              </span>
              <input
                type="search"
                className="form-control"
                placeholder="Search title, category, method, notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search transactions"
              />
            </div>
          </div>

          <div className="col-6 col-sm-4 col-lg-2">
            <select
              className="form-select"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setCategoryFilter('all');
              }}
              aria-label="Filter by transaction type"
            >
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expenses Only</option>
            </select>
          </div>

          <div className="col-6 col-sm-4 col-lg-2">
            <select
              className="form-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {allCategoryOptions.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-sm-4 col-lg-2">
            <select
              className="form-select"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              aria-label="Filter by month"
            >
              <option value="all">All Months</option>
              {metrics.availableMonths.map((m) => (
                <option key={m} value={m}>
                  {getMonthLabel(m)}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-sm-12 col-lg-2">
            <select
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort transactions"
            >
              <option value="date-desc">Date: Newest</option>
              <option value="date-asc">Date: Oldest</option>
              <option value="amount-desc">Amount: High to Low</option>
              <option value="amount-asc">Amount: Low to High</option>
            </select>
          </div>
        </div>

        {hasFiltersActive && (
          <div className="mt-2 d-flex justify-content-end">
            <button
              type="button"
              className="btn btn-link btn-sm text-decoration-none text-emerald p-0"
              onClick={resetFilters}
            >
              <i className="bi bi-x-circle me-1" />
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {/* Transactions Table */}
      {state.transactions.length === 0 ? (
        <EmptyState
          variant="transactions"
          title="Your Ledger Is Empty"
          description="Record your first income or expense transaction to unlock live calculations, budgets, and analytics."
          actionLabel="Add First Transaction"
          onAction={() => onOpenTransactionModal('income')}
        />
      ) : filteredTransactions.length === 0 ? (
        <EmptyState
          variant="transactions"
          title="No Matching Transactions"
          description="Try adjusting your search keywords, category, type, or month filter."
          actionLabel="Clear Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="ft-card overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th className="ps-4">Transaction</th>
                  <th>Category</th>
                  <th>Payment Method</th>
                  <th>Date</th>
                  <th className="text-end">Amount</th>
                  <th className="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => {
                  const meta = getCategoryMeta(tx.type, tx.category);
                  return (
                    <tr key={tx.id}>
                      <td className="ps-4">
                        <div className="d-flex align-items-center gap-3">
                          <span
                            className="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
                            style={{
                              width: '38px',
                              height: '38px',
                              backgroundColor: meta.bgLight,
                              color: meta.color
                            }}
                          >
                            <i className={`bi ${meta.icon}`} />
                          </span>
                          <div>
                            <div className="fw-semibold">{tx.title}</div>
                            {tx.notes && (
                              <div className="text-body-secondary small" style={{ maxWidth: '280px' }}>
                                {tx.notes}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className="category-badge-pill"
                          style={{ backgroundColor: meta.bgLight, color: meta.color }}
                        >
                          {tx.category}
                        </span>
                      </td>
                      <td className="small text-body-secondary">
                        <i className="bi bi-wallet2 me-1 opacity-75" />
                        {tx.paymentMethod}
                      </td>
                      <td className="small text-body-secondary">{formatDate(tx.date)}</td>
                      <td
                        className={`text-end fw-bold font-mono-num ${
                          tx.type === 'income' ? 'text-emerald' : 'text-danger'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount, currency)}
                      </td>
                      <td className="text-end pe-4">
                        <div className="tx-row-actions d-inline-flex gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary rounded-3"
                            onClick={() => onEditTransaction(tx)}
                            title="Edit transaction"
                            aria-label={`Edit ${tx.title}`}
                          >
                            <i className="bi bi-pencil" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger rounded-3"
                            onClick={() => deleteTransaction(tx)}
                            title="Delete transaction"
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
        </div>
      )}
    </div>
  );
}
