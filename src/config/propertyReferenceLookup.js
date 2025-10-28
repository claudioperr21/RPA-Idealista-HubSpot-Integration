// Lookup tables created from CSV files to map propertyReference to property details
// Based on: BCN Idealista References - Sheet1.csv and Madrid Carabanchel Idealista Link with Unit Type - Sheet1.csv

// Barcelona properties: propertyReference → { community, unitType }
const BCN_PROPERTY_MAP = {
  "108283866": {
    community: "La Pedrera",
    unitType: "Private Apartment"
  },
  "107812520": {
    community: "Gracia",
    unitType: "Private Apartment"
  },
  "107590408": {
    community: "Poblenou",
    unitType: "Private Apartment"
  },
  "108892933": {
    community: "Poblenou",
    unitType: "Private Apartment"
  },
  "109556763": {
    community: "Sant Antoni",
    unitType: "Coliving Room"
  },
  "109231706": {
    community: "Monumental",
    unitType: "Coliving Room"
  },
  "108891129": {
    community: "Parlament",
    unitType: "Private Apartment"
  }
};

// Madrid properties: propertyReference → { unitType }
// Values MUST match HubSpot dropdown options exactly
const MADRID_PROPERTY_MAP = {
  "107249364": {
    unitType: "Studio Standard"
  },
  "107249437": {
    unitType: "Studio Comfort"
  },
  "107249284": {
    unitType: "Studio Standard with Terrace"
  },
  "107249471": {
    unitType: "Studio Rooftop"
  },
  "107249633": {
    // Mapped to HubSpot dropdown value
    unitType: "2-bed Apartment"
  },
  "107249697": {
    // Mapped to HubSpot dropdown value
    unitType: "2-bed with Terrace"
  },
  "107249663": {
    // Mapped to HubSpot dropdown value
    unitType: "2-bed Rooftop"
  }
};

/**
 * Get Barcelona property details from reference number (propertyId)
 * @param {string|number} propertyReference - The Idealista property ID/reference number
 * @returns {object|null} - { community, unitType } or null if not found
 */
function getBcnPropertyDetails(propertyReference) {
  if (!propertyReference) return null;
  
  // Clean the reference (remove any whitespace, convert to string)
  // propertyId comes as a number from FTP, so convert to string for lookup
  const ref = String(propertyReference).trim();
  
  return BCN_PROPERTY_MAP[ref] || null;
}

/**
 * Get Madrid property details from reference number (propertyId)
 * @param {string|number} propertyReference - The Idealista property ID/reference number
 * @returns {object|null} - { unitType } or null if not found
 */
function getMadridPropertyDetails(propertyReference) {
  if (!propertyReference) return null;
  
  // Clean the reference (remove any whitespace, convert to string)
  // propertyId comes as a number from FTP, so convert to string for lookup
  const ref = String(propertyReference).trim();
  
  return MADRID_PROPERTY_MAP[ref] || null;
}

/**
 * Get property details for any city
 * @param {string|number} propertyReference - The Idealista property ID/reference number
 * @param {string} city - "BCN" or "MAD"
 * @returns {object|null} - Property details or null if not found
 */
function getPropertyDetails(propertyReference, city) {
  if (city === "BCN") {
    return getBcnPropertyDetails(propertyReference);
  } else if (city === "MAD") {
    return getMadridPropertyDetails(propertyReference);
  }
  return null;
}

module.exports = {
  BCN_PROPERTY_MAP,
  MADRID_PROPERTY_MAP,
  getBcnPropertyDetails,
  getMadridPropertyDetails,
  getPropertyDetails
};

