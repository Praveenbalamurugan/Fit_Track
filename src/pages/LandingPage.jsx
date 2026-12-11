import React, { useEffect, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/formatters';
import BrandLogo from '../components/common/BrandLogo';
import { AboutFintechIllustration } from '../components/common/Illustrations';
import LoginModal from '../components/common/LoginModal';

const FEATURES = [
  {
    icon: 'bi-arrow-left-right',
    title: 'Smart Transaction Ledger',
    desc: 'Log income and expenses in seconds with instant search, category filters, payment method tagging, and date/amount sorting.'
  },
  {
    icon: 'bi-sliders',
    title: 'Proactive Budget Guardrails',
    desc: 'Set monthly and category-wise caps with live progress bars and smart warnings whenever spending approaches your limit.'
  },
  {
    icon: 'bi-bar-chart-line',
    title: 'Interactive Visual Analytics',
    desc: 'Inspect Income vs Expense, monthly spending velocity, category distribution, and savings trends powered by live Chart.js graphs.'
  },
  {
    icon: 'bi-bullseye',
    title: 'Goal-Driven Savings',
    desc: 'Track milestones like an Emergency Fund, Laptop, Bike, or Travel Fund with instant fund contributions and completion meters.'
  },
  {
    icon: 'bi-file-earmark-spreadsheet',
    title: 'Instant CSV Export & Multi-Currency',
    desc: 'Native ₹ INR Indian numbering support plus USD, EUR, GBP switching and one-click CSV spreadsheet exports.'
  },
  {
    icon: 'bi-shield-lock',
    title: '100% Local-First Privacy',
    desc: 'Zero third-party servers. All transactions, budgets, and goals stay encrypted inside your browser LocalStorage.'
  }
];

export default function LandingPage({ onLaunchApp }) {
  const { state, metrics } = useFinance();
  const [previewTab, setPreviewTab] = useState('overview');
  const [navScrolled, setNavScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);

  const currency = state.settings.currency;

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-on-scroll');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.12 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const previewBalance = metrics.totalBalance || 417000;
  const previewIncome = metrics.monthIncome || 116900;
  const previewExpenses = metrics.monthExpenses || 49750;
  const previewSavingsRate = Math.max(0, metrics.savingsPercentage || 60.9).toFixed(1);

  return (
    <div className="landing-wrapper">
      {/* Navigation Bar */}
      <nav className={`navbar navbar-expand-lg fixed-top landing-navbar ${navScrolled ? 'is-scrolled' : ''}`}>
        <div className="container py-1">
          <a
            href="#top"
            className="navbar-brand text-decoration-none"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <BrandLogo darkBg subtitle />
          </a>

          <button
            className="navbar-toggler border-secondary text-white"
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((prev) => !prev)}
          >
            <i className={`bi ${mobileNavOpen ? 'bi-x-lg' : 'bi-list'} fs-4`} />
          </button>

          <div className={`collapse navbar-collapse ${mobileNavOpen ? 'show mt-3 pb-2' : ''}`}>
            <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-2">
              <li className="nav-item">
                <a
                  className="nav-link landing-nav-link"
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('features');
                  }}
                >
                  Features
                </a>
              </li>
              <li className="nav-item">
                <a
                  className="nav-link landing-nav-link"
                  href="#about"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('about');
                  }}
                >
                  About
                </a>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className="nav-link landing-nav-link border-0 bg-transparent text-start w-100"
                  onClick={() => {
                    setMobileNavOpen(false);
                    setLoginOpen(true);
                  }}
                >
                  Login
                </button>
              </li>
            </ul>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-light btn-sm px-3 py-2 rounded-3"
                onClick={() => {
                  setMobileNavOpen(false);
                  setLoginOpen(true);
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className="btn btn-emerald btn-sm px-3 py-2 rounded-3"
                onClick={() => onLaunchApp('dashboard')}
              >
                Get Started
                <i className="bi bi-arrow-right ms-2" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header id="top" className="landing-hero">
        <div className="landing-hero-grid" />
        <div className="landing-hero-glow" />

        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center g-5">
            <div className="col-lg-6 anim-fade-up">
              <div className="hero-badge mb-4">
                <span
                  className="rounded-circle bg-success anim-pulse-dot"
                  style={{ width: '8px', height: '8px', display: 'inline-block' }}
                />
                <span>FINEST TRACKER • Personal Wealth Cockpit</span>
              </div>

              <h1 className="hero-title mb-3">Take Control of Your Money.</h1>
              <p className="hero-subtitle mb-4">
                Track smarter. Spend better. Build your financial future.
              </p>

              <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
                <button
                  type="button"
                  className="btn btn-emerald btn-lg px-4 py-3 rounded-3 fw-bold"
                  onClick={() => onLaunchApp('dashboard')}
                >
                  Get Started
                  <i className="bi bi-arrow-right ms-2" />
                </button>

                <button
                  type="button"
                  className="btn btn-outline-light btn-lg px-4 py-3 rounded-3 fw-semibold"
                  onClick={() => scrollToSection('features')}
                >
                  Explore Features
                </button>
              </div>

              <div className="d-flex flex-wrap gap-4 pt-3 border-top border-white border-opacity-10">
                <div>
                  <div className="fw-bold text-white fs-5 font-mono-num">₹ INR Ready</div>
                  <div className="text-secondary small">Multi-currency & CSV export</div>
                </div>
                <div>
                  <div className="fw-bold text-emerald fs-5">100% Private</div>
                  <div className="text-secondary small">Instant LocalStorage persistence</div>
                </div>
                <div>
                  <div className="fw-bold text-white fs-5">8 Smart Modules</div>
                  <div className="text-secondary small">Budgets, Analytics & Goals</div>
                </div>
              </div>
            </div>

            {/* Right-side Financial Dashboard Preview */}
            <div className="col-lg-6 anim-fade-up">
              <div
                className="position-relative px-sm-2"
                style={{ paddingTop: '48px', paddingBottom: '48px' }}
              >
                {/* Floating 2D Stat Chip Top */}
                <div
                  className="preview-floating-chip anim-float-2d d-none d-sm-flex align-items-center gap-2"
                  style={{ top: '0px', right: '18px' }}
                >
                  <div className="kpi-icon-pill bg-emerald-soft" style={{ width: '36px', height: '36px' }}>
                    <i className="bi bi-graph-up-arrow fs-6" />
                  </div>
                  <div>
                    <div className="text-muted" style={{ fontSize: '0.68rem', fontWeight: 700 }}>
                      SAVINGS RATE
                    </div>
                    <div className="fw-bold text-dark font-mono-num" style={{ fontSize: '0.92rem' }}>
                      {previewSavingsRate}% Saved
                    </div>
                  </div>
                </div>

                {/* Main Preview Card */}
                <div className="preview-shell">
                  <div className="preview-topbar">
                    <div className="preview-dots d-flex align-items-center">
                      <span style={{ backgroundColor: '#EF4444' }} />
                      <span style={{ backgroundColor: '#F59E0B' }} />
                      <span style={{ backgroundColor: '#10B981' }} />
                      <small className="text-secondary ms-2 fw-semibold">
                        Finest Tracker Live Preview
                      </small>
                    </div>

                    <div className="d-flex gap-1">
                      {[
                        { id: 'overview', label: 'Overview' },
                        { id: 'budgets', label: 'Budgets' },
                        { id: 'goals', label: 'Goals' }
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          className={`preview-tab-btn ${previewTab === t.id ? 'active' : ''}`}
                          onClick={() => setPreviewTab(t.id)}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {previewTab === 'overview' && (
                    <div>
                      <div className="row g-2 mb-3">
                        <div className="col-12 col-sm-4">
                          <div className="preview-stat-box">
                            <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                              Total Balance
                            </div>
                            <div className="fw-bold text-white font-mono-num mt-1" style={{ fontSize: '1.05rem' }}>
                              {formatCurrency(previewBalance, currency)}
                            </div>
                            <div className="text-emerald mt-1" style={{ fontSize: '0.7rem' }}>
                              <i className="bi bi-arrow-up-right me-1" />
                              Healthy net flow
                            </div>
                          </div>
                        </div>
                        <div className="col-6 col-sm-4">
                          <div className="preview-stat-box">
                            <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                              Monthly Income
                            </div>
                            <div className="fw-bold text-emerald font-mono-num mt-1" style={{ fontSize: '1.05rem' }}>
                              {formatCurrency(previewIncome, currency)}
                            </div>
                            <div className="text-secondary mt-1" style={{ fontSize: '0.7rem' }}>
                              Salary + Consulting
                            </div>
                          </div>
                        </div>
                        <div className="col-6 col-sm-4">
                          <div className="preview-stat-box">
                            <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                              Monthly Expenses
                            </div>
                            <div className="fw-bold font-mono-num mt-1" style={{ fontSize: '1.05rem', color: '#FCA5A5' }}>
                              {formatCurrency(previewExpenses, currency)}
                            </div>
                            <div className="text-secondary mt-1" style={{ fontSize: '0.7rem' }}>
                              Within budget cap
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 2D Vector Cashflow Sparkline */}
                      <div className="preview-stat-box mb-3">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="text-white small fw-semibold">6-Month Cashflow Trend</span>
                          <span className="badge bg-emerald-soft">Income vs Expense</span>
                        </div>
                        <svg viewBox="0 0 380 96" className="w-100 h-auto" aria-hidden="true">
                          <defs>
                            <linearGradient id="emeraldArea2d" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#10B981" stopOpacity="0.38" />
                              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <line x1="0" y1="24" x2="380" y2="24" stroke="rgba(255,255,255,0.06)" />
                          <line x1="0" y1="54" x2="380" y2="54" stroke="rgba(255,255,255,0.06)" />
                          <line x1="0" y1="84" x2="380" y2="84" stroke="rgba(255,255,255,0.08)" />
                          <path
                            d="M10 66 C 65 56, 95 44, 145 48 C 195 52, 235 28, 285 32 C 325 36, 355 18, 372 14 L 372 88 L 10 88 Z"
                            fill="url(#emeraldArea2d)"
                          />
                          <path
                            d="M10 66 C 65 56, 95 44, 145 48 C 195 52, 235 28, 285 32 C 325 36, 355 18, 372 14"
                            stroke="#10B981"
                            strokeWidth="3"
                            fill="none"
                            strokeLinecap="round"
                          />
                          <path
                            d="M10 78 C 70 74, 110 68, 150 72 C 205 76, 240 62, 290 66 C 330 69, 355 58, 372 60"
                            stroke="#F87171"
                            strokeWidth="2.2"
                            strokeDasharray="4 4"
                            fill="none"
                            strokeLinecap="round"
                          />
                          <circle cx="372" cy="14" r="4.5" fill="#34D399" stroke="#0B1528" strokeWidth="2" />
                        </svg>
                      </div>

                      <div className="d-flex align-items-center justify-content-between text-secondary small px-1">
                        <span>
                          <i className="bi bi-check2-circle text-emerald me-1" />
                          Real-time calculations
                        </span>
                        <button
                          type="button"
                          className="btn btn-link btn-sm text-emerald text-decoration-none p-0 fw-semibold"
                          onClick={() => onLaunchApp('dashboard')}
                        >
                          Open Live Dashboard <i className="bi bi-arrow-right-short" />
                        </button>
                      </div>
                    </div>
                  )}

                  {previewTab === 'budgets' && (
                    <div className="d-flex flex-column gap-2 py-1">
                      {[
                        { name: 'Food & Dining', used: 8750, cap: 10000, pct: 88, color: '#F59E0B' },
                        { name: 'Shopping & Gear', used: 6900, cap: 8000, pct: 86, color: '#F59E0B' },
                        { name: 'Bills & Rent', used: 16500, cap: 20000, pct: 83, color: '#10B981' },
                        { name: 'Transport', used: 3400, cap: 5000, pct: 68, color: '#10B981' }
                      ].map((row) => (
                        <div key={row.name} className="preview-stat-box">
                          <div className="d-flex justify-content-between small mb-1">
                            <span className="text-white fw-semibold">{row.name}</span>
                            <span className="font-mono-num text-secondary">
                              {formatCurrency(row.used, currency)} / {formatCurrency(row.cap, currency)}
                            </span>
                          </div>
                          <div
                            className="rounded-pill overflow-hidden"
                            style={{ height: '7px', background: 'rgba(255,255,255,0.08)' }}
                          >
                            <div
                              style={{
                                width: `${row.pct}%`,
                                height: '100%',
                                backgroundColor: row.color,
                                borderRadius: '999px'
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {previewTab === 'goals' && (
                    <div className="d-flex flex-column gap-2 py-1">
                      {[
                        { name: 'Buy a Laptop', saved: 78000, target: 95000, pct: 82 },
                        { name: 'Emergency Fund', saved: 175000, target: 250000, pct: 70 },
                        { name: 'Buy a Bike', saved: 96000, target: 145000, pct: 66 },
                        { name: 'Travel Fund', saved: 36000, target: 65000, pct: 55 }
                      ].map((g) => (
                        <div key={g.name} className="preview-stat-box d-flex align-items-center justify-content-between gap-3">
                          <div className="flex-grow-1">
                            <div className="d-flex justify-content-between small mb-1">
                              <span className="text-white fw-semibold">{g.name}</span>
                              <span className="text-emerald fw-bold font-mono-num">{g.pct}%</span>
                            </div>
                            <div
                              className="rounded-pill overflow-hidden"
                              style={{ height: '7px', background: 'rgba(255,255,255,0.08)' }}
                            >
                              <div
                                style={{
                                  width: `${g.pct}%`,
                                  height: '100%',
                                  backgroundColor: '#10B981',
                                  borderRadius: '999px'
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Floating 2D Chip Bottom Left */}
                <div
                  className="preview-floating-chip d-none d-sm-flex align-items-center gap-2"
                  style={{ bottom: '0px', left: '16px' }}
                >
                  <i className="bi bi-shield-check-fill text-emerald fs-5" />
                  <div style={{ fontSize: '0.78rem' }}>
                    <span className="fw-bold d-block text-dark">Budget Guardrail Active</span>
                    <span className="text-muted">Instant limit warnings</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section id="features" className="landing-section">
        <div className="container">
          <div className="text-center mx-auto mb-5 reveal-on-scroll" style={{ maxWidth: '640px' }}>
            <span className="badge bg-emerald-soft px-3 py-2 rounded-pill mb-3">
              POWERFUL CAPABILITIES
            </span>
            <h2 className="fw-bold display-6 mb-3" style={{ letterSpacing: '-0.02em' }}>
              Everything You Need to Master Personal Cashflow
            </h2>
            <p className="text-secondary">
              Engineered as a complete personal finance cockpit — fast, intuitive, and distraction-free
              from day one.
            </p>
          </div>

          <div className="row g-4">
            {FEATURES.map((feat) => (
              <div key={feat.title} className="col-md-6 col-lg-4 reveal-on-scroll">
                <div className="landing-feature-card">
                  <div className="feature-icon-box">
                    <i className={`bi ${feat.icon}`} />
                  </div>
                  <h5 className="fw-bold mb-2">{feat.title}</h5>
                  <p className="text-secondary mb-0" style={{ fontSize: '0.94rem', lineHeight: 1.65 }}>
                    {feat.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About / How It Works Section */}
      <section id="about" className="landing-section landing-section-alt">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 reveal-on-scroll">
              <AboutFintechIllustration />
            </div>

            <div className="col-lg-6 reveal-on-scroll">
              <span className="badge bg-emerald-soft px-3 py-2 rounded-pill mb-3">
                ABOUT FINEST TRACKER
              </span>
              <h2 className="fw-bold display-6 mb-3" style={{ letterSpacing: '-0.02em' }}>
                Built for Clarity, Speed & Financial Confidence
              </h2>
              <p className="text-secondary mb-4" style={{ lineHeight: 1.7 }}>
                FINEST TRACKER brings bank-grade visual clarity to everyday personal finance. Track
                every rupee, prevent budget surprises, and watch your savings goals accelerate — all
                without creating external cloud accounts.
              </p>

              <div className="d-flex flex-column gap-3 mb-4">
                {[
                  {
                    step: '01',
                    title: 'Log or Review Sample Cashflow',
                    text: 'Start immediately with realistic financial sample data or record your own income & expenses.'
                  },
                  {
                    step: '02',
                    title: 'Set Smart Monthly & Category Budgets',
                    text: 'Receive real-time progress bars and automatic warnings as spending nears your threshold.'
                  },
                  {
                    step: '03',
                    title: 'Analyze Trends & Reach Goals Faster',
                    text: 'Use interactive Chart.js reports and dedicated goal trackers to grow long-term wealth.'
                  }
                ].map((item) => (
                  <div
                    key={item.step}
                    className="d-flex align-items-start gap-3 p-3 rounded-4 bg-white border"
                  >
                    <span
                      className="fw-bold font-mono-num rounded-3 px-2 py-1"
                      style={{
                        backgroundColor: '#0B1528',
                        color: '#34D399',
                        fontSize: '0.82rem'
                      }}
                    >
                      {item.step}
                    </span>
                    <div>
                      <div className="fw-bold mb-1">{item.title}</div>
                      <div className="text-secondary small">{item.text}</div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="btn btn-emerald px-4 py-2 rounded-3"
                onClick={() => onLaunchApp('dashboard')}
              >
                Launch Application Now
                <i className="bi bi-arrow-right ms-2" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-5" style={{ backgroundColor: '#0B1528', color: '#FFFFFF' }}>
        <div className="container py-3">
          <div className="row align-items-center justify-content-between g-4">
            <div className="col-lg-8">
              <h2 className="fw-bold mb-2">Ready to Transform Your Financial Habits?</h2>
              <p className="text-secondary mb-0">
                FINEST TRACKER — Track Smarter. Live Better. Zero setup, instant browser persistence.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <button
                type="button"
                className="btn btn-emerald btn-lg px-4 py-3 rounded-3 fw-bold"
                onClick={() => onLaunchApp('dashboard')}
              >
                Get Started Free
                <i className="bi bi-arrow-right ms-2" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <div className="row g-4 pb-4 border-bottom border-white border-opacity-10">
            <div className="col-lg-4">
              <BrandLogo darkBg subtitle />
              <p className="text-secondary small mt-3 mb-3" style={{ maxWidth: '300px' }}>
                A modern personal finance tracking application crafted for effortless budgeting,
                analytics, and goal achievement.
              </p>
              <div className="d-flex gap-2">
                <span className="badge bg-dark border border-secondary text-light">HTML5 & CSS3</span>
                <span className="badge bg-dark border border-secondary text-light">Bootstrap 5</span>
                <span className="badge bg-dark border border-secondary text-light">React JS</span>
              </div>
            </div>

            <div className="col-6 col-md-4 col-lg-2">
              <h6 className="text-white fw-bold mb-3 small text-uppercase">Navigation</h6>
              <ul className="list-unstyled d-flex flex-column gap-1">
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => scrollToSection('features')}
                  >
                    Features
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => scrollToSection('about')}
                  >
                    About
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => setLoginOpen(true)}
                  >
                    Login
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-6 col-md-4 col-lg-3">
              <h6 className="text-white fw-bold mb-3 small text-uppercase">Finance Modules</h6>
              <ul className="list-unstyled d-flex flex-column gap-1">
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => onLaunchApp('dashboard')}
                  >
                    Finance Dashboard
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => onLaunchApp('transactions')}
                  >
                    Transactions Ledger
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => onLaunchApp('budgets')}
                  >
                    Budget Management
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => onLaunchApp('analytics')}
                  >
                    Analytics & Reports
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-md-4 col-lg-3">
              <h6 className="text-white fw-bold mb-3 small text-uppercase">Wealth & Settings</h6>
              <ul className="list-unstyled d-flex flex-column gap-1">
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => onLaunchApp('goals')}
                  >
                    Savings Goals
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => onLaunchApp('settings')}
                  >
                    Profile & CSV Export
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => setPrivacyModalOpen(true)}
                  >
                    LocalStorage Privacy
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center pt-4 gap-2 small text-secondary">
            <span>© {new Date().getFullYear()} FINEST TRACKER. All rights reserved.</span>
            <span className="text-emerald fw-semibold">Track Smarter. Live Better.</span>
          </div>
        </div>
      </footer>

      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={() => {
          setLoginOpen(false);
          onLaunchApp('dashboard');
        }}
      />

      {privacyModalOpen && (
        <div
          className="ft-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setPrivacyModalOpen(false)}
        >
          <div className="ft-modal-dialog" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-content p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">
                  <i className="bi bi-shield-lock-fill text-emerald me-2" />
                  Local-First Data Privacy
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setPrivacyModalOpen(false)}
                />
              </div>
              <p className="text-body-secondary small mb-3">
                FINEST TRACKER runs 100% inside your browser. No data is transmitted to external
                databases or remote servers. Everything — transactions, category budgets, savings
                goals, and preferences — persists locally via browser LocalStorage.
              </p>
              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-3"
                  onClick={() => setPrivacyModalOpen(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-emerald rounded-3"
                  onClick={() => {
                    setPrivacyModalOpen(false);
                    onLaunchApp('settings');
                  }}
                >
                  Manage Storage in Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
