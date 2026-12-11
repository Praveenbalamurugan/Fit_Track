import React, { useEffect, useState } from 'react';
import { CURRENCIES } from '../data/constants';
import { useFinance } from '../context/FinanceContext';
import { getStorageSizeKB } from '../utils/storage';

const AVATAR_COLORS = ['#10B981', '#0EA5E9', '#6366F1', '#0B1528', '#F59E0B', '#EC4899'];

export default function SettingsPage() {
  const {
    state,
    updateProfile,
    updateSettings,
    clearAllData,
    restoreSampleData,
    handleExportCSV,
    showToast
  } = useFinance();

  const [name, setName] = useState(state.profile.name || '');
  const [email, setEmail] = useState(state.profile.email || '');
  const [role, setRole] = useState(state.profile.role || '');
  const [targetSavingsRate, setTargetSavingsRate] = useState(
    String(state.profile.targetSavingsRate ?? 25)
  );
  const [avatarColor, setAvatarColor] = useState(state.profile.avatarColor || '#10B981');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setName(state.profile.name || '');
    setEmail(state.profile.email || '');
    setRole(state.profile.role || '');
    setTargetSavingsRate(String(state.profile.targetSavingsRate ?? 25));
    setAvatarColor(state.profile.avatarColor || '#10B981');
  }, [state.profile]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const errs = {};
    if (!name.trim() || name.trim().length < 2) {
      errs.name = 'Display name must be at least 2 characters.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    const rate = Number(targetSavingsRate);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      errs.targetSavingsRate = 'Target savings rate must be between 0% and 100%.';
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      showToast('Please fix the highlighted profile fields.', 'danger');
      return;
    }
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      role: role.trim() || 'Personal Account',
      targetSavingsRate: rate,
      avatarColor
    });
  };

  const storageSizeKB = getStorageSizeKB();

  return (
    <div className="d-flex flex-column gap-4 anim-fade-up">
      <div>
        <h2 className="h4 fw-bold mb-1">Settings & Profile</h2>
        <p className="text-body-secondary small mb-0">
          Customize your personal profile, currency (₹ INR), theme appearance, CSV exports, and local
          storage data.
        </p>
      </div>

      <div className="row g-4">
        {/* User Profile Card */}
        <div className="col-lg-7">
          <div className="ft-card p-3 p-md-4 h-100">
            <div className="d-flex align-items-center gap-3 mb-4">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold fs-4 flex-shrink-0"
                style={{ width: '56px', height: '56px', backgroundColor: avatarColor }}
              >
                {(name || 'FT')
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0].toUpperCase())
                  .join('')}
              </div>
              <div>
                <h5 className="fw-bold mb-0">User Profile</h5>
                <small className="text-body-secondary">
                  Personal details saved automatically in LocalStorage
                </small>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} noValidate>
              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label htmlFor="profile-name" className="form-label small fw-semibold">
                    Full Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                </div>

                <div className="col-sm-6">
                  <label htmlFor="profile-email" className="form-label small fw-semibold">
                    Email Address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label htmlFor="profile-role" className="form-label small fw-semibold">
                    Occupation / Title
                  </label>
                  <input
                    id="profile-role"
                    type="text"
                    className="form-control"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  />
                </div>

                <div className="col-sm-6">
                  <label htmlFor="profile-target" className="form-label small fw-semibold">
                    Target Savings Rate (%)
                  </label>
                  <input
                    id="profile-target"
                    type="number"
                    min="0"
                    max="100"
                    className={`form-control font-mono-num ${
                      errors.targetSavingsRate ? 'is-invalid' : ''
                    }`}
                    value={targetSavingsRate}
                    onChange={(e) => setTargetSavingsRate(e.target.value)}
                  />
                  {errors.targetSavingsRate && (
                    <div className="invalid-feedback">{errors.targetSavingsRate}</div>
                  )}
                </div>
              </div>

              <div className="mb-4">
                <span className="form-label small fw-semibold d-block">Avatar Accent Color</span>
                <div className="d-flex flex-wrap gap-2">
                  {AVATAR_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={`Select color ${color}`}
                      className="rounded-circle border-2"
                      style={{
                        width: '32px',
                        height: '32px',
                        backgroundColor: color,
                        border:
                          avatarColor === color
                            ? '3px solid var(--ft-text)'
                            : '2px solid transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => setAvatarColor(color)}
                    />
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-emerald rounded-3 px-4">
                <i className="bi bi-check2-circle me-2" />
                Save Profile
              </button>
            </form>
          </div>
        </div>

        {/* Preferences: Currency & Light/Dark Mode */}
        <div className="col-lg-5 d-flex flex-column gap-4">
          <div className="ft-card p-3 p-md-4">
            <h5 className="fw-bold mb-1">Currency & Appearance</h5>
            <small className="text-body-secondary d-block mb-3">
              Changes apply instantly across all cards, forms, and charts.
            </small>

            <div className="mb-4">
              <label htmlFor="currency-select" className="form-label small fw-semibold">
                Display Currency
              </label>
              <select
                id="currency-select"
                className="form-select"
                value={state.settings.currency}
                onChange={(e) => updateSettings({ currency: e.target.value })}
              >
                {CURRENCIES.map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="form-label small fw-semibold d-block mb-2">Theme Mode</span>
              <div className="row g-2">
                {[
                  { id: 'light', label: 'Light Mode', icon: 'bi-sun-fill' },
                  { id: 'dark', label: 'Dark Mode', icon: 'bi-moon-stars-fill' }
                ].map((mode) => {
                  const active = state.settings.theme === mode.id;
                  return (
                    <div key={mode.id} className="col-6">
                      <button
                        type="button"
                        className={`w-100 p-3 rounded-3 border text-center fw-semibold small ${
                          active ? 'border-success bg-emerald-soft' : 'bg-transparent'
                        }`}
                        style={{
                          borderColor: active ? '#10B981' : 'var(--ft-border)',
                          color: active ? 'var(--ft-emerald)' : 'var(--ft-text)'
                        }}
                        onClick={() => updateSettings({ theme: mode.id })}
                      >
                        <i className={`bi ${mode.icon} d-block fs-4 mb-1`} />
                        {mode.label}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Data Management: CSV Export, LocalStorage Info, Reset */}
          <div className="ft-card p-3 p-md-4">
            <h5 className="fw-bold mb-1">Data & LocalStorage</h5>
            <small className="text-body-secondary d-block mb-3">
              Export records or manage browser-persisted financial data.
            </small>

            <div
              className="p-3 rounded-3 border mb-3 d-flex justify-content-between align-items-center"
              style={{ backgroundColor: 'var(--ft-surface-muted)' }}
            >
              <div>
                <div className="fw-semibold small">
                  <i className="bi bi-hdd-fill text-emerald me-2" />
                  LocalStorage Active
                </div>
                <div className="text-body-secondary" style={{ fontSize: '0.76rem' }}>
                  {state.transactions.length} transactions • {state.goals.length} goals •{' '}
                  {storageSizeKB} KB used
                </div>
              </div>
              <span className="badge bg-emerald-soft">Auto-Synced</span>
            </div>

            <div className="d-grid gap-2">
              <button
                type="button"
                className="btn btn-navy rounded-3 py-2"
                onClick={handleExportCSV}
              >
                <i className="bi bi-file-earmark-arrow-down me-2" />
                Export Transactions as CSV ({state.transactions.length})
              </button>

              <button
                type="button"
                className="btn btn-outline-emerald rounded-3 py-2"
                onClick={restoreSampleData}
              >
                <i className="bi bi-arrow-clockwise me-2" />
                Restore Sample Financial Data
              </button>

              <button
                type="button"
                className="btn btn-outline-danger rounded-3 py-2"
                onClick={clearAllData}
              >
                <i className="bi bi-trash3 me-2" />
                Reset & Clear All Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
