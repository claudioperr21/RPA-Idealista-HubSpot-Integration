const routeLead = require('./routeLead');
const map = require('../config/mapping');
const hub = require('../clients/hubspotClient');
const { seen } = require('../ingest/dedupeStore');
const log = require('../utils/logger');

async function processLead(lead) {
  const route = routeLead(lead.ilc);

  if (seen(lead)) {
    log.info(`Duplicate lead skipped: ${lead.email} ${lead.leadDateISO}`);
    return { skipped: true };
  }

  try {
    const contactPayload = map.contact({ lead, route });
    const contact = await hub.upsertContact(contactPayload.properties);

    const contactId = contact.id || contact.objectId;

    // Check if contact has active deals before creating a new one
    const dealCheck = await hub.checkContactHasActiveDeals(contactId, route.pipelineId);
    
    if (dealCheck.hasActiveDeals) {
      // Contact has active deals, skip creating new deal
      log.info(
        `Skipping deal creation for ${lead.email}: contact has ${dealCheck.activeDeals.length} active deal(s). ` +
        `Active deal IDs: ${dealCheck.activeDeals.map(d => d.id).join(', ')}`
      );
      return { 
        skipped: true, 
        reason: 'has_active_deals',
        contactId,
        activeDeals: dealCheck.activeDeals,
        inactiveDeals: dealCheck.inactiveDeals
      };
    }

    // Log if there are inactive deals (for visibility)
    if (dealCheck.hasInactiveDeals) {
      log.info(
        `Contact ${contactId} has ${dealCheck.inactiveDeals.length} inactive deal(s). ` +
        `Creating new deal. Inactive deal IDs: ${dealCheck.inactiveDeals.map(d => d.id).join(', ')}`
      );
    }

    // Proceed with deal creation
    const dealPayload = map.deal({ lead, route });
    const deal = await hub.createDeal(dealPayload.properties);

    const dealId = deal.id || deal.objectId;

    await hub.associateDealToContact(dealId, contactId);

    log.info(`Processed lead: contact ${contactId} ↔ deal ${dealId} (${route.city})`);
    return { contactId, dealId, route: route.city };
  } catch (error) {
    // Check if this is a duplicate contact error (409)
    if (error.response?.status === 409 || error.message?.includes('409')) {
      log.info(`Duplicate contact detected for ${lead.email}, skipping: ${error.message}`);
      return { skipped: true, reason: 'duplicate_contact', error: error.message };
    }
    
    // Re-throw other errors
    throw error;
  }
}

module.exports = { processLead };
