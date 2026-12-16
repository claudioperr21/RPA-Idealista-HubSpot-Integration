// Maps customerReference address → HubSpot community values
// Updated to extract neighborhood from address format: "Alquiler de piso en Calle de la Providència Vila de Gràcia, Barcelona"
const COMMUNITY_MAP = {
  // Direct neighborhood mappings from address format
  "vila de gràcia": "Gracia",
  "vila de gracia": "Gracia", 
  "gràcia": "Gracia",
  "gracia": "Gracia",
  "sagrada familia": "Sagrada Familia",
  "poblenou": "Poblenou",
  "la pedrera": "La Pedrera",
  "sant antoni": "Sant Antoni",
  "tetuan": "Tetuan",
  "poble sec": "Poble Sec",
  "parc guell": "Park Güell",
  "park guell": "Park Güell",
  "parlament": "Parlament",
  "monumental": "Monumental",
  "el fort pienc": "El Fort Pienc",
  "fort pienc": "El Fort Pienc",
  "eixample": "Eixample",
  "gothic quarter": "Gothic Quarter",
  "barri gòtic": "Gothic Quarter",
  "barri gotic": "Gothic Quarter",
  "born": "Born",
  "el born": "Born",
  "barceloneta": "Barceloneta",
  "sants": "Sants",
  "sants-montjuïc": "Sants-Montjuïc",
  "sants-montjuic": "Sants-Montjuïc",
  "les corts": "Les Corts",
  "sarrià-sant gervasi": "Sarrià-Sant Gervasi",
  "sarria-sant gervasi": "Sarrià-Sant Gervasi",
  "horta-guinardó": "Horta-Guinardó",
  "horta-guinardo": "Horta-Guinardó",
  "nou barris": "Nou Barris",
  "sant andreu": "Sant Andreu",
  "sant martí": "Sant Martí",
  "sant marti": "Sant Martí",
  
  // Backward compatibility
  "monumental community": "Monumental",
  "sagrada familia community": "Sagrada Familia",
  "poblenou community": "Poblenou",
  "la pedrera community": "La Pedrera",
  "sant antoni community": "Sant Antoni",
  "tetuan community": "Tetuan",
  "poble sec community": "Poble Sec",
  "parc guell community": "Park Güell",
  "park guell community": "Park Güell",
  "gracia community": "Gracia",
  "parlament community": "Parlament"
};

function resolveCommunityFromRef(ref) {
  if (!ref) return null;
  
  const s = ref.toLowerCase();
  
  // Extract neighborhood from address format
  // Look for patterns like "Vila de Gràcia, Barcelona" or "El Fort Pienc, Barcelona"
  const addressMatch = s.match(/([^,]+),\s*barcelona/i);
  if (addressMatch) {
    const neighborhood = addressMatch[1].trim();
    
    // Try exact match first
    if (COMMUNITY_MAP[neighborhood]) {
      return COMMUNITY_MAP[neighborhood];
    }
    
    // Try partial matches
    for (const [key, value] of Object.entries(COMMUNITY_MAP)) {
      if (neighborhood.includes(key) || key.includes(neighborhood)) {
        return value;
      }
    }
  }
  
  // Fallback to original logic for backward compatibility
  for (const [needle, value] of Object.entries(COMMUNITY_MAP)) {
    if (s.includes(needle)) return value;
  }
  
  return null;
}

// New function to extract unit type from customerReference
function resolveUnitTypeFromRef(ref) {
  if (!ref) return null;
  
  const s = ref.toLowerCase();
  
  // Check for "piso" (Private Apartment)
  if (s.includes('piso') || s.includes('apartamento') || s.includes('apartment')) {
    return 'Private Apartment';
  }
  
  // Check for "habitación" (Coliving Room)
  if (s.includes('habitación') || s.includes('habitacion') || s.includes('room')) {
    return 'Coliving Room';
  }
  
  return null;
}

// Live option values on contact property bcn__community_preference.
const HUBSPOT_COMMUNITY_OPTIONS = [
  "The Monumental Episode",
  "The Poblenou Episode",
  "The Provenza Episode",
  "The Sant Antoni Episode",
  "The Poble Sec Episode",
  "The Diagonal Episode",
  "The Gracia Episode",
  "The Verdaguer Episode",
  "The Sant Joan Episode",
  "The Sagrada Familia Episode",
  "The Parlament Episode",
  "No preference"
];

const HUBSPOT_COMMUNITY_BY_NAME = {
  "Monumental": "The Monumental Episode",
  "Poblenou": "The Poblenou Episode",
  "Provenza": "The Provenza Episode",
  "Sant Antoni": "The Sant Antoni Episode",
  "Poble Sec": "The Poble Sec Episode",
  "Diagonal": "The Diagonal Episode",
  "Gracia": "The Gracia Episode",
  "Verdaguer": "The Verdaguer Episode",
  "Sant Joan": "The Sant Joan Episode",
  "Sagrada Familia": "The Sagrada Familia Episode",
  "Parlament": "The Parlament Episode",
  "No preference": "No preference"
};

function toHubspotCommunity(value) {
  if (!value) return null;
  if (HUBSPOT_COMMUNITY_OPTIONS.includes(value)) return value;
  return HUBSPOT_COMMUNITY_BY_NAME[value] || null;
}

module.exports = { 
  COMMUNITY_MAP, 
  HUBSPOT_COMMUNITY_OPTIONS,
  resolveCommunityFromRef,
  resolveUnitTypeFromRef,
  toHubspotCommunity
};
