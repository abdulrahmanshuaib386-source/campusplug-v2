import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export let supabase = null;
export let supabaseConfigError = null;

if (!supabaseUrl || !supabaseAnonKey) {
  supabaseConfigError =
    'Supabase configuration is missing. Check Vercel environment variables and redeploy.';

  console.error('[CampusPlug]', supabaseConfigError);
} else {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);

    console.info('[CampusPlug] Supabase client initialized successfully.');
  } catch (error) {
    supabaseConfigError =
      error.message || 'Could not initialize Supabase.';

    console.error('[CampusPlug] Supabase initialization failed:', error);
  }
}