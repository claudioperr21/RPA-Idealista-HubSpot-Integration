const ftp = require('basic-ftp');
const path = require('path');
const log = require('../utils/logger');

// basic-ftp's own timeout text, plus socket drops that show up the same way from Render.
const TRANSIENT_FTP = /timeout|ECONNRESET|ETIMEDOUT|ECONNREFUSED|EPIPE|EAI_AGAIN|ENOTFOUND|socket closed|Client is closed|421 |425 |426 /i;

function isTransientFtpError(err) {
  const msg = `${err && err.message ? err.message : ''} ${err && err.code ? err.code : ''}`;
  if (/530|login incorrect|not logged in|authentication/i.test(msg)) return false;
  return TRANSIENT_FTP.test(msg);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function pullNewFiles(localInbox, selectFiles = names => names) {
  const timeout = Number(process.env.FTP_TIMEOUT_MS || 120000);
  const maxAttempts = Math.max(1, Number(process.env.FTP_MAX_ATTEMPTS || 3));
  const retryDelay = Number(process.env.FTP_RETRY_DELAY_MS ?? 5000);

  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const client = new ftp.Client(timeout);
    client.ftp.verbose = false;
    // Idealista is reached over IPv4 from Render. basic-ftp tries EPSV (IPv6) first;
    // a data channel that never connects becomes "Timeout (data socket)" and closes the client.
    client.ftp.ipFamily = 4;
    if (typeof ftp.enterPassiveModeIPv4 === 'function') {
      client.prepareTransfer = ftp.enterPassiveModeIPv4;
    }

    let step = 'connect';
    try {
      await client.access({
        host: process.env.FTP_HOST,
        user: process.env.FTP_USER,
        password: process.env.FTP_PASSWORD,
        secure: false
      });
      step = 'cd';
      await client.cd(process.env.FTP_REMOTE_DIR || '/leads');
      step = 'list';
      const list = await client.list();
      const names = list
        .filter(f => f.isFile && /\.(json|txt|csv)$/i.test(f.name))
        .map(f => f.name);
      const targets = await selectFiles(names);
      log.info(`FTP has ${names.length} lead files; downloading ${targets.length} new`);
      const downloaded = [];
      for (const name of targets) {
        step = `download ${name}`;
        const dest = path.join(localInbox, name);
        await client.downloadTo(dest, name);
        downloaded.push(dest);
        log.info(`Downloaded ${name}`);
      }
      return downloaded;
    } catch (err) {
      lastError = err;
      const giveUp = attempt === maxAttempts || !isTransientFtpError(err);
      if (giveUp) {
        const wrapped = new Error(`FTP ${step} failed: ${err.message}`);
        wrapped.stack = err.stack;
        throw wrapped;
      }
      log.warn(`FTP ${step} attempt ${attempt}/${maxAttempts} failed (${err.message}); retrying in ${retryDelay}ms`);
      await sleep(retryDelay);
    } finally {
      client.close();
    }
  }
  throw lastError;
}

module.exports = { pullNewFiles };
