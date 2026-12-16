const { getSupabase } = require('../clients/supabaseClient');
const log = require('../utils/logger');

async function startBatch(runId) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('hubspot_batches')
    .insert({ run_id: runId, status: 'running' })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

async function logDealAttempt(row) {
  try {
    const supabase = getSupabase();
    const { error } = await supabase.from('hubspot_deals').insert({
      batch_id: row.batchId,
      run_id: row.runId,
      email: row.email || null,
      lead_hash: row.leadHash || null,
      filename: row.filename || null,
      city: row.city || null,
      contact_id: row.contactId || null,
      deal_id: row.dealId || null,
      deal_name: row.dealName || null,
      pipeline_id: row.pipelineId || null,
      stage_id: row.stageId || null,
      property_reference: row.propertyReference || null,
      status: row.status,
      reason: row.reason || null,
      details: row.details || null,
      error: row.error || null
    });
    if (error) throw error;
  } catch (err) {
    log.error(`Failed to record HubSpot deal result for ${row.email || 'unknown'}: ${err.message}`);
  }
}

async function finishBatch(batchId, { status, filesSeen, leadsAttempted, dealsCreated, dealsFailed, dealsSkipped, error, summary }) {
  const supabase = getSupabase();
  const { error: updateError } = await supabase
    .from('hubspot_batches')
    .update({
      status,
      finished_at: new Date().toISOString(),
      files_seen: filesSeen || 0,
      leads_attempted: leadsAttempted || 0,
      deals_created: dealsCreated || 0,
      deals_failed: dealsFailed || 0,
      deals_skipped: dealsSkipped || 0,
      error: error || null,
      summary: summary || null
    })
    .eq('id', batchId);
  if (updateError) throw updateError;
}

async function leadFailedBefore(leadHash) {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('hubspot_deals')
      .select('id')
      .eq('lead_hash', leadHash)
      .eq('status', 'failed')
      .limit(1);
    if (error) throw error;
    return data.length > 0;
  } catch (err) {
    log.error(`Could not check earlier failures for lead ${leadHash}: ${err.message}`);
    return false;
  }
}

async function previousBatchError(batchId) {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('hubspot_batches')
      .select('error')
      .lt('id', batchId)
      .order('id', { ascending: false })
      .limit(1);
    if (error) throw error;
    return data[0]?.error || null;
  } catch (err) {
    log.error(`Could not read the previous batch error: ${err.message}`);
    return null;
  }
}

module.exports = { startBatch, logDealAttempt, finishBatch, leadFailedBefore, previousBatchError };
