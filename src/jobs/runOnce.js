const path = require('path');
const fs = require('fs');
const { pullNewFiles } = require('../clients/ftpClient');
const { parseFile } = require('../ingest/parseLeadFile');
const { processLead } = require('../services/processLead');
const routeLead = require('../services/routeLead');
const { ensureContactProps, ensureDealProps } = require('../utils/hubspotSchema');
const log = require('../utils/logger');
const { createLimit } = require('../utils/concurrency');
const { CONCURRENCY } = require('../config/constants');
const { startRun, finishRun, logEvent } = require('../repo/runsRepo');
const { startBatch, finishBatch, logDealAttempt, leadFailedBefore, previousBatchError } = require('../repo/hubspotAuditRepo');
const { recordFileReceived, markFileProcessed, markFileDeadletter, fileStatus, selectFilesToDownload } = require('../repo/filesRepo');
const { claimLead, markProcessed, releaseLead } = require('../repo/leadsRepo');
const NotificationService = require('../services/notificationService');
const { maybeSendDailyHealthEmail } = require('./dailyHealthEmail');

function dealContext(lead) {
  const dealName = lead?.fullName ? `Idealista – ${lead.fullName}` : null;
  try {
    const route = routeLead(lead.ilc);
    return {
      city: route.city,
      pipelineId: route.pipelineId != null ? String(route.pipelineId) : null,
      stageId: route.stageId != null ? String(route.stageId) : null,
      dealName
    };
  } catch {
    return { city: null, pipelineId: null, stageId: null, dealName };
  }
}

function batchStatus(systemError, audit, errors) {
  const hadFileOrSystemError = Boolean(systemError) || errors.some(e => e.type === 'file' || e.type === 'system');
  if (hadFileOrSystemError && audit.dealsCreated > 0) return 'partial';
  if (hadFileOrSystemError) return 'failed';
  if (audit.dealsFailed > 0 && audit.dealsCreated > 0) return 'partial';
  if (audit.dealsFailed > 0) return 'failed';
  return 'success';
}

(async function main() {
  let runId = null;
  let batchId = null;
  let systemError = null;
  const counters = { new_files: 0, processed_files: 0, leads_claimed: 0, leads_skipped: 0, leads_failed: 0 };
  const audit = { filesSeen: 0, leadsAttempted: 0, dealsCreated: 0, dealsFailed: 0, dealsSkipped: 0 };
  const errors = []; // Track errors for notification analysis

  try {
    log.info(`RPA build ${process.env.RENDER_GIT_COMMIT || 'local'}`);
    runId = await startRun();
    batchId = await startBatch(runId);

    await ensureContactProps();
    await ensureDealProps();
    const inbox = path.resolve('data/inbox');
    const processed = path.resolve('data/processed');
    const dead = path.resolve('data/deadletter');
    [inbox, processed, dead].forEach(d => fs.mkdirSync(d, { recursive: true }));

    const files = await pullNewFiles(inbox, selectFilesToDownload);
    audit.filesSeen = files.length;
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
        await Promise.all(
          leads.map(async (lead) => {
            let hash;
            let recorded = false;
            let createdDealId = null;
            audit.leadsAttempted++;
            try {
              // Claim lead for processing (idempotency)
              const claim = await claimLead({
                email: lead.email,
                leadDateISO: lead.leadDateISO,
                ilc: lead.ilc,
                route: lead.route || 'unknown'
              });
              hash = claim.hash;

              if (!claim.claimed) {
                counters.leads_skipped++;
                audit.dealsSkipped++;
                recorded = true;
                await logEvent(runId, 'info', 'Lead skipped (duplicate)', { email: lead.email, hash });
                await logDealAttempt({
                  batchId, runId, hash, filename, lead,
                  ...dealContext(lead),
                  email: lead.email,
                  leadHash: hash,
                  propertyReference: lead.propertyId || lead.propertyReference,
                  status: 'skipped',
                  reason: 'duplicate'
                });
                return { skipped: true, lead };
              }

              counters.leads_claimed++;
              await logEvent(runId, 'info', 'Lead claimed for processing', { email: lead.email, hash });

              // Process lead
              const result = await limit.run(() => processLead(lead));
              createdDealId = result.dealId || null;
              const ctx = dealContext(lead);
              const base = {
                batchId, runId, hash, filename, lead,
                email: lead.email,
                leadHash: hash,
                city: result.route || ctx.city,
                pipelineId: ctx.pipelineId,
                stageId: ctx.stageId,
                dealName: ctx.dealName,
                propertyReference: lead.propertyId || lead.propertyReference,
                contactId: result.contactId != null ? String(result.contactId) : null,
                dealId: result.dealId != null ? String(result.dealId) : null,
                details: result.activeDeals
                  ? { activeDealIds: result.activeDeals.map(d => d.id) }
                  : null
              };

              // Check if lead was skipped due to duplicate
              if (result.skipped && result.reason === 'duplicate_contact') {
                counters.leads_skipped++;
                audit.dealsSkipped++;
                recorded = true;
                await logEvent(runId, 'info', 'Lead skipped (duplicate contact)', {
                  email: lead.email,
                  hash,
                  reason: result.reason
                });
                await logDealAttempt({ ...base, status: 'skipped', reason: result.reason });
                return { skipped: true, lead, reason: result.reason };
              }

              if (result.skipped) {
                audit.dealsSkipped++;
                recorded = true;
                await logDealAttempt({
                  ...base,
                  status: 'skipped',
                  reason: result.reason || 'already_seen'
                });
              } else if (result.dealId) {
                audit.dealsCreated++;
                recorded = true;
                await logDealAttempt({ ...base, status: 'success', reason: null });
              } else {
                audit.dealsFailed++;
                recorded = true;
                await logDealAttempt({ ...base, status: 'failed', reason: 'no_deal_created' });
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

              const ctx = dealContext(lead);
              if (isDuplicateError) {
                // Count as skipped for duplicates, not as failed
                counters.leads_skipped++;
                if (!recorded) {
                  audit.dealsSkipped++;
                  await logDealAttempt({
                    batchId, runId, filename, lead,
                    email: lead.email,
                    leadHash: hash,
                    ...ctx,
                    propertyReference: lead.propertyId || lead.propertyReference,
                    status: 'skipped',
                    reason: 'duplicate_error',
                    error: { message: error.message }
                  });
                }
                await logEvent(runId, 'info', 'Lead skipped (duplicate error)', {
                  email: lead.email,
                  hash,
                  error: error.message
                });
                return { skipped: true, lead, reason: 'duplicate_error' };
              }

              // Handle actual failures
              if (createdDealId && !error.dealId) error.dealId = createdDealId;
              counters.leads_failed++;
              errors.push({ type: 'lead', email: lead.email, error: error.message });
              await logEvent(runId, 'error', 'Lead processing failed', {
                email: lead.email,
                error: error.message
              });
              const reportedBefore = hash ? await leadFailedBefore(hash) : false;
              if (!recorded) {
                audit.dealsFailed++;
                await logDealAttempt({
                  batchId, runId, filename, lead,
                  email: lead.email,
                  leadHash: hash,
                  ...ctx,
                  dealId: error.dealId ? String(error.dealId) : null,
                  propertyReference: lead.propertyId || lead.propertyReference,
                  status: 'failed',
                  reason: 'hubspot_error',
                  error: {
                    message: error.message,
                    status: error.response?.status || null,
                    body: error.response?.data || null
                  }
                });
              }

              // A deal that already exists must not be created again on retry.
              if (hash && !error.dealId) {
                try {
                  await releaseLead(hash);
                } catch (releaseErr) {
                  log.error(`Could not release lead ${lead.email} for retry: ${releaseErr.message}`);
                }
              }

              if (!reportedBefore) {
                await NotificationService.handleLeadError(lead.email, error, runId, {
                  filename,
                  city: ctx.city,
                  pipelineId: ctx.pipelineId,
                  stageId: ctx.stageId,
                  dealId: error.dealId ? String(error.dealId) : null
                });
              }

              error.leadFailure = true;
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
        // Lead failures are emailed per lead; other file errors only the first time.
        const reported = e.leadFailure || (await fileStatus(filename)) === 'deadletter';
        errors.push({ type: 'file', filename, error: e.message });
        await markFileDeadletter(filename, { message: e.message, stack: e.stack });
        const errPath = path.join(dead, filename + '.error.json');
        fs.writeFileSync(errPath, JSON.stringify({ message: e.message, stack: e.stack }, null, 2));
        log.error(`File failed → ${errPath}`);
        await logEvent(runId, 'error', 'File processing failed', {
          filename,
          error: e.message
        });

        if (!reported) {
          await NotificationService.handleFileError(filename, e, runId);
        }
      }
    }
  } catch (err) {
    systemError = err;
    errors.push({ type: 'system', error: err.message });
    if (runId) {
      await logEvent(runId, 'error', 'runOnce failure', {
        message: err.message,
        stack: err.stack
      });
      const repeated = batchId && (await previousBatchError(batchId)) === err.message;
      if (!repeated) {
        await NotificationService.handleSystemError(err, { runId, counters }, runId);
      }
      err.reported = true;
    }

    throw err;
  } finally {
    if (batchId) {
      try {
        await finishBatch(batchId, {
          status: batchStatus(systemError, audit, errors),
          filesSeen: audit.filesSeen,
          leadsAttempted: audit.leadsAttempted,
          dealsCreated: audit.dealsCreated,
          dealsFailed: audit.dealsFailed,
          dealsSkipped: audit.dealsSkipped,
          error: systemError ? systemError.message : null,
          summary: {
            new_files: counters.new_files,
            processed_files: counters.processed_files,
            leads_claimed: counters.leads_claimed,
            leads_skipped: counters.leads_skipped,
            leads_failed: counters.leads_failed
          }
        });
      } catch (auditErr) {
        log.error(`Failed to close HubSpot batch ${batchId}: ${auditErr.message}`);
      }
    }

    if (runId) {
      await finishRun(runId, counters);
    }

    try {
      await maybeSendDailyHealthEmail(runId, {
        dealsCreated: audit.dealsCreated,
        dealsFailed: audit.dealsFailed,
        dealsSkipped: audit.dealsSkipped,
        filesSeen: audit.filesSeen,
        systemError: systemError ? systemError.message : null
      });
    } catch (healthErr) {
      log.error(`Daily health email failed: ${healthErr.message}`);
    }
  }
})().catch(async (e) => {
  log.error(e);

  if (!e.reported) {
    await NotificationService.sendCritical(
      'Unhandled System Error',
      'The RPA system encountered an unhandled error and is shutting down',
      e.stack,
      { error: e.message },
      null
    );
  }

  process.exit(1);
});
