import React, { useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';

export default function ConfirmModal() {
  const { confirmState } = useFinance();

  useEffect(() => {
    if (!confirmState) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') confirmState.onCancel();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [confirmState]);

  if (!confirmState) return null;

  const { title, message, confirmText, cancelText, variant, onConfirm, onCancel } = confirmState;
  const confirmBtnClass =
    variant === 'danger' ? 'btn-danger' : variant === 'primary' ? 'btn-emerald' : 'btn-navy';

  return (
    <div
      className="ft-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div className="ft-modal-dialog" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-content p-4">
          <div className="d-flex align-items-start gap-3 mb-3">
            <div
              className={`kpi-icon-pill ${
                variant === 'danger' ? 'bg-danger-soft' : 'bg-emerald-soft'
              }`}
            >
              <i
                className={`bi ${
                  variant === 'danger' ? 'bi-exclamation-triangle-fill' : 'bi-question-circle-fill'
                }`}
              />
            </div>
            <div>
              <h5 id="confirm-modal-title" className="fw-bold mb-1">
                {title}
              </h5>
              <p className="text-body-secondary small mb-0">{message}</p>
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-3">
            <button type="button" className="btn btn-outline-secondary rounded-3 px-3" onClick={onCancel}>
              {cancelText}
            </button>
            <button type="button" className={`btn ${confirmBtnClass} rounded-3 px-3`} onClick={onConfirm}>
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
