import { STORAGE_KEY } from '../data/constants';

export function loadStoredState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch (err) {
    console.warn('Unable to load Finest Tracker data from LocalStorage:', err);
    return null;
  }
}

export function saveStoredState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    console.warn('Unable to save Finest Tracker data to LocalStorage:', err);
    return false;
  }
}

export function clearStoredState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (err) {
    console.warn('Unable to clear Finest Tracker data from LocalStorage:', err);
    return false;
  }
}

export function getStorageSizeKB() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || '';
    const bytes = new Blob([raw]).size;
    return (bytes / 1024).toFixed(2);
  } catch {
    return '0.00';
  }
}
