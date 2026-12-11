export const STORAGE_KEY = 'finest_tracker_state_v1';

export const INCOME_CATEGORIES = [
  {
    id: 'Salary',
    label: 'Salary',
    icon: 'bi-briefcase-fill',
    color: '#10B981',
    bgLight: 'rgba(16, 185, 129, 0.12)'
  },
  {
    id: 'Freelancing',
    label: 'Freelancing',
    icon: 'bi-laptop',
    color: '#0EA5E9',
    bgLight: 'rgba(14, 165, 233, 0.12)'
  },
  {
    id: 'Business',
    label: 'Business',
    icon: 'bi-building',
    color: '#6366F1',
    bgLight: 'rgba(99, 102, 241, 0.12)'
  },
  {
    id: 'Investments',
    label: 'Investments',
    icon: 'bi-graph-up-arrow',
    color: '#14B8A6',
    bgLight: 'rgba(20, 184, 166, 0.12)'
  },
  {
    id: 'Other Income',
    label: 'Other Income',
    icon: 'bi-cash-coin',
    color: '#8B5CF6',
    bgLight: 'rgba(139, 92, 246, 0.12)'
  }
];

export const EXPENSE_CATEGORIES = [
  {
    id: 'Food',
    label: 'Food',
    icon: 'bi-cup-hot-fill',
    color: '#F59E0B',
    bgLight: 'rgba(245, 158, 11, 0.12)'
  },
  {
    id: 'Shopping',
    label: 'Shopping',
    icon: 'bi-bag-fill',
    color: '#EC4899',
    bgLight: 'rgba(236, 72, 153, 0.12)'
  },
  {
    id: 'Transport',
    label: 'Transport',
    icon: 'bi-car-front-fill',
    color: '#0EA5E9',
    bgLight: 'rgba(14, 165, 233, 0.12)'
  },
  {
    id: 'Education',
    label: 'Education',
    icon: 'bi-mortarboard-fill',
    color: '#6366F1',
    bgLight: 'rgba(99, 102, 241, 0.12)'
  },
  {
    id: 'Entertainment',
    label: 'Entertainment',
    icon: 'bi-film',
    color: '#8B5CF6',
    bgLight: 'rgba(139, 92, 246, 0.12)'
  },
  {
    id: 'Healthcare',
    label: 'Healthcare',
    icon: 'bi-heart-pulse-fill',
    color: '#EF4444',
    bgLight: 'rgba(239, 68, 68, 0.12)'
  },
  {
    id: 'Bills',
    label: 'Bills',
    icon: 'bi-receipt-cutoff',
    color: '#0D9488',
    bgLight: 'rgba(13, 148, 136, 0.12)'
  },
  {
    id: 'Other Expenses',
    label: 'Other Expenses',
    icon: 'bi-grid-fill',
    color: '#64748B',
    bgLight: 'rgba(100, 116, 139, 0.12)'
  }
];

export const PAYMENT_METHODS = [
  'UPI',
  'Bank Transfer',
  'Credit Card',
  'Debit Card',
  'Net Banking',
  'Cash',
  'Wallet'
];

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee (₹ INR)', locale: 'en-IN' },
  { code: 'USD', symbol: '$', name: 'US Dollar ($ USD)', locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro (€ EUR)', locale: 'en-IE' },
  { code: 'GBP', symbol: '£', name: 'British Pound (£ GBP)', locale: 'en-GB' }
];

export const GOAL_ICONS = [
  { id: 'bi-bicycle', label: 'Bike / Vehicle' },
  { id: 'bi-laptop', label: 'Laptop / Tech' },
  { id: 'bi-airplane-engines', label: 'Travel' },
  { id: 'bi-shield-check', label: 'Emergency' },
  { id: 'bi-house-heart', label: 'Home' },
  { id: 'bi-mortarboard', label: 'Education' },
  { id: 'bi-gem', label: 'Lifestyle' },
  { id: 'bi-piggy-bank', label: 'General Savings' }
];

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
  { id: 'transactions', label: 'Transactions', icon: 'bi-arrow-left-right' },
  { id: 'income', label: 'Income', icon: 'bi-graph-up-arrow' },
  { id: 'expenses', label: 'Expenses', icon: 'bi-credit-card-2-back' },
  { id: 'budgets', label: 'Budgets', icon: 'bi-sliders' },
  { id: 'analytics', label: 'Analytics', icon: 'bi-bar-chart-line' },
  { id: 'goals', label: 'Savings Goals', icon: 'bi-bullseye' },
  { id: 'settings', label: 'Settings', icon: 'bi-gear' }
];

export function getCategoryMeta(type, categoryName) {
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return (
    list.find((item) => item.id === categoryName) || {
      id: categoryName,
      label: categoryName,
      icon: type === 'income' ? 'bi-plus-circle-fill' : 'bi-dash-circle-fill',
      color: type === 'income' ? '#10B981' : '#64748B',
      bgLight: 'rgba(100, 116, 139, 0.12)'
    }
  );
}
