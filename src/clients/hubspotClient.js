const axios = require('axios').default;
const pRetry = require('p-retry');
const { RETRY_ATTEMPTS } = require('../config/constants');

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${process.env.HUBSPOT_PRIVATE_APP_TOKEN}` },
  timeout: 15000
});

function retryable(fn) {
  return pRetry(fn, {
    retries: RETRY_ATTEMPTS,
    minTimeout: 800,
    factor: 2,
    randomize: true
  });
}

async function searchContactByEmail(email) {
  const { data } = await hub.get('/crm/v3/objects/contacts', {
    params: { q: email, limit: 1, properties: 'email' }
  });
  return data.results?.[0];
}

async function upsertContact(properties) {
  return retryable(async () => {
    try {
      const { data } = await hub.post('/crm/v3/objects/contacts', { properties });
      return data;
    } catch (err) {
      if (err.response?.status === 409) {
        const existing = await searchContactByEmail(properties.email);
        if (!existing?.id) throw err;
        await hub.patch(`/crm/v3/objects/contacts/${existing.id}`, { properties });
        return { id: existing.id, updated: true };
      }
      throw err;
    }
  });
}

async function createDeal(properties) {
  return retryable(async () => {
    const { data } = await hub.post('/crm/v3/objects/deals', { properties });
    return data;
  });
}

async function associateDealToContact(dealId, contactId) {
  return retryable(async () => {
    await hub.put(`/crm/v4/objects/deals/${dealId}/associations/contacts/${contactId}`, [
      { associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 3 }
    ]);
  });
}

module.exports = { upsertContact, createDeal, associateDealToContact };
