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
const NotificationService = require('../services/notificationService');

(async function main() {
  const runId = await startRun();
  const counters = { new_files: 0, processed_files: 0, leads_claimed: 0, leads_skipped: 0, leads_failed: 0 };
  const errors = []; // Track errors for notification analysis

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
              
              // Check if lead was skipped due to duplicate
              if (result.skipped && result.reason === 'duplicate_contact') {
                counters.leads_skipped++;
                await logEvent(runId, 'info', 'Lead skipped (duplicate contact)', { 
                  email: lead.email, 
                  hash,
                  reason: result.reason 
                });
                return { skipped: true, lead, reason: result.reason };
              }
              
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
              // Check if this is a duplicate-related error
              const isDuplicateError = 
                error.message?.includes('duplicate') ||
                error.message?.includes('already exists') ||
                error.message?.includes('409') ||
                error.message?.includes('Conflict') ||
                error.response?.status === 409 ||
                error.isDuplicate === true ||
                error.name === 'DuplicateContactError';
              
              if (isDuplicateError) {
                // Count as skipped for duplicates, not as failed
                counters.leads_skipped++;
                await logEvent(runId, 'info', 'Lead skipped (duplicate error)', { 
                  email: lead.email, 
                  hash,
                  error: error.message 
                });
                return { skipped: true, lead, reason: 'duplicate_error' };
              }
              
              // Handle actual failures
              counters.leads_failed++;
              errors.push({ type: 'lead', email: lead.email, error: error.message });
              await logEvent(runId, 'error', 'Lead processing failed', { 
                email: lead.email, 
                error: error.message 
              });
              
              // Send notification for lead processing errors
              await NotificationService.handleLeadError(lead.email, error, runId);
              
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
        errors.push({ type: 'file', filename, error: e.message });
        await markFileDeadletter(filename, { message: e.message, stack: e.stack });
        const errPath = path.join(dead, filename + '.error.json');
        fs.writeFileSync(errPath, JSON.stringify({ message: e.message, stack: e.stack }, null, 2));
        log.error(`File failed → ${errPath}`);
        await logEvent(runId, 'error', 'File processing failed', { 
          filename, 
          error: e.message 
        });
        
        // Send notification for file processing errors
        await NotificationService.handleFileError(filename, e, runId);
      }
    }
  } catch (err) {
    errors.push({ type: 'system', error: err.message });
    await logEvent(runId, 'error', 'runOnce failure', { 
      message: err.message, 
      stack: err.stack 
    });
    
    // Send notification for system errors
    await NotificationService.handleSystemError(err, { runId, counters }, runId);
    
    throw err;
  } finally {
    await finishRun(runId, counters);
    
    // Analyze run results and send appropriate notifications
    await NotificationService.analyzeRunResults(runId, counters, errors);
  }
})().catch(async (e) => {
  log.error(e);
  
  // Send critical notification for unhandled errors
  await NotificationService.sendCritical(
    'Unhandled System Error',
    'The RPA system encountered an unhandled error and is shutting down',
    e.stack,
    { error: e.message },
    null
  );
  
  process.exit(1);
});
