const fs = require('fs');
const { toISO } = require('../utils/date');
const { resolveCommunityFromRef, resolveUnitTypeFromRef } = require('../config/bcnCommunityMap');

function normalizeLead(rawLead, ilc, propertyData) {
  const fullName = (rawLead.leadContactName || '').trim();
  const [firstName, ...rest] = fullName.split(/\s+/);
  const lastName = rest.join(' ') || '—';
  const phonePrefix = (rawLead.leadContactPhonePrefix || '').replace('+', '');
  const phone = String(rawLead.leadContactPhone || '').replace(/\s+/g, '');
  
  return {
    ilc,
    fullName,
    firstName,
    lastName,
    email: (rawLead.leadContactEmail || '').toLowerCase(),
    phoneFull: phonePrefix && phone ? `+${phonePrefix}${phone}` : undefined,
    leadDateISO: toISO(rawLead.leadDate),
    message: rawLead.leadMessage || '',
    source: 'Idealista',
    leadType: rawLead.leadType || 'normal',
    
    // Property identification fields from Idealista FTP
    // Real FTP data provides propertyId (confirmed from actual file)
    propertyId: propertyData.propertyId || null,
    propertyReference: propertyData.propertyReference || null, // Will be same as propertyId
    propertyCode: propertyData.propertyCode || null,
    propertyOperation: propertyData.propertyOperation || null,
    
    // Backward compatibility: Extract from customerReference as fallback
    communityPreference: propertyData.communityPref || null,
    bcn_unit_type_preferred: propertyData.unitTypePref || null
  };
}

function parseFile(filepath) {
  const raw = fs.readFileSync(filepath, 'utf8');
  const json = JSON.parse(raw);
  const ilc = json.customerCode;
  const customerRef = json.customerReference || "";
  
  // Fallback: Extract community preference from customerReference (for backward compatibility)
  const fallbackCommunityPref = resolveCommunityFromRef(customerRef);
  const fallbackUnitTypePref = resolveUnitTypeFromRef(customerRef);
  
  const leads = (json.customerProperties || [])
    .flatMap(property => {
      // Capture property-level fields from Idealista
      // Real FTP data uses propertyId (not propertyReference)
      const propertyData = {
        propertyId: property.propertyId || null,
        propertyReference: property.propertyReference || property.propertyId || null, // Use propertyId as reference
        propertyCode: property.propertyCode || null,
        propertyOperation: property.propertyOperation || null,
        // Fallback to customerReference parsing if property fields not available
        communityPref: fallbackCommunityPref,
        unitTypePref: fallbackUnitTypePref
      };
      
      return (property.propertyLeads || []).map(lead => 
        normalizeLead(lead, ilc, propertyData)
      );
    });
  
  return leads;
}

module.exports = { parseFile };
