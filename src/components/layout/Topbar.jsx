import React from 'react';
import { NAV_ITEMS } from '../../data/constants';
import { useFinance } from '../../context/FinanceContext';
import { getMonthLabel } from '../../utils/formatters';

export default function Topbar({
  activeTab,
  onOpenMobileMenu,
  onOpenTransactionModal,
  onSelectTab
}) {
  const { state, selectedMonth, setSelectedMonth, metrics, toggleTheme } = useFinance();
  const isDark = state.settings.theme === 'dark';
  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  return (
    <header className="app-topbar d-flex flex-wrap align-items-center justify-content-between gap-2">
      <div className="d-flex align-items-center gap-2 gap-md-3">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm d-lg-none rounded-3 px-2 py-1"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation sidebar"
        >
          <i className="bi bi-list fs-5" />
        </button>

        <div>
          <h1 className="h5 fw-bold mb-0 d-flex align-items-center gap-2">
            <span>{currentNav.label}</span>
          </h1>
          <div className="text-body-secondary small d-none sm-d-block d-sm-block" style={{ fontSize: '0.78rem' }}>
            FINEST TRACKER • Active Period: {getMonthLabel(selectedMonth)}
          </div>
        </div>
      </div>

      <div className="d-flex align-items-center gap-2">
        <div className="d-none d-md-flex align-items-center gap-1">
          <label htmlFor="global-month-select" className="visually-hidden">
            Active Month
          </label>
          <select
            id="global-month-select"
            className="form-select form-select-sm"
            style={{ width: '160px', borderRadius: '10px' }}
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            aria-label="Select active month"
          >
            {metrics.availableMonths.map((monthKey) => (
              <option key={monthKey} value={monthKey}>
                {getMonthLabel(monthKey)}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary btn-sm rounded-3 d-inline-flex align-items-center justify-content-center"
          style={{ width: '36px', height: '36px' }}
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          <i className={`bi ${isDark ? 'bi-sun-fill text-warning' : 'bi-moon-stars-fill'}`} />
        </button>

        <button
          type="button"
          className="btn btn-emerald btn-sm rounded-3 px-3 py-2 d-inline-flex align-items-center gap-1"
          onClick={() => onOpenTransactionModal('expense')}
        >
          <i className="bi bi-plus-lg" />
          <span className="d-none d-sm-inline">Add Transaction</span>
          <span className="d-sm-none">Add</span>
        </button>

        <button
          type="button"
          className="btn btn-outline-secondary btn-sm rounded-3 d-none d-sm-inline-flex align-items-center gap-2 px-2 py-1"
          onClick={() => onSelectTab('settings')}
          title="Profile & Settings"
        >
          <span
            className="rounded-circle d-inline-flex align-items-center justify-content-center text-white fw-bold"
            style={{
              width: '24px',
              height: '24px',
              fontSize: '0.7rem',
              backgroundColor: state.profile.avatarColor || '#10B981'
            }}
          >
            {(state.profile.name || 'U')[0].toUpperCase()}
          </span>
          <span className="small fw-semibold">{state.settings.currency}</span>
        </button>
      </div>
    </header>
  );
}
