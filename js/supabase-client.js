/**
 * Joy Creations — Central Supabase Client Configuration
 * Uses public publishable key only (never service_role).
 */
(function () {
  'use strict';

  const SUPABASE_URL = 'https://vqtwghroldeggnmennbr.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_YetHEjvpL7Fl2koMMcNx8w_VrAX44EL';

  if (typeof window.supabase === 'undefined' || !window.supabase.createClient) {
    console.error('Supabase JS SDK failed to load.');
    return;
  }

  window.sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
})();
