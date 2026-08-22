import type { AppData } from './types';

const STORAGE_KEY = 'att-attendance-v1';

export const storage = {
  load(): AppData | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AppData) : null;
    } catch {
      return null;
    }
  },
  save(data: AppData) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // The UI remains usable if browser storage is unavailable.
    }
  },
  clear() {
    window.localStorage.removeItem(STORAGE_KEY);
  },
};