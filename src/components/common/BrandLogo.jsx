import React from 'react';

export default function BrandLogo({ compact = false, darkBg = true, subtitle = false }) {
  return (
    <div className="d-inline-flex align-items-center gap-2 user-select-none">
      <svg
        width="36"
        height="36"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="11"
          fill={darkBg ? '#102442' : '#0B1528'}
          stroke="rgba(16, 185, 129, 0.45)"
          strokeWidth="1.5"
        />
        <path
          d="M10 26L16.5 18.5L22.5 22.5L30 13"
          stroke="#10B981"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M25 13H30V18"
          stroke="#34D399"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="10" cy="26" r="2.2" fill="#34D399" />
      </svg>
      {!compact && (
        <div className="d-flex flex-column lh-1">
          <span
            className="fw-bold tracking-tight"
            style={{
              fontSize: '1.02rem',
              letterSpacing: '0.02em',
              color: darkBg ? '#FFFFFF' : 'var(--ft-text)'
            }}
          >
            FINEST <span className="text-emerald">TRACKER</span>
          </span>
          {subtitle && (
            <small
              style={{
                fontSize: '0.66rem',
                color: darkBg ? '#94A3B8' : 'var(--ft-text-muted)',
                marginTop: '3px',
                letterSpacing: '0.04em'
              }}
            >
              Track Smarter. Live Better.
            </small>
          )}
        </div>
      )}
    </div>
  );
}
