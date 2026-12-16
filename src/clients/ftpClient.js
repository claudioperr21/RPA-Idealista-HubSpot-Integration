const ftp = require('basic-ftp');
const fs = require('fs');
const path = require('path');
const log = require('../utils/logger');

async function pullNewFiles(localInbox, selectFiles = names => names) {
  const client = new ftp.Client();
  client.ftp.verbose = false;
  try {
    await client.access({
      host: process.env.FTP_HOST,
      user: process.env.FTP_USER,
      password: process.env.FTP_PASSWORD,
      secure: false
    });
    await client.cd(process.env.FTP_REMOTE_DIR || '/leads');
    const list = await client.list();
    const names = list
      .filter(f => f.isFile && /\.(json|txt|csv)$/i.test(f.name))
      .map(f => f.name);
    const targets = await selectFiles(names);
    log.info(`FTP has ${names.length} lead files; downloading ${targets.length} new`);
    const downloaded = [];
    for (const name of targets) {
      const dest = path.join(localInbox, name);
      await client.downloadTo(dest, name);
      downloaded.push(dest);
      log.info(`Downloaded ${name}`);
    }
    return downloaded;
  } finally {
    client.close();
  }
}

module.exports = { pullNewFiles };
