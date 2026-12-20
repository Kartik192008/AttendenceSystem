import type { AppData } from './types';

const STORAGE_KEY = 'att-attendance-v8';
const LEGACY_KEY = 'att-attendance-v7';
const DATA_VERSION = 8;

export const storage = {
  load(): AppData | null {
    const keys = [STORAGE_KEY, LEGACY_KEY];
    for (const key of keys) {
      try {
        const raw = window.localStorage.getItem(key);
        const parsed = raw ? (JSON.parse(raw) as AppData) : null;
        if (parsed && (parsed.dataVersion === DATA_VERSION || parsed.dataVersion === 7)) return parsed;
      } catch {
        return null;
      }
    }
    return null;
  },
  save(data: AppData) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, dataVersion: DATA_VERSION }));
    } catch {
      // The UI remains usable if browser storage is unavailable.
    }
  },
  clear() {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_KEY);
  },
};