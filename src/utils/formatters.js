import { CURRENCIES } from '../data/constants';

export function getCurrencyConfig(currencyCode = 'INR') {
  return CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
}

export function formatCurrency(amount, currencyCode = 'INR', options = {}) {
  const num = Number(amount) || 0;
  const cfg = getCurrencyConfig(currencyCode);
  const { decimals = 0, showSign = false } = options;

  const absFormatted = new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cfg.code,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(Math.abs(num));

  if (num < 0) return `-${absFormatted}`;
  if (showSign && num > 0) return `+${absFormatted}`;
  return absFormatted;
}

export function formatCompactCurrency(amount, currencyCode = 'INR') {
  const num = Number(amount) || 0;
  const cfg = getCurrencyConfig(currencyCode);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  if (currencyCode === 'INR') {
    if (abs >= 10000000) return `${sign}${cfg.symbol}${(abs / 10000000).toFixed(2)}Cr`;
    if (abs >= 100000) return `${sign}${cfg.symbol}${(abs / 100000).toFixed(2)}L`;
    if (abs >= 1000) return `${sign}${cfg.symbol}${(abs / 1000).toFixed(1)}K`;
  } else {
    if (abs >= 1000000) return `${sign}${cfg.symbol}${(abs / 1000000).toFixed(2)}M`;
    if (abs >= 1000) return `${sign}${cfg.symbol}${(abs / 1000).toFixed(1)}K`;
  }

  return `${sign}${cfg.symbol}${Math.round(abs)}`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const parsed = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function getMonthKey(dateInput = new Date()) {
  if (typeof dateInput === 'string') {
    return dateInput.slice(0, 7);
  }
  const year = dateInput.getFullYear();
  const month = String(dateInput.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getMonthLabel(monthKey, short = false) {
  if (!monthKey || monthKey.length < 7) return monthKey || '';
  const [year, month] = monthKey.split('-').map(Number);
  const dt = new Date(year, month - 1, 1);
  return dt.toLocaleDateString('en-IN', {
    month: short ? 'short' : 'long',
    year: short ? '2-digit' : 'numeric'
  });
}

export function getLastNMonths(count = 6, referenceMonthKey = getMonthKey()) {
  const [refYear, refMonth] = referenceMonthKey.split('-').map(Number);
  const result = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const dt = new Date(refYear, refMonth - 1 - i, 1);
    result.push(getMonthKey(dt));
  }
  return result;
}

export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTransactionsCSV(transactions, currencyCode = 'INR') {
  const headers = [
    'ID',
    'Date',
    'Type',
    'Title',
    'Category',
    'Payment Method',
    `Amount (${currencyCode})`,
    'Notes'
  ];

  const rows = transactions
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map((tx) => [
      tx.id,
      tx.date,
      tx.type === 'income' ? 'Income' : 'Expense',
      tx.title,
      tx.category,
      tx.paymentMethod,
      tx.amount,
      tx.notes || ''
    ]);

  const csvLines = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  const blob = new Blob(['\uFEFF' + csvLines], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `finest-tracker-transactions-${getTodayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
