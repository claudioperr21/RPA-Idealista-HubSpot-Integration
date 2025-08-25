const ftp = require('basic-ftp');
const fs = require('fs');
const path = require('path');
const log = require('../utils/logger');

async function pullNewFiles(localInbox) {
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
    const targets = list.filter(f => f.isFile && /\.(json|txt|csv)$/i.test(f.name));
    const downloaded = [];
    for (const f of targets) {
      const dest = path.join(localInbox, f.name);
      await client.downloadTo(dest, f.name);
      downloaded.push(dest);
      log.info(`Downloaded ${f.name}`);
    }
    return downloaded;
  } finally {
    client.close();
  }
}

module.exports = { pullNewFiles };
