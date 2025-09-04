const axios = require('axios').default;
const { RETRY_ATTEMPTS } = require('../config/constants');

// Custom error class for duplicate contacts
class DuplicateContactError extends Error {
  constructor(message, existingContactId) {
    super(message);
    this.name = 'DuplicateContactError';
    this.existingContactId = existingContactId;
    this.isDuplicate = true;
  }
}

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${process.env.HUBSPOT_PRIVATE_APP_TOKEN}` },
  timeout: 15000
});

async function retryable(fn, retries = RETRY_ATTEMPTS) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) throw error;
      const delay = Math.min(800 * Math.pow(2, i), 5000);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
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
        const email = properties.email;
        // fetch existing with the BCN date property
        const { data } = await hub.get('/crm/v3/objects/contacts', {
          params: {
            limit: 1,
            q: email,
            properties: 'email,bcn__fecha_de_contacto__manual_'
          }
        });
        const existing = data.results?.[0];
        const id = existing?.id;
        if (!id) throw err;

        // If existing has a date, only update if the new date is earlier
        const existingDate = existing?.properties?.['bcn__fecha_de_contacto__manual_'];
        const newDate = properties['bcn__fecha_de_contacto__manual_'];
        if (existingDate && newDate && existingDate <= newDate) {
          // keep earliest -> drop our newer/equal date from the patch
          delete properties['bcn__fecha_de_contacto__manual_'];
        }

        await hub.patch(`/crm/v3/objects/contacts/${id}`, { properties });
        return { id, updated: true };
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

module.exports = { upsertContact, createDeal, associateDealToContact, DuplicateContactError };
