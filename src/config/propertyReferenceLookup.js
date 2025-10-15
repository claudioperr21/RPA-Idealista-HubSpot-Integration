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
  }
};

// Madrid properties: propertyReference → { unitType }
const MADRID_PROPERTY_MAP = {
  "107249364": {
    unitType: "Studio Standard"
  },
  "107249437": {
    unitType: "Studio Comfort"
  },
  "107249284": {
    unitType: "Studio Standard with a Terrace"
  },
  "107249471": {
    unitType: "Rooftop Studio"
  },
  "107249633": {
    // This reference appears twice in CSV with different unit types
    // We'll use the first one, but this should be clarified
    unitType: "2 Bedroom (1 Double + 1 Single)"
  },
  "107249697": {
    unitType: "2 Bedroom with Terrace"
  },
  "107249663": {
    unitType: "2 Bedroom Rooftop"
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

