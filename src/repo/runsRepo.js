const { getSupabase } = require('../clients/supabaseClient');

async function startRun() {
  const supabase = getSupabase();
  const { data, error } = await supabase.from('runs').insert({}).select('id').single();
  if (error) throw error;
  return data.id;
}

async function finishRun(runId, patch) {
  const supabase = getSupabase();
  patch.finished_at = new Date().toISOString();
  const { error } = await supabase.from('runs').update(patch).eq('id', runId);
  if (error) throw error;
}

async function logEvent(runId, level, message, payload) {
  const supabase = getSupabase();
  await supabase.from('run_events').insert({ run_id: runId, level, message, payload });
}

module.exports = { startRun, finishRun, logEvent };
