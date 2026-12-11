import React from 'react';
import { NAV_ITEMS } from '../../data/constants';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils/formatters';
import BrandLogo from '../common/BrandLogo';

export default function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onBackToLanding
}) {
  const { state, metrics } = useFinance();
  const currency = state.settings.currency;
  const initials = (state.profile.name || 'FT')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop d-lg-none" onClick={onCloseMobile} />}

      <aside
        className={`app-sidebar ${collapsed ? 'is-collapsed' : ''} ${
          mobileOpen ? 'mobile-open' : ''
        }`}
        aria-label="Main navigation"
      >
        <div
          className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom"
          style={{ borderColor: 'rgba(255,255,255,0.08)' }}
        >
          <button
            type="button"
            className="btn p-0 border-0 bg-transparent text-start"
            onClick={onBackToLanding}
            title="Back to Landing Page"
          >
            <BrandLogo compact={collapsed} darkBg subtitle={!collapsed} />
          </button>

          <button
            type="button"
            className="btn btn-sm text-secondary d-none d-lg-inline-flex align-items-center justify-content-center"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{ width: '30px', height: '30px' }}
          >
            <i className={`bi ${collapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`} />
          </button>

          <button
            type="button"
            className="btn btn-sm text-secondary d-lg-none"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        {/* Mini Balance Snapshot */}
        <div className="px-3 pt-3 pb-2 sidebar-hide-collapsed">
          <div
            className="p-3 rounded-3"
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.07)'
            }}
          >
            <div className="d-flex align-items-center justify-content-between mb-1">
              <span className="small text-secondary" style={{ fontSize: '0.73rem' }}>
                Net Balance
              </span>
              <span
                className="badge rounded-pill"
                style={{
                  background: 'rgba(16, 185, 129, 0.16)',
                  color: '#34D399',
                  fontSize: '0.68rem'
                }}
              >
                {currency}
              </span>
            </div>
            <div className="fw-bold font-mono-num fs-5 text-white">
              {formatCurrency(metrics.totalBalance, currency)}
            </div>
            {metrics.budgetWarnings.length > 0 && (
              <div className="mt-2 d-flex align-items-center gap-1 text-warning" style={{ fontSize: '0.72rem' }}>
                <i className="bi bi-exclamation-triangle-fill" />
                <span>
                  {metrics.budgetWarnings.length} budget{' '}
                  {metrics.budgetWarnings.length === 1 ? 'alert' : 'alerts'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Nav List */}
        <nav className="flex-grow-1 px-2 py-2 d-flex flex-column gap-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                title={collapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
              >
                <i className={`bi ${item.icon}`} />
                <span className="sidebar-label">{item.label}</span>
                {item.id === 'budgets' && metrics.budgetWarnings.length > 0 && (
                  <span
                    className="badge rounded-pill bg-warning text-dark ms-auto sidebar-label"
                    style={{ fontSize: '0.68rem' }}
                  >
                    {metrics.budgetWarnings.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom User Profile & Back Home */}
        <div
          className="p-3 border-top"
          style={{ borderColor: 'rgba(255,255,255,0.08)' }}
        >
          <div className="d-flex align-items-center gap-2 mb-2">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
              style={{
                width: '36px',
                height: '36px',
                fontSize: '0.82rem',
                backgroundColor: state.profile.avatarColor || '#10B981'
              }}
            >
              {initials}
            </div>
            <div className="sidebar-label overflow-hidden">
              <div className="fw-semibold text-white small text-truncate">
                {state.profile.name}
              </div>
              <div className="text-secondary text-truncate" style={{ fontSize: '0.72rem' }}>
                {state.profile.role}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-nav-item py-2"
            onClick={onBackToLanding}
            title="Return to Landing Page"
            style={{ fontSize: '0.82rem' }}
          >
            <i className="bi bi-house-door" />
            <span className="sidebar-label">Landing Page</span>
          </button>
        </div>
      </aside>
    </>
  );
}
