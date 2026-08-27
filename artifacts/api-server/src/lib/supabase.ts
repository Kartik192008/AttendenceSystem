import { createClient } from "@supabase/supabase-js";

function env(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`${key} must be set.`);
  }
  return value;
}

export const supabaseUrl = env("SUPABASE_URL");
export const supabaseServiceRoleKey = env("SUPABASE_SERVICE_ROLE_KEY");

export const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
