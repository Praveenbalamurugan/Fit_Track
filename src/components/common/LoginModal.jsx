import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import BrandLogo from './BrandLogo';

export default function LoginModal({ isOpen, onClose, onSuccess }) {
  const { state, loginUser } = useFinance();
  const [name, setName] = useState(state.profile.name || 'Aarav Mehta');
  const [email, setEmail] = useState(state.profile.email || 'aarav.mehta@finesttracker.in');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your display name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    loginUser({ name, email });
    onSuccess();
  };

  const handleQuickDemo = () => {
    loginUser({ name: state.profile.name, email: state.profile.email });
    onSuccess();
  };

  return (
    <div
      className="ft-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      onClick={onClose}
    >
      <div className="ft-modal-dialog" style={{ maxWidth: '450px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-content p-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <BrandLogo darkBg={state.settings.theme === 'dark'} />
            <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
          </div>

          <h4 id="login-modal-title" className="fw-bold mb-1">
            Access Your Workspace
          </h4>
          <p className="text-body-secondary small mb-4">
            Local-first account access. Your profile and ledger stay securely inside your browser
            LocalStorage.
          </p>

          {error && (
            <div className="alert alert-danger py-2 small d-flex align-items-center gap-2">
              <i className="bi bi-exclamation-circle-fill" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="login-name" className="form-label small fw-semibold">
                Full Name
              </label>
              <input
                id="login-name"
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>

            <div className="mb-4">
              <label htmlFor="login-email" className="form-label small fw-semibold">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="d-grid gap-2">
              <button type="submit" className="btn btn-emerald py-2 rounded-3">
                <i className="bi bi-box-arrow-in-right me-2" />
                Sign In & Launch Tracker
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary py-2 rounded-3"
                onClick={handleQuickDemo}
              >
                <i className="bi bi-lightning-charge me-2 text-emerald" />
                Continue with Demo Profile ({state.profile.name})
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
