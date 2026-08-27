import type { AppData } from './types';

const API_BASE = '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const session = supabaseSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function supabaseSession() {
  try {
    const raw = window.localStorage.getItem('att-supabase-session');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function fetchData(): Promise<AppData> {
  return request<AppData>('/data');
}

export async function saveData(data: AppData): Promise<void> {
  await request('/data', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
