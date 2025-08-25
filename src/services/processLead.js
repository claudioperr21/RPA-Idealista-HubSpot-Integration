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

  const contactPayload = map.contact({ lead, route });
  const contact = await hub.upsertContact(contactPayload.properties);

  const dealPayload = map.deal({ lead, route });
  const deal = await hub.createDeal(dealPayload.properties);

  const dealId = deal.id || deal.objectId;
  const contactId = contact.id || contact.objectId;

  await hub.associateDealToContact(dealId, contactId);

  log.info(`Processed lead: contact ${contactId} ↔ deal ${dealId} (${route.city})`);
  return { contactId, dealId, route: route.city };
}

module.exports = { processLead };
