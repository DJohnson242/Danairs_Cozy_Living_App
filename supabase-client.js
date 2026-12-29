// Supabase browser client for Danair's Cozy Living.
// This publishable key is designed for browser use. Never place a secret/service-role key here.
// Database access must remain protected by the project's Row Level Security policies.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.121.0";

const SUPABASE_URL = "https://ogikrsywwxmelqypgjug.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_8UVnVl_pIs2VZaddsnVIvA_SlsZJLic";

const supabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);

// Expose one shared client for future app features without changing app.js.
window.danairsSupabase = supabaseClient;
window.dispatchEvent(
  new CustomEvent("danairs:supabase-ready", {
    detail: { client: supabaseClient }
  })
);

console.info("Danair's Cozy Living: Supabase client initialized.");
