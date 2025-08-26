const fs = require('fs');
const { toISO } = require('../utils/date');
const { resolveCommunityFromRef } = require('../config/bcnCommunityMap');

function normalizeLead(rawLead, ilc, communityPref) {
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
    // NEW: mark these leads as coming from Idealista (FTP feed)
    source: 'Idealista',
    communityPreference: communityPref || null,

    // Optional BCN-specific fields if your feed includes them
    bcn_brokers_level_2: rawLead.brokersLevel2 || rawLead.bcnBrokersLevel2 || undefined,
    bcn_age_range: rawLead.ageRange || undefined,
    bcn_desired_checkin: toISO(rawLead.desiredCheckInDate || rawLead.desiredCheckinDate),
    bcn_desired_checkout: toISO(rawLead.desiredCheckOutDate || rawLead.desiredCheckoutDate),
    bcn_unit_type_preferred: rawLead.unitTypePreferred || undefined,
    bcn_coliving_room_budget: rawLead.colivingRoomBudget || undefined,
    bcn_private_apartment_budget: rawLead.privateApartmentBudget || undefined,
    bcn_desired_length_of_stay: rawLead.desiredLengthOfStay || undefined,
    bcn_additional_message: rawLead.additionalMessageBarcelona || rawLead.additional_message_barcelona_ || undefined,
    renewal_status: rawLead.renewalStatus || rawLead.renewal_status || undefined,
    birthday: toISO(rawLead.birthday),
    procedence: rawLead.procedence || undefined,
    actual_status_bcn: rawLead.actualStatusBCN || rawLead.actual_status__bcn_ || undefined,
    language_of_preference: rawLead.languageOfPreference || rawLead.language_of_preference || undefined
  };
}

function parseFile(filepath) {
  const raw = fs.readFileSync(filepath, 'utf8');
  const json = JSON.parse(raw);
  const ilc = json.customerCode;
  const customerRef = json.customerReference || ""; // "REF. CLIENTE - Idealista"
  const communityPref = resolveCommunityFromRef(customerRef);
  const leads = (json.customerProperties || [])
    .flatMap(p => p.propertyLeads || [])
    .map(l => normalizeLead(l, ilc, communityPref));
  return leads;
}

module.exports = { parseFile };
