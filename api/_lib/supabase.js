import { createClient } from '@supabase/supabase-js';

// SUPABASE_SERVICE_ROLE_KEY is the name the Vercel Supabase integration injects.
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_KEY');
}

// createClient throws on an empty URL, which would crash every function at import
// time. An unresolvable placeholder lets each handler return its own error instead.
export const supabase = createClient(
  supabaseUrl || 'https://supabase-url-not-set.invalid',
  supabaseKey || 'supabase-key-not-set',
  {
    global: {
      fetch: (url, options = {}) => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        return fetch(url, { ...options, signal: controller.signal }).finally(() =>
          clearTimeout(timeout)
        );
      },
    },
    db: { schema: 'public' },
  }
);
