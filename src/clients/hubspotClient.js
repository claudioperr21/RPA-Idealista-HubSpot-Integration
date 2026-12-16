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

const EXISTING_CONTACT_PROPS = 'email,bcn__fecha_de_contacto__manual_';

function isExistingContactConflict(err) {
  const status = err.response?.status;
  const message = err.response?.data?.message || '';
  return status === 409 || (status === 400 && /propertyName=email\b[\s\S]*already has that value/.test(message));
}

function conflictingContactId(err) {
  const message = err.response?.data?.message || '';
  return message.match(/Existing ID: (\d+)/)?.[1] || message.match(/(\d+) already has that value/)?.[1] || null;
}

// The contacts list endpoint ignores `q`, so a conflict must be resolved by ID or by email as idProperty.
async function findExistingContact(email, conflict) {
  const existingId = conflictingContactId(conflict);
  if (existingId) {
    const { data } = await hub.get(`/crm/v3/objects/contacts/${existingId}`, {
      params: { properties: EXISTING_CONTACT_PROPS }
    });
    return data;
  }
  const { data } = await hub.get(`/crm/v3/objects/contacts/${encodeURIComponent(email)}`, {
    params: { idProperty: 'email', properties: EXISTING_CONTACT_PROPS }
  });
  return data;
}

async function upsertContact(properties) {
  return retryable(async () => {
    try {
      const { data } = await hub.post('/crm/v3/objects/contacts', { properties });
      return data;
    } catch (err) {
      if (isExistingContactConflict(err)) {
        const existing = await findExistingContact(properties.email, err);
        const id = existing?.id;
        if (!id) throw err;

        const patch = { ...properties };
        delete patch.email;

        // If existing has a date, only update if the new date is earlier
        const existingDate = existing.properties?.['bcn__fecha_de_contacto__manual_'];
        const newDate = patch['bcn__fecha_de_contacto__manual_'];
        if (existingDate && newDate && existingDate <= newDate) {
          // keep earliest -> drop our newer/equal date from the patch
          delete patch['bcn__fecha_de_contacto__manual_'];
        }

        await hub.patch(`/crm/v3/objects/contacts/${id}`, { properties: patch });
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

/**
 * Get all deals associated with a contact
 * @param {string} contactId - HubSpot contact ID
 * @returns {Promise<Array>} Array of deal objects with their properties
 */
async function getExistingDealsForContact(contactId) {
  return retryable(async () => {
    try {
      // Get deal associations for the contact
      const { data } = await hub.get(`/crm/v3/objects/contacts/${contactId}/associations/deals`);
      
      if (!data.results || data.results.length === 0) {
        return [];
      }

      // Fetch deal details including stage and pipeline
      const dealIds = data.results.map(r => r.id);
      const dealPromises = dealIds.map(dealId =>
        hub.get(`/crm/v3/objects/deals/${dealId}`, {
          params: { properties: 'dealname,dealstage,pipeline' }
        })
      );

      const dealResponses = await Promise.all(dealPromises);
      return dealResponses.map(response => response.data);
    } catch (error) {
      // If contact has no deals or doesn't exist, return empty array
      if (error.response?.status === 404) {
        return [];
      }
      throw error;
    }
  });
}

/**
 * Check if a deal stage is in the inactive list for a given pipeline
 * @param {string} stageId - Deal stage ID
 * @param {string} pipelineId - Pipeline ID
 * @returns {boolean} True if the stage is inactive
 */
function isInactiveDealStage(stageId, pipelineId) {
  const pipelines = require('../config/pipelines');
  
  // Find the pipeline configuration
  let pipelineConfig = null;
  if (pipelines.MADRID.pipelineId === pipelineId) {
    pipelineConfig = pipelines.MADRID;
  } else if (pipelines.BCN.pipelineId === pipelineId) {
    pipelineConfig = pipelines.BCN;
  }

  if (!pipelineConfig) {
    // Unknown pipeline, treat as active to be safe
    return false;
  }

  const inactiveStageIds = pipelineConfig.inactiveStageIds || [];
  return inactiveStageIds.includes(stageId);
}

/**
 * Check if contact has any active deals (deals not in inactive stages)
 * @param {string} contactId - HubSpot contact ID
 * @param {string} pipelineId - Pipeline ID to check against
 * @returns {Promise<Object>} Object with hasActiveDeals boolean and deal details
 */
async function checkContactHasActiveDeals(contactId, pipelineId) {
  const deals = await getExistingDealsForContact(contactId);
  
  if (deals.length === 0) {
    return {
      hasActiveDeals: false,
      hasInactiveDeals: false,
      dealCount: 0,
      deals: []
    };
  }

  const activeDeals = [];
  const inactiveDeals = [];

  for (const deal of deals) {
    const dealStageId = deal.properties?.dealstage;
    const dealPipelineId = deal.properties?.pipeline;
    const isInactive = isInactiveDealStage(dealStageId, dealPipelineId);

    if (isInactive) {
      inactiveDeals.push({
        id: deal.id,
        name: deal.properties?.dealname,
        stageId: dealStageId,
        pipelineId: dealPipelineId
      });
    } else {
      activeDeals.push({
        id: deal.id,
        name: deal.properties?.dealname,
        stageId: dealStageId,
        pipelineId: dealPipelineId
      });
    }
  }

  return {
    hasActiveDeals: activeDeals.length > 0,
    hasInactiveDeals: inactiveDeals.length > 0,
    dealCount: deals.length,
    activeDeals,
    inactiveDeals,
    deals
  };
}

module.exports = { 
  upsertContact, 
  createDeal, 
  associateDealToContact, 
  getExistingDealsForContact,
  isInactiveDealStage,
  checkContactHasActiveDeals,
  DuplicateContactError 
};
