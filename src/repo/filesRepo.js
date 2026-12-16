const { getSupabase } = require('../clients/supabaseClient');

// Files up to this many hours older than the newest processed file are rechecked,
// so late uploads and failed files are retried.
const OVERLAP_HOURS = Number(process.env.FTP_OVERLAP_HOURS || 48);
const IN_FILTER_CHUNK = 50;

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

async function fileStatus(filename) {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('files')
      .select('status')
      .eq('filename', filename)
      .limit(1);
    if (error) throw error;
    return data[0]?.status || null;
  } catch {
    return null;
  }
}

// Idealista names files <ilc>_<YYYYMMDD>_<HHMMSS>.json
function parseLeadFilename(name) {
  const match = name.match(/^([^_]+)_(\d{8})_(\d{6})\./);
  return match ? { prefix: match[1], stamp: match[2] + match[3] } : null;
}

function shiftStamp(stamp, hours) {
  const ms = Date.UTC(
    Number(stamp.slice(0, 4)), Number(stamp.slice(4, 6)) - 1, Number(stamp.slice(6, 8)),
    Number(stamp.slice(8, 10)), Number(stamp.slice(10, 12)), Number(stamp.slice(12, 14))
  ) + hours * 3600 * 1000;
  return new Date(ms).toISOString().replace(/\D/g, '').slice(0, 14);
}

async function latestProcessedStamp(supabase, prefix) {
  const { data, error } = await supabase
    .from('files')
    .select('filename')
    .eq('status', 'processed')
    .like('filename', `${prefix}%`)
    .order('filename', { ascending: false })
    .limit(1);
  if (error) throw error;
  return data.length ? parseLeadFilename(data[0].filename)?.stamp || null : null;
}

async function processedAmong(supabase, names) {
  const done = new Set();
  for (let i = 0; i < names.length; i += IN_FILTER_CHUNK) {
    const { data, error } = await supabase
      .from('files')
      .select('filename')
      .eq('status', 'processed')
      .in('filename', names.slice(i, i + IN_FILTER_CHUNK));
    if (error) throw error;
    for (const row of data) done.add(row.filename);
  }
  return done;
}

async function selectFilesToDownload(names) {
  const supabase = getSupabase();
  const byPrefix = new Map();
  const candidates = [];
  for (const name of names) {
    const parsed = parseLeadFilename(name);
    if (!parsed) {
      candidates.push({ name, stamp: '' });
      continue;
    }
    if (!byPrefix.has(parsed.prefix)) byPrefix.set(parsed.prefix, []);
    byPrefix.get(parsed.prefix).push({ name, stamp: parsed.stamp });
  }

  for (const [prefix, files] of byPrefix) {
    const latest = await latestProcessedStamp(supabase, prefix);
    const floor = latest ? shiftStamp(latest, -OVERLAP_HOURS) : '';
    for (const file of files) {
      if (file.stamp > floor) candidates.push(file);
    }
  }

  const done = await processedAmong(supabase, candidates.map(file => file.name));
  return candidates
    .filter(file => !done.has(file.name))
    .sort((a, b) => a.stamp.localeCompare(b.stamp) || a.name.localeCompare(b.name))
    .map(file => file.name);
}

module.exports = {
  recordFileReceived,
  markFileProcessed,
  markFileDeadletter,
  fileStatus,
  parseLeadFilename,
  selectFilesToDownload
};
