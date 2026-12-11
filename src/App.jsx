import React, { useEffect, useState } from 'react';
import { FinanceProvider } from './context/FinanceContext';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import ToastContainer from './components/common/ToastContainer';
import ConfirmModal from './components/common/ConfirmModal';
import TransactionModal from './components/common/TransactionModal';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import IncomePage from './pages/IncomePage';
import ExpensesPage from './pages/ExpensesPage';
import BudgetsPage from './pages/BudgetsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import GoalsPage from './pages/GoalsPage';
import SettingsPage from './pages/SettingsPage';

const VALID_TABS = new Set([
  'dashboard',
  'transactions',
  'income',
  'expenses',
  'budgets',
  'analytics',
  'goals',
  'settings'
]);

function readInitialRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (hash.startsWith('app/')) {
    const tab = hash.slice(4);
    if (VALID_TABS.has(tab)) {
      return { view: 'app', tab };
    }
    return { view: 'app', tab: 'dashboard' };
  }
  return { view: 'landing', tab: 'dashboard' };
}

function AppContent() {
  const initialRoute = readInitialRoute();
  const [view, setView] = useState(initialRoute.view);
  const [activeTab, setActiveTab] = useState(initialRoute.tab);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Shared Add/Edit Transaction Modal State
  const [txModalState, setTxModalState] = useState({
    isOpen: false,
    editingTransaction: null,
    defaultType: 'expense',
    lockType: false
  });

  useEffect(() => {
    const onHashChange = () => {
      const next = readInitialRoute();
      setView(next.view);
      setActiveTab(next.tab);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToApp = (tab = 'dashboard') => {
    const safeTab = VALID_TABS.has(tab) ? tab : 'dashboard';
    setActiveTab(safeTab);
    setView('app');
    window.location.hash = `app/${safeTab}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToLanding = () => {
    setView('landing');
    setMobileMenuOpen(false);
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const selectTab = (tab) => {
    const safeTab = VALID_TABS.has(tab) ? tab : 'dashboard';
    setActiveTab(safeTab);
    window.location.hash = `app/${safeTab}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTransactionModal = (defaultType = 'expense', lockType = false) => {
    setTxModalState({
      isOpen: true,
      editingTransaction: null,
      defaultType,
      lockType
    });
  };

  const openEditTransactionModal = (tx) => {
    setTxModalState({
      isOpen: true,
      editingTransaction: tx,
      defaultType: tx.type,
      lockType: false
    });
  };

  const closeTransactionModal = () => {
    setTxModalState((prev) => ({ ...prev, isOpen: false, editingTransaction: null }));
  };

  return (
    <>
      {view === 'landing' ? (
        <LandingPage onLaunchApp={navigateToApp} />
      ) : (
        <div className="app-shell">
          <Sidebar
            activeTab={activeTab}
            onSelectTab={selectTab}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
            onBackToLanding={navigateToLanding}
          />

          <div className={`app-main ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            <Topbar
              activeTab={activeTab}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
              onOpenTransactionModal={openTransactionModal}
              onSelectTab={selectTab}
            />

            <main className="app-content">
              <div className="container-fluid px-0" style={{ maxWidth: '1440px' }}>
                {activeTab === 'dashboard' && (
                  <DashboardPage
                    onNavigate={selectTab}
                    onOpenTransactionModal={openTransactionModal}
                    onEditTransaction={openEditTransactionModal}
                  />
                )}
                {activeTab === 'transactions' && (
                  <TransactionsPage
                    onOpenTransactionModal={openTransactionModal}
                    onEditTransaction={openEditTransactionModal}
                  />
                )}
                {activeTab === 'income' && (
                  <IncomePage
                    onOpenTransactionModal={openTransactionModal}
                    onEditTransaction={openEditTransactionModal}
                  />
                )}
                {activeTab === 'expenses' && (
                  <ExpensesPage
                    onOpenTransactionModal={openTransactionModal}
                    onEditTransaction={openEditTransactionModal}
                  />
                )}
                {activeTab === 'budgets' && <BudgetsPage />}
                {activeTab === 'analytics' && (
                  <AnalyticsPage onOpenTransactionModal={openTransactionModal} />
                )}
                {activeTab === 'goals' && <GoalsPage />}
                {activeTab === 'settings' && <SettingsPage />}
              </div>
            </main>
          </div>
        </div>
      )}

      <TransactionModal
        isOpen={txModalState.isOpen}
        onClose={closeTransactionModal}
        editingTransaction={txModalState.editingTransaction}
        defaultType={txModalState.defaultType}
        lockType={txModalState.lockType}
      />
      <ConfirmModal />
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  );
}
