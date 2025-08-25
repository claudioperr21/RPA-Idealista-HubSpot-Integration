const axios = require("axios").default;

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
    throw new Error(
      `Missing required HubSpot contact properties:\n${list}\n` +
      `Create these properties in HubSpot (Contacts) with the exact API names above before running the worker.`
    );
  }
  return results;
}

module.exports = { REQUIRED_CONTACT_PROPS, ensureContactProps };
