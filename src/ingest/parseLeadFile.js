const fs = require('fs');
const { toISO } = require('../utils/date');

function normalizeLead(rawLead, ilc) {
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
    source: 'Idealista'
  };
}

function parseFile(filepath) {
  const raw = fs.readFileSync(filepath, 'utf8');
  const json = JSON.parse(raw);
  const ilc = json.customerCode;
  const leads = (json.customerProperties || [])
    .flatMap(p => p.propertyLeads || [])
    .map(l => normalizeLead(l, ilc));
  return leads;
}

module.exports = { parseFile };
