# Supabase setup for Att

1. Create a Supabase project.
2. Run `schema.sql` in the Supabase SQL editor.
3. In Authentication → Providers, enable Google and add your Google OAuth
   client details and redirect URL from Supabase.
4. Copy `.env.example` to `.env.local` and fill in the project URL and anon key.
5. Restart the Vite app.

Att intentionally keeps a browser-storage mode when these variables are absent.
That makes the downloaded project immediately editable in VS Code while giving
you a clear path to shared user accounts and sync.