const fs = require('fs');
const { toISO } = require('../utils/date');
const { resolveCommunityFromRef, resolveUnitTypeFromRef } = require('../config/bcnCommunityMap');

function normalizeLead(rawLead, ilc, communityPref, unitTypePref) {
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
    
    // Extract community preference from customerReference
    communityPreference: communityPref || null,
    
    // Extract unit type from customerReference  
    bcn_unit_type_preferred: unitTypePref || null
  };
}

function parseFile(filepath) {
  const raw = fs.readFileSync(filepath, 'utf8');
  const json = JSON.parse(raw);
  const ilc = json.customerCode;
  const customerRef = json.customerReference || "";
  
  // Extract community preference from customerReference
  const communityPref = resolveCommunityFromRef(customerRef);
  
  // Extract unit type from customerReference
  const unitTypePref = resolveUnitTypeFromRef(customerRef);
  
  const leads = (json.customerProperties || [])
    .flatMap(p => p.propertyLeads || [])
    .map(l => normalizeLead(l, ilc, communityPref, unitTypePref));
  return leads;
}

module.exports = { parseFile };
