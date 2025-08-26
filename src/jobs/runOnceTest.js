const path = require('path');
const fs = require('fs');
const { pullNewFiles } = require('../clients/ftpClient');
const { parseFile } = require('../ingest/parseLeadFile');
const { processLead } = require('../services/processLead');
// const { ensureContactProps, ensureDealProps } = require('../utils/hubspotSchema'); // Commented out for testing
const log = require('../utils/logger');
const { createLimit } = require('../utils/concurrency');
const { CONCURRENCY } = require('../config/constants');

(async function main() {
  // Skip schema validation for testing
  // await ensureContactProps();
  // await ensureDealProps();
  console.log('🧪 Running in TEST MODE - skipping HubSpot schema validation');
  
  const inbox = path.resolve('data/inbox');
  const processed = path.resolve('data/processed');
  const dead = path.resolve('data/deadletter');
  [inbox, processed, dead].forEach(d => fs.mkdirSync(d, { recursive: true }));

  const files = await pullNewFiles(inbox);
  if (!files.length) {
    log.info('No new files found on FTP.');
    return;
  }

  for (const file of files) {
    try {
      const leads = parseFile(file);
      const limit = createLimit(CONCURRENCY);
      await Promise.all(
        leads.map(l => limit.run(() => processLead(l)))
      );
      fs.renameSync(file, path.join(processed, path.basename(file)));
      log.info(`Moved to processed: ${path.basename(file)}`);
    } catch (e) {
      const errPath = path.join(dead, path.basename(file) + '.error.json');
      fs.writeFileSync(errPath, JSON.stringify({ message: e.message, stack: e.stack }, null, 2));
      log.error(`File failed → ${errPath}`);
    }
  }
})().catch(e => {
  log.error(e);
  process.exit(1);
});
