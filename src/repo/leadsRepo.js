const crypto = require('crypto');
const { getSupabase } = require('../clients/supabaseClient');

function hashLead(email, leadDateISO, ilc) {
  return crypto.createHash('sha256')
    .update(`${(email||'').toLowerCase()}|${leadDateISO}|${ilc}`)
    .digest('hex');
}

// Try to insert; if exists, treat as duplicate (skip)
async function claimLead({ email, leadDateISO, ilc, route }) {
  const supabase = getSupabase();
  const hash = hashLead(email, leadDateISO, ilc);
  const row = { hash, email, lead_date: leadDateISO, ilc, route, source: 'Idealista' };

  // upsert with ignoreDuplicates emulation
  const { data, error } = await supabase
    .from('leads')
    .insert(row)
    .select('*')
    .single();

  if (!error) return { claimed: true, row: data, hash };
  // Unique violation → duplicate
  if (String(error.message || '').toLowerCase().includes('duplicate') || error.code === '23505') {
    const { data: existing } = await supabase.from('leads').select('*').eq('hash', hash).maybeSingle();
    return { claimed: false, row: existing, hash };
  }
  throw error;
}

async function markProcessed(hash, { contactId, dealId }) {
  const supabase = getSupabase();
  const { error } = await supabase
    .from('leads')
    .update({ contact_id: contactId, deal_id: dealId, processed_at: new Date().toISOString() })
    .eq('hash', hash);
  if (error) throw error;
}

// Unclaim a lead that failed before any deal existed, so the next run retries it.
async function releaseLead(hash) {
  const supabase = getSupabase();
  const { error } = await supabase
    .from('leads')
    .delete()
    .eq('hash', hash)
    .is('processed_at', null);
  if (error) throw error;
}

module.exports = { hashLead, claimLead, markProcessed, releaseLead };
