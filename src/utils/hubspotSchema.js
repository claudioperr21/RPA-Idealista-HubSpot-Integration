const axios = require("axios").default;

const ENFORCE_BCN_OPTIONALS = (process.env.ENFORCE_BCN_OPTIONALS || "false").toLowerCase() === "true";
const BCN = require("../config/bcnContactProps");
const LEAD_ORIGIN_PROP = process.env.LEAD_ORIGIN_PROP || "rpa_lead_origin_high_level";

const REQUIRED_CONTACT_PROPS = [
  "rpa__mark_as_marketing",
  "bcn__lead_source",
  "bcn_marketplace_level_2",
  "bcn__fecha_de_contacto__manual_",
  "bcn__community_preference",
  LEAD_ORIGIN_PROP
];

const BCN_COMMUNITY_EXPECTED = [
  "Monumental", "Sagrada Familia", "Poblenou", "La Pedrera",
  "Sant Antoni", "Tetuan", "Poble Sec", "Park Güell", "Gracia", "Parlament"
];

const REQUIRED_DEAL_PROPS = [
  "dealname", "amount", "hubspot_owner_id", "pipeline", "dealstage"
];

const DEAL_BADGE_PROP = "rpa__deal_badge";
const DEAL_BADGE_LABEL = "Idealista";

async function checkContactProperty(apiName) {
  const url = `https://api.hubapi.com/crm/v3/properties/contacts/${encodeURIComponent(apiName)}`;
  try {
    const { data } = await axios.get(url, {
      headers: { Authorization: `Bearer ${process.env.HUBSPOT_PRIVATE_APP_TOKEN}` },
      timeout: 15000
    });
    return { name: apiName, exists: true, data };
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

  // Validate options for bcn__community_preference
  const comm = results.find(r => r.name === "bcn__community_preference");
  const opts = (comm?.data?.options || []).map(o => o.value || o.internalValue || o.label);
  const absent = BCN_COMMUNITY_EXPECTED.filter(v => !opts.includes(v));
  if (absent.length) {
    throw new Error(
      `Contact property "bcn__community_preference" is missing options: ${absent.join(", ")}.`
    );
  }
  return results;
}

async function ensureDealProps() {
  const results = await Promise.all(REQUIRED_DEAL_PROPS.map(async (prop) => {
    const url = `https://api.hubapi.com/crm/v3/properties/deals/${encodeURIComponent(prop)}`;
    try {
      await axios.get(url, {
        headers: { Authorization: `Bearer ${process.env.HUBSPOT_PRIVATE_APP_TOKEN}` },
        timeout: 15000
      });
      return { name: prop, exists: true };
    } catch (e) {
      return { name: prop, exists: false, status: e.response?.status, message: e.message };
    }
  }));

  const missing = results.filter(r => !r.exists);
  if (missing.length) {
    const list = missing.map(m => `• ${m.name}${m.status ? ` (HTTP ${m.status})` : ""}`).join("\n");
    throw new Error(`Missing required HubSpot deal properties:\n${list}`);
  }
  return results;
}

async function assertContactPropExists(api) {
  await axios.get(`https://api.hubapi.com/crm/v3/properties/contacts/${encodeURIComponent(api)}`, {
    headers: { Authorization: `Bearer ${process.env.HUBSPOT_PRIVATE_APP_TOKEN}` },
    timeout: 15000
  });
}

async function ensureBcnProps() {
  // Always ensure the core three exist
  for (const api of [BCN.LEAD_SOURCE, BCN.MARKETPLACE_L2, BCN.FECHA_CONTACTO, BCN.COMMUNITY_PREF]) {
    await assertContactPropExists(api);
  }
  if (!ENFORCE_BCN_OPTIONALS) return true;

  const optionals = [
    BCN.BROKERS_L2, BCN.AGE_RANGE, BCN.DESIRED_CHECKIN, BCN.DESIRED_CHECKOUT,
    BCN.UNIT_TYPE_PREF, BCN.COLIVING_BUDGET, BCN.PRIVATE_APT_BUDGET,
    BCN.LENGTH_OF_STAY, BCN.ADDITIONAL_MSG_BCN,
    BCN.RENEWAL_STATUS, BCN.BIRTHDAY, BCN.PROCEDENCE, BCN.ACTUAL_STATUS_BCN, BCN.LANGUAGE_PREF
  ];
  for (const api of optionals) await assertContactPropExists(api);
  return true;
}

async function ensureBuildingOfInterestBcn() {
  const BOI_VALUE = process.env.BUILDING_OF_INTEREST_BCN_VALUE || "Barcelona Boutique";
  const url = `https://api.hubapi.com/crm/v3/properties/contacts/${encodeURIComponent(BCN.BUILDING_OF_INTEREST)}`;
  
  try {
    const { data } = await axios.get(url, {
      headers: { Authorization: `Bearer ${process.env.HUBSPOT_PRIVATE_APP_TOKEN}` },
      timeout: 15000
    });

    // If it's a dropdown, make sure the option exists
    const opts = Array.isArray(data?.options) ? data.options.map(o => o.value || o.internalValue || o.label) : [];
    if (opts.length && !opts.includes(BOI_VALUE)) {
      throw new Error(`Add option "${BOI_VALUE}" to contact property ${BCN.BUILDING_OF_INTEREST} in HubSpot.`);
    }
    return true;
  } catch (e) {
    const s = e.response?.status;
    throw new Error(`BCN "Building of Interest" property missing: ${BCN.BUILDING_OF_INTEREST}${s ? ` (HTTP ${s})` : ""}`);
  }
}

module.exports = {
  REQUIRED_CONTACT_PROPS,
  BCN_COMMUNITY_EXPECTED,
  REQUIRED_DEAL_PROPS,
  DEAL_BADGE_PROP,
  DEAL_BADGE_LABEL,
  ensureContactProps,
  ensureDealProps,
  LEAD_ORIGIN_PROP,
  ensureBcnProps,
  ensureBuildingOfInterestBcn
};
