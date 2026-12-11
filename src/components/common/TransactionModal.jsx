import React, { useEffect, useState } from 'react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS } from '../../data/constants';
import { useFinance } from '../../context/FinanceContext';
import { getCurrencyConfig, getTodayISO } from '../../utils/formatters';

export default function TransactionModal({
  isOpen,
  onClose,
  editingTransaction = null,
  defaultType = 'expense',
  lockType = false
}) {
  const { state, addTransaction, updateTransaction } = useFinance();
  const currencyCfg = getCurrencyConfig(state.settings.currency);

  const [type, setType] = useState(defaultType);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].id);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title || '');
      setAmount(String(editingTransaction.amount ?? ''));
      setDate(editingTransaction.date || getTodayISO());
      setCategory(
        editingTransaction.category ||
          (editingTransaction.type === 'income'
            ? INCOME_CATEGORIES[0].id
            : EXPENSE_CATEGORIES[0].id)
      );
      setPaymentMethod(editingTransaction.paymentMethod || PAYMENT_METHODS[0]);
      setNotes(editingTransaction.notes || '');
    } else {
      const initialType = defaultType === 'income' ? 'income' : 'expense';
      setType(initialType);
      setTitle('');
      setAmount('');
      setDate(getTodayISO());
      setCategory(
        initialType === 'income' ? INCOME_CATEGORIES[0].id : EXPENSE_CATEGORIES[0].id
      );
      setPaymentMethod(PAYMENT_METHODS[0]);
      setNotes('');
    }
  }, [isOpen, editingTransaction, defaultType]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeSwitch = (nextType) => {
    if (lockType) return;
    setType(nextType);
    const validList = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!validList.some((c) => c.id === category)) {
      setCategory(validList[0].id);
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!title.trim() || title.trim().length < 2) {
      nextErrors.title = 'Please enter a descriptive title (at least 2 characters).';
    }
    const numAmount = Number(amount);
    if (!amount || !Number.isFinite(numAmount) || numAmount <= 0) {
      nextErrors.amount = 'Enter a valid positive amount greater than zero.';
    }
    if (!date) {
      nextErrors.date = 'Select a valid transaction date.';
    }
    if (!category) {
      nextErrors.category = 'Choose a category.';
    }
    if (!paymentMethod) {
      nextErrors.paymentMethod = 'Select a payment method.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      type,
      title,
      amount: Number(amount),
      date,
      category,
      paymentMethod,
      notes
    };

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, payload);
    } else {
      addTransaction(payload);
    }
    onClose();
  };

  return (
    <div
      className="ft-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      onClick={onClose}
    >
      <div className="ft-modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content p-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div>
              <h5 id="tx-modal-title" className="fw-bold mb-0">
                {editingTransaction
                  ? 'Edit Transaction'
                  : type === 'income'
                    ? 'Add New Income'
                    : 'Add New Expense'}
              </h5>
              <small className="text-body-secondary">
                All totals, budgets, and charts update instantaneously.
              </small>
            </div>
            <button
              type="button"
              className="btn-close"
              aria-label="Close modal"
              onClick={onClose}
            />
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {!lockType && (
              <div className="mb-3">
                <label className="form-label small fw-semibold text-body-secondary">
                  Transaction Type
                </label>
                <div className="type-toggle-group">
                  <button
                    type="button"
                    className={`type-toggle-btn ${type === 'income' ? 'active-income' : ''}`}
                    onClick={() => handleTypeSwitch('income')}
                  >
                    <i className="bi bi-arrow-down-left-circle me-2" />
                    Income
                  </button>
                  <button
                    type="button"
                    className={`type-toggle-btn ${type === 'expense' ? 'active-expense' : ''}`}
                    onClick={() => handleTypeSwitch('expense')}
                  >
                    <i className="bi bi-arrow-up-right-circle me-2" />
                    Expense
                  </button>
                </div>
              </div>
            )}

            <div className="mb-3">
              <label htmlFor="tx-title" className="form-label small fw-semibold">
                Title / Description
              </label>
              <input
                id="tx-title"
                type="text"
                className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                placeholder={
                  type === 'income'
                    ? 'e.g., Monthly Salary, Client Retainer'
                    : 'e.g., Fresh Groceries, Internet Bill'
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
              />
              {errors.title && <div className="invalid-feedback">{errors.title}</div>}
            </div>

            <div className="row g-3 mb-3">
              <div className="col-sm-6">
                <label htmlFor="tx-amount" className="form-label small fw-semibold">
                  Amount ({currencyCfg.code})
                </label>
                <div className="input-group">
                  <span className="input-group-text fw-bold">{currencyCfg.symbol}</span>
                  <input
                    id="tx-amount"
                    type="number"
                    min="1"
                    step="any"
                    className={`form-control font-mono-num ${errors.amount ? 'is-invalid' : ''}`}
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                  {errors.amount && <div className="invalid-feedback">{errors.amount}</div>}
                </div>
              </div>

              <div className="col-sm-6">
                <label htmlFor="tx-date" className="form-label small fw-semibold">
                  Transaction Date
                </label>
                <input
                  id="tx-date"
                  type="date"
                  className={`form-control ${errors.date ? 'is-invalid' : ''}`}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
                {errors.date && <div className="invalid-feedback">{errors.date}</div>}
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-sm-6">
                <label htmlFor="tx-category" className="form-label small fw-semibold">
                  Category
                </label>
                <select
                  id="tx-category"
                  className={`form-select ${errors.category ? 'is-invalid' : ''}`}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                {errors.category && <div className="invalid-feedback">{errors.category}</div>}
              </div>

              <div className="col-sm-6">
                <label htmlFor="tx-method" className="form-label small fw-semibold">
                  Payment Method
                </label>
                <select
                  id="tx-method"
                  className={`form-select ${errors.paymentMethod ? 'is-invalid' : ''}`}
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
                {errors.paymentMethod && (
                  <div className="invalid-feedback">{errors.paymentMethod}</div>
                )}
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="tx-notes" className="form-label small fw-semibold">
                Notes <span className="text-body-secondary fw-normal">(Optional)</span>
              </label>
              <textarea
                id="tx-notes"
                rows="2"
                className="form-control"
                placeholder="Add helpful context or reference..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary rounded-3 px-3"
                onClick={onClose}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-emerald rounded-3 px-4">
                <i className="bi bi-check2-circle me-2" />
                {editingTransaction ? 'Save Changes' : 'Save Transaction'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
