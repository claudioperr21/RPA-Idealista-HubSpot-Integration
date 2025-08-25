const { DEAL_BADGE_PROP, DEAL_BADGE_LABEL } = require("../utils/hubspotSchema");

function isSourceAllowed(lead) {
  const allow = (process.env.DEAL_BADGE_SOURCES || "Idealista")
    .split(",")
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
  const src = (lead.source || "").trim().toLowerCase();
  // Fallback: if no explicit source, infer from entry point text
  const inferredIdealista = (lead.entry_point || "").toLowerCase().includes("idealista");
  return allow.includes(src) || inferredIdealista;
}

// Maps normalized lead -> HubSpot object payloads
module.exports = {
  contact: ({ lead, route }) => {
    const props = {
      email: lead.email,
      firstname: lead.firstName,
      lastname: lead.lastName,
      phone: lead.phoneFull,
      rpa_mark_as_marketing: "true",
      lead_origin___high_level_: "ILS & Marketplaces",
      ya_estaba_en_el_crm_: "No",
      entry_point: route.city === "BCN" ? "Idealista-BCN" : "Idealista-MAD"
    };

    if (route.city === "BCN") {
      props["bcn__lead_source"] = "Marketplace";
      props["bcn_marketplace_level_2"] = "Idealista";
      props["bcn__fecha_de_contacto__manual_"] = lead.leadDateISO;
    }
    return { properties: props };
  },

  deal: ({ lead, route }) => {
    const idealista = isSourceAllowed(lead);

    return {
      properties: {
        // Name: prefix only for Idealista
        dealname: idealista ? `Idealista – ${lead.fullName}` : `Enquiry – ${lead.fullName}`,
        pipeline: route.pipelineId,
        dealstage: route.stageId,
        hubspot_owner_id: route.ownerId,
        closedate: lead.leadDateISO,
        hs_deal_stage_probability: "0.1",
        amount: lead.amount ?? null,
        entry_point: route.city === "BCN" ? "Idealista-BCN" : "Idealista-MAD",
        // Badge only for allowed sources
        ...(idealista ? { [DEAL_BADGE_PROP]: DEAL_BADGE_LABEL } : {})
      }
    };
  }
};
