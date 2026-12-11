import React from 'react';
import { useFinance } from '../../context/FinanceContext';

const ICON_MAP = {
  success: 'bi-check-circle-fill text-emerald',
  danger: 'bi-exclamation-octagon-fill text-danger',
  warning: 'bi-exclamation-triangle-fill text-warning',
  info: 'bi-info-circle-fill text-info'
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useFinance();

  if (!toasts.length) return null;

  return (
    <div className="ft-toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`ft-toast toast-${toast.variant} d-flex align-items-start justify-content-between gap-2`}
        >
          <div className="d-flex align-items-start gap-2">
            <i className={`bi ${ICON_MAP[toast.variant] || ICON_MAP.info} fs-5 mt-1`} />
            <div>
              <div className="fw-bold small">{toast.title}</div>
              <div className="small text-body-secondary">{toast.message}</div>
            </div>
          </div>
          <button
            type="button"
            className="btn-close btn-sm mt-1"
            aria-label="Close notification"
            onClick={() => dismissToast(toast.id)}
          />
        </div>
      ))}
    </div>
  );
}
