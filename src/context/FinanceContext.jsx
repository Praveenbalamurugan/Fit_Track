import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { EXPENSE_CATEGORIES } from '../data/constants';
import { createEmptyState, createSampleData } from '../data/sampleData';
import {
  exportTransactionsCSV,
  generateId,
  getLastNMonths,
  getMonthKey
} from '../utils/formatters';
import { loadStoredState, saveStoredState } from '../utils/storage';

const FinanceContext = createContext(null);

function buildInitialState() {
  const saved = loadStoredState();
  if (saved && saved.hasInitialized) {
    const fallback = createSampleData();
    return {
      transactions: Array.isArray(saved.transactions) ? saved.transactions : [],
      monthlyBudget: typeof saved.monthlyBudget === 'number' ? saved.monthlyBudget : 0,
      categoryBudgets:
        saved.categoryBudgets && typeof saved.categoryBudgets === 'object'
          ? saved.categoryBudgets
          : {},
      goals: Array.isArray(saved.goals) ? saved.goals : [],
      profile: { ...fallback.profile, ...(saved.profile || {}) },
      settings: { ...fallback.settings, ...(saved.settings || {}) },
      isAuthenticated: Boolean(saved.isAuthenticated),
      hasInitialized: true
    };
  }
  const sample = createSampleData();
  saveStoredState(sample);
  return sample;
}

export function FinanceProvider({ children }) {
  const [state, setState] = useState(buildInitialState);
  const [selectedMonth, setSelectedMonth] = useState(() => getMonthKey());
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);

  // Persist every state change to LocalStorage
  useEffect(() => {
    saveStoredState(state);
  }, [state]);

  // Sync Bootstrap 5 & custom theme attribute on document root
  useEffect(() => {
    const theme = state.settings.theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-bs-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [state.settings.theme]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, variant = 'success', title = null) => {
      const id = generateId('toast');
      const resolvedTitle =
        title ||
        (variant === 'success'
          ? 'Success'
          : variant === 'warning'
            ? 'Warning'
            : variant === 'danger'
              ? 'Error'
              : 'Notice');
      setToasts((prev) => [...prev.slice(-3), { id, message, variant, title: resolvedTitle }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const requestConfirm = useCallback((options) => {
    return new Promise((resolve) => {
      setConfirmState({
        title: options.title || 'Confirm Action',
        message: options.message || 'Are you sure you want to proceed?',
        confirmText: options.confirmText || 'Confirm',
        cancelText: options.cancelText || 'Cancel',
        variant: options.variant || 'danger',
        onConfirm: () => {
          setConfirmState(null);
          resolve(true);
        },
        onCancel: () => {
          setConfirmState(null);
          resolve(false);
        }
      });
    });
  }, []);

  // Transaction CRUD
  const addTransaction = useCallback(
    (txInput) => {
      const newTx = {
        id: generateId('tx'),
        type: txInput.type === 'income' ? 'income' : 'expense',
        title: txInput.title.trim(),
        amount: Number(txInput.amount),
        date: txInput.date,
        category: txInput.category,
        paymentMethod: txInput.paymentMethod,
        notes: (txInput.notes || '').trim()
      };
      setState((prev) => ({
        ...prev,
        transactions: [newTx, ...prev.transactions]
      }));
      showToast(
        `${newTx.type === 'income' ? 'Income' : 'Expense'} "${newTx.title}" added successfully.`,
        'success'
      );
      return newTx;
    },
    [showToast]
  );

  const updateTransaction = useCallback(
    (id, txInput) => {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((tx) =>
          tx.id === id
            ? {
                ...tx,
                type: txInput.type === 'income' ? 'income' : 'expense',
                title: txInput.title.trim(),
                amount: Number(txInput.amount),
                date: txInput.date,
                category: txInput.category,
                paymentMethod: txInput.paymentMethod,
                notes: (txInput.notes || '').trim()
              }
            : tx
        )
      }));
      showToast(`Transaction "${txInput.title.trim()}" updated.`, 'success');
    },
    [showToast]
  );

  const deleteTransaction = useCallback(
    async (tx) => {
      const ok = await requestConfirm({
        title: 'Delete Transaction',
        message: `Remove "${tx.title}"? This updates all dashboard totals and charts immediately.`,
        confirmText: 'Delete',
        variant: 'danger'
      });
      if (!ok) return false;
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((item) => item.id !== tx.id)
      }));
      showToast(`Deleted "${tx.title}".`, 'info');
      return true;
    },
    [requestConfirm, showToast]
  );

  // Budget Actions
  const updateMonthlyBudget = useCallback(
    (limit) => {
      const numeric = Math.max(0, Number(limit) || 0);
      setState((prev) => ({
        ...prev,
        monthlyBudget: numeric
      }));
      showToast('Monthly budget limit updated.', 'success');
    },
    [showToast]
  );

  const updateCategoryBudget = useCallback(
    (category, limit) => {
      const numeric = Math.max(0, Number(limit) || 0);
      setState((prev) => {
        const next = { ...prev.categoryBudgets };
        if (numeric <= 0) {
          delete next[category];
        } else {
          next[category] = numeric;
        }
        return {
          ...prev,
          categoryBudgets: next
        };
      });
      showToast(
        numeric > 0
          ? `Budget updated for ${category}.`
          : `Category budget cleared for ${category}.`,
        'success'
      );
    },
    [showToast]
  );

  // Savings Goals CRUD
  const addGoal = useCallback(
    (goalInput) => {
      const newGoal = {
        id: generateId('goal'),
        title: goalInput.title.trim(),
        icon: goalInput.icon || 'bi-bullseye',
        targetAmount: Number(goalInput.targetAmount),
        savedAmount: Math.max(0, Number(goalInput.savedAmount) || 0),
        targetDate: goalInput.targetDate || '',
        priority: goalInput.priority || 'Medium',
        notes: (goalInput.notes || '').trim()
      };
      setState((prev) => ({
        ...prev,
        goals: [newGoal, ...prev.goals]
      }));
      showToast(`Savings goal "${newGoal.title}" created.`, 'success');
      return newGoal;
    },
    [showToast]
  );

  const updateGoal = useCallback(
    (id, goalInput) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === id
            ? {
                ...g,
                title: goalInput.title.trim(),
                icon: goalInput.icon || g.icon,
                targetAmount: Number(goalInput.targetAmount),
                savedAmount: Math.max(0, Number(goalInput.savedAmount) || 0),
                targetDate: goalInput.targetDate || '',
                priority: goalInput.priority || 'Medium',
                notes: (goalInput.notes || '').trim()
              }
            : g
        )
      }));
      showToast(`Updated goal "${goalInput.title.trim()}".`, 'success');
    },
    [showToast]
  );

  const contributeToGoal = useCallback(
    (id, amount) => {
      const numeric = Number(amount);
      if (!Number.isFinite(numeric) || numeric <= 0) {
        showToast('Enter a valid positive contribution amount.', 'danger');
        return false;
      }
      let goalName = '';
      let reachedGoal = false;
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id !== id) return g;
          goalName = g.title;
          const nextSaved = g.savedAmount + numeric;
          if (g.savedAmount < g.targetAmount && nextSaved >= g.targetAmount) {
            reachedGoal = true;
          }
          return { ...g, savedAmount: nextSaved };
        })
      }));
      if (reachedGoal) {
        showToast(`Congratulations! "${goalName}" target reached!`, 'success', 'Goal Achieved');
      } else {
        showToast(`Added funds to "${goalName}".`, 'success');
      }
      return true;
    },
    [showToast]
  );

  const deleteGoal = useCallback(
    async (goal) => {
      const ok = await requestConfirm({
        title: 'Delete Savings Goal',
        message: `Delete "${goal.title}"? Saved progress tracking for this goal will be removed.`,
        confirmText: 'Delete Goal',
        variant: 'danger'
      });
      if (!ok) return false;
      setState((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== goal.id)
      }));
      showToast(`Deleted goal "${goal.title}".`, 'info');
      return true;
    },
    [requestConfirm, showToast]
  );

  // Profile & Settings
  const updateProfile = useCallback(
    (profileUpdates) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...profileUpdates }
      }));
      showToast('Profile settings saved.', 'success');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (settingsUpdates, silent = false) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...settingsUpdates }
      }));
      if (!silent) {
        showToast('Preferences updated.', 'success');
      }
    },
    [showToast]
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark'
      }
    }));
  }, []);

  const loginUser = useCallback(
    (userInfo) => {
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          name: userInfo?.name?.trim() || prev.profile.name,
          email: userInfo?.email?.trim() || prev.profile.email
        },
        isAuthenticated: true
      }));
      showToast(`Welcome back, ${userInfo?.name?.trim() || state.profile.name}!`, 'success');
    },
    [showToast, state.profile.name]
  );

  const clearAllData = useCallback(async () => {
    const ok = await requestConfirm({
      title: 'Reset All Financial Data',
      message:
        'This will permanently clear all transactions, budgets, and savings goals in LocalStorage. You can start fresh or restore sample data later.',
      confirmText: 'Yes, Clear Everything',
      variant: 'danger'
    });
    if (!ok) return false;
    setState((prev) => createEmptyState(prev.profile, prev.settings));
    showToast('All financial data cleared. Starting with a clean slate.', 'warning');
    return true;
  }, [requestConfirm, showToast]);

  const restoreSampleData = useCallback(async () => {
    const ok = await requestConfirm({
      title: 'Restore Sample Financial Data',
      message:
        'Replace your current transactions, budgets, and goals with realistic sample fintech data?',
      confirmText: 'Restore Sample Data',
      variant: 'primary'
    });
    if (!ok) return false;
    setState((prev) => {
      const sample = createSampleData();
      return {
        ...sample,
        profile: prev.profile,
        settings: { ...sample.settings, theme: prev.settings.theme, currency: prev.settings.currency },
        isAuthenticated: true
      };
    });
    setSelectedMonth(getMonthKey());
    showToast('Realistic sample financial data restored.', 'success');
    return true;
  }, [requestConfirm, showToast]);

  const handleExportCSV = useCallback(() => {
    if (!state.transactions.length) {
      showToast('No transactions available to export.', 'warning');
      return false;
    }
    exportTransactionsCSV(state.transactions, state.settings.currency);
    showToast(
      `Exported ${state.transactions.length} transactions to CSV.`,
      'success',
      'CSV Exported'
    );
    return true;
  }, [state.transactions, state.settings.currency, showToast]);

  // Derived Financial Calculations
  const metrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;
    let monthIncome = 0;
    let monthExpenses = 0;

    const categorySpendMonth = {};
    const categorySpendAll = {};
    const incomeCategoryAll = {};
    const incomeCategoryMonth = {};

    for (const tx of state.transactions) {
      const amount = Number(tx.amount) || 0;
      const txMonth = getMonthKey(tx.date);

      if (tx.type === 'income') {
        totalIncome += amount;
        incomeCategoryAll[tx.category] = (incomeCategoryAll[tx.category] || 0) + amount;
        if (txMonth === selectedMonth) {
          monthIncome += amount;
          incomeCategoryMonth[tx.category] = (incomeCategoryMonth[tx.category] || 0) + amount;
        }
      } else {
        totalExpenses += amount;
        categorySpendAll[tx.category] = (categorySpendAll[tx.category] || 0) + amount;
        if (txMonth === selectedMonth) {
          monthExpenses += amount;
          categorySpendMonth[tx.category] = (categorySpendMonth[tx.category] || 0) + amount;
        }
      }
    }

    const totalBalance = totalIncome - totalExpenses;
    const totalGoalSaved = state.goals.reduce((acc, g) => acc + (Number(g.savedAmount) || 0), 0);
    const totalGoalTarget = state.goals.reduce((acc, g) => acc + (Number(g.targetAmount) || 0), 0);
    const availableSavings = Math.max(0, totalBalance - totalGoalSaved);
    const savingsPercentage =
      totalIncome > 0 ? Math.max(-100, ((totalIncome - totalExpenses) / totalIncome) * 100) : 0;

    const monthSavings = monthIncome - monthExpenses;
    const monthSavingsRate =
      monthIncome > 0 ? ((monthIncome - monthExpenses) / monthIncome) * 100 : 0;

    const monthlyBudgetLimit = Number(state.monthlyBudget) || 0;
    const monthlyBudgetRemaining = monthlyBudgetLimit - monthExpenses;
    const monthlyBudgetPercent =
      monthlyBudgetLimit > 0 ? (monthExpenses / monthlyBudgetLimit) * 100 : 0;

    const categoryBudgetRows = EXPENSE_CATEGORIES.map((cat) => {
      const limit = Number(state.categoryBudgets[cat.id]) || 0;
      const spent = categorySpendMonth[cat.id] || 0;
      const remaining = limit - spent;
      const percent = limit > 0 ? (spent / limit) * 100 : 0;
      let status = 'unset';
      if (limit > 0) {
        if (percent >= 100) status = 'danger';
        else if (percent >= 80) status = 'warning';
        else status = 'safe';
      }
      return {
        ...cat,
        limit,
        spent,
        remaining,
        percent,
        status
      };
    });

    const budgetWarnings = categoryBudgetRows.filter(
      (row) => row.status === 'warning' || row.status === 'danger'
    );

    const overallBudgetStatus =
      monthlyBudgetLimit <= 0
        ? 'unset'
        : monthlyBudgetPercent >= 100
          ? 'danger'
          : monthlyBudgetPercent >= 80
            ? 'warning'
            : 'safe';

    const availableMonths = Array.from(
      new Set([
        ...getLastNMonths(6, getMonthKey()),
        ...state.transactions.map((tx) => getMonthKey(tx.date))
      ])
    )
      .filter(Boolean)
      .sort()
      .reverse();

    return {
      totalIncome,
      totalExpenses,
      totalBalance,
      totalGoalSaved,
      totalGoalTarget,
      availableSavings,
      savingsPercentage,
      monthIncome,
      monthExpenses,
      monthSavings,
      monthSavingsRate,
      monthlyBudgetLimit,
      monthlyBudgetRemaining,
      monthlyBudgetPercent,
      overallBudgetStatus,
      categorySpendMonth,
      categorySpendAll,
      incomeCategoryAll,
      incomeCategoryMonth,
      categoryBudgetRows,
      budgetWarnings,
      availableMonths
    };
  }, [state.transactions, state.goals, state.monthlyBudget, state.categoryBudgets, selectedMonth]);

  const value = {
    state,
    selectedMonth,
    setSelectedMonth,
    metrics,
    toasts,
    showToast,
    dismissToast,
    confirmState,
    requestConfirm,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateMonthlyBudget,
    updateCategoryBudget,
    addGoal,
    updateGoal,
    contributeToGoal,
    deleteGoal,
    updateProfile,
    updateSettings,
    toggleTheme,
    loginUser,
    clearAllData,
    restoreSampleData,
    handleExportCSV
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance must be used inside a FinanceProvider');
  }
  return ctx;
}
