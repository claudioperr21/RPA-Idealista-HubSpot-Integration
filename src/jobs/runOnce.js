const path = require('path');
const fs = require('fs');
const { pullNewFiles } = require('../clients/ftpClient');
const { parseFile } = require('../ingest/parseLeadFile');
const { processLead } = require('../services/processLead');
const { ensureContactProps, ensureDealProps } = require('../utils/hubspotSchema');
const log = require('../utils/logger');
const { createLimit } = require('../utils/concurrency');
const { CONCURRENCY } = require('../config/constants');
const { startRun, finishRun, logEvent } = require('../repo/runsRepo');
const { recordFileReceived, markFileProcessed, markFileDeadletter } = require('../repo/filesRepo');
const { claimLead, markProcessed } = require('../repo/leadsRepo');

(async function main() {
  const runId = await startRun();
  const counters = { new_files: 0, processed_files: 0, leads_claimed: 0, leads_skipped: 0, leads_failed: 0 };

  try {
    await ensureContactProps();
    await ensureDealProps();
    const inbox = path.resolve('data/inbox');
    const processed = path.resolve('data/processed');
    const dead = path.resolve('data/deadletter');
    [inbox, processed, dead].forEach(d => fs.mkdirSync(d, { recursive: true }));

    const files = await pullNewFiles(inbox);
    if (!files.length) {
      log.info('No new files found on FTP.');
      await logEvent(runId, 'info', 'No new files found on FTP');
      return;
    }

    for (const file of files) {
      const filename = path.basename(file);
      try {
        // Record file received
        await recordFileReceived({ filename, ilc: 'unknown' }); // ILC will be determined from file content
        counters.new_files++;

        const leads = parseFile(file);
        const limit = createLimit(CONCURRENCY);
        
        // Process leads with idempotency
        const results = await Promise.all(
          leads.map(async (lead) => {
            try {
              // Claim lead for processing (idempotency)
              const { claimed, hash } = await claimLead({
                email: lead.email,
                leadDateISO: lead.leadDateISO,
                ilc: lead.ilc,
                route: lead.route || 'unknown'
              });

              if (!claimed) {
                counters.leads_skipped++;
                await logEvent(runId, 'info', 'Lead skipped (duplicate)', { email: lead.email, hash });
                return { skipped: true, lead };
              }

              counters.leads_claimed++;
              await logEvent(runId, 'info', 'Lead claimed for processing', { email: lead.email, hash });

              // Process lead
              const result = await limit.run(() => processLead(lead));
              
              // Mark as processed
              await markProcessed(hash, { 
                contactId: result.contactId, 
                dealId: result.dealId 
              });

              await logEvent(runId, 'info', 'Lead processed successfully', { 
                email: lead.email, 
                contactId: result.contactId, 
                dealId: result.dealId 
              });

              return result;
            } catch (error) {
              counters.leads_failed++;
              await logEvent(runId, 'error', 'Lead processing failed', { 
                email: lead.email, 
                error: error.message 
              });
              throw error;
            }
          })
        );

        // Mark file as processed
        await markFileProcessed(filename);
        counters.processed_files++;
        fs.renameSync(file, path.join(processed, filename));
        log.info(`Moved to processed: ${filename}`);
        
      } catch (e) {
        // Mark file as deadletter
        await markFileDeadletter(filename, { message: e.message, stack: e.stack });
        const errPath = path.join(dead, filename + '.error.json');
        fs.writeFileSync(errPath, JSON.stringify({ message: e.message, stack: e.stack }, null, 2));
        log.error(`File failed → ${errPath}`);
        await logEvent(runId, 'error', 'File processing failed', { 
          filename, 
          error: e.message 
        });
      }
    }
  } catch (err) {
    await logEvent(runId, 'error', 'runOnce failure', { 
      message: err.message, 
      stack: err.stack 
    });
    throw err;
  } finally {
    await finishRun(runId, counters);
  }
})().catch(e => {
  log.error(e);
  process.exit(1);
});
