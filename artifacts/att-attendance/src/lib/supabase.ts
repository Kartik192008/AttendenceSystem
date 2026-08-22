import type { AppData } from './types';

const SESSION_KEY = 'att-supabase-session';

type SupabaseSession = {
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
  user?: { id: string; email?: string };
};

function config() {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  return url && anonKey ? { url: url.replace(/\/$/, ''), anonKey } : null;
}

function session(): SupabaseSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as SupabaseSession) : null;
  } catch {
    return null;
  }
}

function userIdFromToken(token: string) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

export const supabase = {
  isConfigured: Boolean(config()),
  isSignedIn: () => Boolean(session()?.access_token),
  consumeCallback() {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const accessToken = hash.get('access_token');
    if (!accessToken) return false;
    const next: SupabaseSession = {
      access_token: accessToken,
      refresh_token: hash.get('refresh_token') ?? undefined,
      expires_at: Number(hash.get('expires_at') ?? 0) || undefined,
    };
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    window.history.replaceState({}, document.title, window.location.pathname);
    return true;
  },
  signInWithGoogle() {
    const current = window.location.href.split('#')[0];
    const target = `${config()?.url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(current)}`;
    if (config()) window.location.assign(target);
  },
  signOut() {
    window.localStorage.removeItem(SESSION_KEY);
  },
  async sync(data: AppData) {
    const currentConfig = config();
    const currentSession = session();
    const userId = currentSession?.user?.id ?? (currentSession?.access_token ? userIdFromToken(currentSession.access_token) : null);
    if (!currentConfig || !currentSession?.access_token || !userId) throw new Error('Sign in to Supabase before syncing.');
    const headers = {
      apikey: currentConfig.anonKey,
      Authorization: `Bearer ${currentSession.access_token}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    };
    const request = async (table: string, body: unknown) => {
      const response = await fetch(`${currentConfig.url}/rest/v1/${table}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });
      if (!response.ok) throw new Error(`Supabase ${table} sync failed (${response.status}).`);
    };
    await request('profiles', {
      id: userId,
      name: data.profile.name,
      email: data.profile.email,
      threshold: data.profile.threshold,
      semester_start: data.profile.semesterStart,
      semester_end: data.profile.semesterEnd,
    });
    await request('subjects', data.subjects.map((subject) => ({ ...subject, user_id: userId })));
    await request('lectures', data.lectures.map((lecture) => ({
      id: lecture.id,
      user_id: userId,
      subject_id: lecture.subjectId,
      lecture_date: lecture.date,
      start_time: lecture.startTime,
      end_time: lecture.endTime,
      status: lecture.status,
      note: lecture.note,
    })));
    await request('calendar_events', data.events.map((event) => ({
      id: event.id,
      user_id: userId,
      event_date: event.date,
      label: event.label,
      event_type: event.type,
    })));
  },
};