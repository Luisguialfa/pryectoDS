import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const clavePublica = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const supabase = url && clavePublica
  ? createClient(url, clavePublica, {
      auth: { flowType: 'pkce' },
    })
  : null;
