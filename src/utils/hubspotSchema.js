const axios = require("axios").default;

// ===== Contact checks (keep your existing code) =====
const REQUIRED_CONTACT_PROPS = [
  "rpa_mark_as_marketing",
  "bcn__lead_source",
  "bcn_marketplace_level_2",
  "bcn__fecha_de_contacto__manual_"
];

async function checkContactProperty(apiName) {
  const url = `https://api.hubapi.com/crm/v3/properties/contacts/${encodeURIComponent(apiName)}`;
  try {
    await axios.get(url, {
      headers: { Authorization: `Bearer ${process.env.HUBSPOT_PRIVATE_APP_TOKEN}` },
      timeout: 15000
    });
    return { name: apiName, exists: true };
  } catch (e) {
    return { name: apiName, exists: false, status: e.response?.status, message: e.message };
  }
}

async function ensureContactProps() {
  const results = await Promise.all(REQUIRED_CONTACT_PROPS.map(checkContactProperty));
  const missing = results.filter(r => !r.exists);
  if (missing.length) {
    const list = missing.map(m => `• ${m.name}${m.status ? ` (HTTP ${m.status})` : ""}`).join("\n");
    throw new Error(`Missing required HubSpot contact properties:\n${list}`);
  }
  return results;
}

// ===== Deal checks (new/updated) =====
const DEAL_BADGE_PROP = process.env.DEAL_BADGE_PROP || "deal_source";
const DEAL_BADGE_LABEL = process.env.DEAL_BADGE_LABEL || "Idealista";

async function ensureDealProps() {
  const url = `https://api.hubapi.com/crm/v3/properties/deals/${encodeURIComponent(DEAL_BADGE_PROP)}`;
  const { data } = await axios.get(url, {
    headers: { Authorization: `Bearer ${process.env.HUBSPOT_PRIVATE_APP_TOKEN}` },
    timeout: 15000
  }).catch(e => {
    const status = e.response?.status;
    throw new Error(`Missing required HubSpot deal property: ${DEAL_BADGE_PROP}${status ? ` (HTTP ${status})` : ""}`);
  });

  // Verify the dropdown contains the Idealista option (internal value)
  const hasIdealista = Array.isArray(data.options) && data.options.some(o => (o.value || o.internalValue || o.label) === DEAL_BADGE_LABEL);
  if (!hasIdealista) {
    throw new Error(
      `Deal property "${DEAL_BADGE_PROP}" is missing the option "${DEAL_BADGE_LABEL}". ` +
      `Add it in HubSpot (Deals → Properties → ${DEAL_BADGE_PROP}).`
    );
  }
  return true;
}

module.exports = {
  REQUIRED_CONTACT_PROPS,
  ensureContactProps,
  DEAL_BADGE_PROP,
  DEAL_BADGE_LABEL,
  ensureDealProps
};
