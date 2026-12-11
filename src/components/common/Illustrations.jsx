import React from 'react';

export function AboutFintechIllustration() {
  return (
    <svg
      viewBox="0 0 480 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-100 h-auto"
      role="img"
      aria-label="2D financial clarity and security illustration"
    >
      <rect width="480" height="340" rx="24" fill="#0B1528" />
      <circle cx="400" cy="68" r="76" fill="rgba(16, 185, 129, 0.12)" />
      <circle cx="72" cy="288" r="64" fill="rgba(14, 165, 233, 0.1)" />

      {/* Main ledger frame */}
      <rect
        x="48"
        y="46"
        width="264"
        height="196"
        rx="16"
        fill="#11213A"
        stroke="rgba(255,255,255,0.12)"
      />
      <rect x="68" y="68" width="94" height="10" rx="5" fill="#34D399" />
      <rect x="68" y="88" width="142" height="8" rx="4" fill="rgba(255,255,255,0.22)" />

      {/* 2D Chart Bars inside frame */}
      <rect x="68" y="164" width="24" height="54" rx="6" fill="rgba(16, 185, 129, 0.35)" />
      <rect x="104" y="142" width="24" height="76" rx="6" fill="rgba(16, 185, 129, 0.55)" />
      <rect x="140" y="152" width="24" height="66" rx="6" fill="rgba(16, 185, 129, 0.45)" />
      <rect x="176" y="122" width="24" height="96" rx="6" fill="#10B981" />
      <rect x="212" y="132" width="24" height="86" rx="6" fill="#34D399" />
      <rect x="248" y="108" width="24" height="110" rx="6" fill="#6EE7B7" />

      {/* Crisp 2D trend line */}
      <path
        d="M80 144L116 124L152 134L188 104L224 114L260 88"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="260" cy="88" r="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />

      {/* Security Shield Card */}
      <rect
        x="266"
        y="148"
        width="166"
        height="136"
        rx="18"
        fill="#FFFFFF"
        stroke="#E2E8F0"
      />
      <circle cx="310" cy="192" r="22" fill="rgba(16, 185, 129, 0.14)" />
      <path
        d="M310 179L321 184V193C321 199.8 316.2 205.5 310 207.5C303.8 205.5 299 199.8 299 193V184L310 179Z"
        fill="#10B981"
      />
      <path
        d="M305.5 192.5L308.8 195.8L315 189.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="342" y="182" width="68" height="9" rx="4.5" fill="#0B1528" />
      <rect x="342" y="198" width="48" height="7" rx="3.5" fill="#94A3B8" />
      <rect x="288" y="232" width="122" height="10" rx="5" fill="#ECFDF5" />
      <rect x="288" y="232" width="92" height="10" rx="5" fill="#10B981" />
      <rect x="288" y="252" width="76" height="7" rx="3.5" fill="#CBD5E1" />

      {/* Bottom Pill Tag */}
      <rect
        x="68"
        y="260"
        width="174"
        height="40"
        rx="12"
        fill="#132644"
        stroke="rgba(52, 211, 153, 0.35)"
      />
      <circle cx="90" cy="280" r="6" fill="#10B981" />
      <rect x="106" y="275" width="114" height="10" rx="5" fill="rgba(255,255,255,0.85)" />
    </svg>
  );
}

export function EmptyTransactionsIllustration() {
  return (
    <svg width="140" height="110" viewBox="0 0 140 110" fill="none" aria-hidden="true">
      <rect x="24" y="14" width="76" height="82" rx="12" fill="var(--ft-surface-muted)" stroke="var(--ft-border-strong)" strokeWidth="2" />
      <rect x="38" y="30" width="48" height="8" rx="4" fill="#10B981" opacity="0.7" />
      <rect x="38" y="46" width="38" height="7" rx="3.5" fill="var(--ft-border-strong)" />
      <rect x="38" y="61" width="46" height="7" rx="3.5" fill="var(--ft-border-strong)" />
      <rect x="38" y="76" width="28" height="7" rx="3.5" fill="var(--ft-border-strong)" />
      <circle cx="100" cy="74" r="22" fill="var(--ft-surface)" stroke="#10B981" strokeWidth="2.5" />
      <path d="M93 74H107M100 67V81" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyIncomeIllustration() {
  return (
    <svg width="140" height="110" viewBox="0 0 140 110" fill="none" aria-hidden="true">
      <rect x="20" y="20" width="100" height="70" rx="14" fill="var(--ft-surface-muted)" stroke="var(--ft-border-strong)" strokeWidth="2" />
      <path d="M36 70L58 52L74 60L102 36" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M91 36H102V47" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="36" cy="70" r="4" fill="#10B981" />
      <circle cx="58" cy="52" r="4" fill="#10B981" />
      <circle cx="74" cy="60" r="4" fill="#10B981" />
    </svg>
  );
}

export function EmptyExpensesIllustration() {
  return (
    <svg width="140" height="110" viewBox="0 0 140 110" fill="none" aria-hidden="true">
      <rect x="18" y="24" width="104" height="64" rx="14" fill="var(--ft-surface-muted)" stroke="var(--ft-border-strong)" strokeWidth="2" />
      <rect x="18" y="38" width="104" height="12" fill="var(--ft-border)" />
      <rect x="32" y="62" width="40" height="10" rx="5" fill="#10B981" opacity="0.45" />
      <circle cx="102" cy="67" r="8" fill="#EF4444" opacity="0.6" />
    </svg>
  );
}

export function EmptyGoalsIllustration() {
  return (
    <svg width="140" height="110" viewBox="0 0 140 110" fill="none" aria-hidden="true">
      <circle cx="70" cy="55" r="38" fill="var(--ft-surface-muted)" stroke="var(--ft-border-strong)" strokeWidth="2" />
      <circle cx="70" cy="55" r="24" stroke="#10B981" strokeWidth="2.5" strokeDasharray="5 4" />
      <circle cx="70" cy="55" r="10" fill="#10B981" />
      <path d="M92 32L72 52" stroke="#0B1528" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyAnalyticsIllustration() {
  return (
    <svg width="140" height="110" viewBox="0 0 140 110" fill="none" aria-hidden="true">
      <rect x="20" y="18" width="100" height="74" rx="14" fill="var(--ft-surface-muted)" stroke="var(--ft-border-strong)" strokeWidth="2" />
      <rect x="36" y="58" width="14" height="22" rx="4" fill="#10B981" opacity="0.4" />
      <rect x="58" y="44" width="14" height="36" rx="4" fill="#10B981" opacity="0.65" />
      <rect x="80" y="34" width="14" height="46" rx="4" fill="#10B981" />
      <line x1="32" y1="80" x2="108" y2="80" stroke="var(--ft-border-strong)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
