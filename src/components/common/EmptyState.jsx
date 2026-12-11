import React from 'react';
import {
  EmptyAnalyticsIllustration,
  EmptyExpensesIllustration,
  EmptyGoalsIllustration,
  EmptyIncomeIllustration,
  EmptyTransactionsIllustration
} from './Illustrations';

const ILLUSTRATIONS = {
  transactions: EmptyTransactionsIllustration,
  income: EmptyIncomeIllustration,
  expenses: EmptyExpensesIllustration,
  goals: EmptyGoalsIllustration,
  analytics: EmptyAnalyticsIllustration
};

export default function EmptyState({
  variant = 'transactions',
  title,
  description,
  actionLabel,
  onAction
}) {
  const IllustrationComponent = ILLUSTRATIONS[variant] || EmptyTransactionsIllustration;

  return (
    <div className="ft-card p-4 p-md-5 text-center my-2 anim-fade-up">
      <div className="mb-3 d-flex justify-content-center">
        <IllustrationComponent />
      </div>
      <h5 className="fw-bold mb-2">{title}</h5>
      <p className="text-body-secondary mx-auto mb-4" style={{ maxWidth: '420px', fontSize: '0.94rem' }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-emerald px-4 py-2 rounded-3" onClick={onAction}>
          <i className="bi bi-plus-lg me-2" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
