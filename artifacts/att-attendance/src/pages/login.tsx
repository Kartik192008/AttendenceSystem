import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { GraduationCap } from 'lucide-react';

function LoginPage() {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const accessToken = hash.get('access_token');
    if (accessToken) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const signIn = () => {
    setLoading(true);
    supabase.signInWithGoogle();
  };

  return (
    <div className="app-shell">
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'hsl(var(--background))' }}>
        <div style={{ textAlign: 'center', maxWidth: 360, padding: 24 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: 16, background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', marginBottom: 18 }}>
            <GraduationCap style={{ width: 28, height: 28 }} />
          </div>
          <h1 style={{ fontSize: 28, letterSpacing: '-.04em', marginBottom: 10 }}>Welcome to Att</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))', marginBottom: 28, lineHeight: 1.5 }}>
            Sign in with your Google account to access your attendance tracker, subjects, and academic calendar.
          </p>
          <button className="btn btn-primary" onClick={signIn} disabled={loading} style={{ width: '100%', padding: '12px 16px' }}>
            {loading ? 'Signing in...' : 'Sign in with Google'}
          </button>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: 12, marginTop: 16 }}>
            Your data is stored securely in Supabase and tied to your account.
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
