const { getSupabase } = require('../clients/supabaseClient');

async function recordFileReceived({ filename, ilc }) {
  const supabase = getSupabase();
  await supabase.from('files').insert({ filename, ilc, status: 'pending' });
}

async function markFileProcessed(filename) {
  const supabase = getSupabase();
  await supabase
    .from('files')
    .update({ status: 'processed', processed_at: new Date().toISOString() })
    .eq('filename', filename);
}

async function markFileDeadletter(filename, errorObj) {
  const supabase = getSupabase();
  await supabase
    .from('files')
    .update({ status: 'deadletter', error: errorObj })
    .eq('filename', filename);
}

module.exports = { recordFileReceived, markFileProcessed, markFileDeadletter };
