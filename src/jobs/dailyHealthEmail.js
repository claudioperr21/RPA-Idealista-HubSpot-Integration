const ftp = require('basic-ftp');
const { getSupabase } = require('../clients/supabaseClient');
const { sendHealth } = require('../clients/emailClient');
const { ensureContactProps, ensureDealProps } = require('../utils/hubspotSchema');
const { logEvent } = require('../repo/runsRepo');
const log = require('../utils/logger');

function madridDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(date);
}

async function alreadySentToday(day) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('run_events')
    .select('id')
    .eq('message', `Daily health email ${day}`)
    .limit(1);
  if (error) throw error;
  return data.length > 0;
}

async function checkFtp() {
  const client = new ftp.Client(15000);
  client.ftp.verbose = false;
  try {
    await client.access({
      host: process.env.FTP_HOST,
      user: process.env.FTP_USER,
      password: process.env.FTP_PASSWORD,
      secure: false
    });
    await client.cd(process.env.FTP_REMOTE_DIR || '/leads');
    return { status: 'healthy' };
  } finally {
    client.close();
  }
}

async function collectHealth(runSummary) {
  const checks = {
    hubspot: { status: 'healthy', error: null },
    supabase: { status: 'healthy', error: null },
    ftp: { status: 'healthy', error: null }
  };

  try {
    await ensureContactProps();
    await ensureDealProps();
  } catch (error) {
    checks.hubspot = { status: 'error', error: error.message };
  }

  try {
    const supabase = getSupabase();
    const { error } = await supabase.from('runs').select('id').limit(1);
    if (error) throw error;
  } catch (error) {
    checks.supabase = { status: 'error', error: error.message };
  }

  try {
    await checkFtp();
  } catch (error) {
    checks.ftp = { status: 'error', error: error.message };
  }

  const failed = Object.entries(checks)
    .filter(([, result]) => result.status !== 'healthy')
    .map(([service, result]) => ({ service, error: result.error }));

  return {
    status: failed.length ? 'issues' : 'healthy',
    build: process.env.RENDER_GIT_COMMIT || null,
    checks,
    failed,
    run: runSummary || null
  };
}

// One email per Madrid calendar day, from whichever Render run happens first that day.
async function maybeSendDailyHealthEmail(runId, runSummary) {
  if (process.env.EMAIL_ENABLED !== 'true') return;

  const day = madridDate();
  try {
    if (await alreadySentToday(day)) return;
  } catch (error) {
    log.error(`Could not check daily health email history: ${error.message}`);
  }

  const report = await collectHealth(runSummary);
  const title = report.status === 'healthy' ? 'All checks passed' : 'Checks need attention';
  const message = report.status === 'healthy'
    ? `Idealista to HubSpot was healthy on ${day}.`
    : `Idealista to HubSpot reported problems on ${day}.`;

  await sendHealth(title, message, report, runId);
  if (runId) await logEvent(runId, 'info', `Daily health email ${day}`, report);
  log.info(`Daily health email sent for ${day}`);
}

module.exports = { maybeSendDailyHealthEmail, madridDate };
