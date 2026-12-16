const { createClient } = require('@supabase/supabase-js');

let supabase;
function getSupabase() {
  if (!supabase) {
    const url = process.env.SUPABASE_URL;
    // Secret key (sb_secret_...) replaces the legacy service_role JWT. Both bypass RLS.
    const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY');
    supabase = createClient(url, key, { auth: { persistSession: false } });
  }
  return supabase;
}
module.exports = { getSupabase };
