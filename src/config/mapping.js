const { DEAL_BADGE_PROP, DEAL_BADGE_LABEL } = require("../utils/hubspotSchema");
const LEAD_ORIGIN_PROP = process.env.LEAD_ORIGIN_PROP || "rpa_lead_origin_high_level";
const LEAD_ORIGIN_VALUE = process.env.LEAD_ORIGIN_VALUE || "ILS & Marketplaces";
const BCN = require("./bcnContactProps");
const BCN_MAPPING = require("./bcnValueMapping");
const BOI_VALUE = process.env.BUILDING_OF_INTEREST_BCN_VALUE || "Barcelona Boutique";

module.exports = {
  contact: ({ lead, route }) => {
    const props = {
      email: lead.email,
      firstname: lead.firstName,
      lastname: lead.lastName,
      phone: lead.phoneFull,
      hubspot_owner_id: route.ownerId,                  // <-- enforce owner for Contact
      rpa__mark_as_marketing: "true",
      [LEAD_ORIGIN_PROP]: LEAD_ORIGIN_VALUE,
      ya_estaba_en_el_crm_: "No",
      entry_point: route.entryPoint
    };

    if (route.city === "BCN") {
      props[BCN.LEAD_SOURCE]   = "Marketplace";
      props[BCN.MARKETPLACE_L2]= "Idealista";
      // Fix date format to be at midnight UTC
      const leadDate = new Date(lead.leadDateISO);
      leadDate.setUTCHours(0, 0, 0, 0);
      props[BCN.FECHA_CONTACTO]= leadDate.toISOString();

      // Card visibility hook - force "Barcelona Boutique" for BCN only
      props[BCN.BUILDING_OF_INTEREST] = BOI_VALUE;

      // ONLY these two BCN fields as requested:
      
      // 1. Community Preference from customerReference
      if (lead.communityPreference) {
        props[BCN.COMMUNITY_PREF] = lead.communityPreference;
      }
      
      // 2. Unit Type from customerReference
      if (lead.bcn_unit_type_preferred) {
        props[BCN.UNIT_TYPE_PREF] = BCN_MAPPING.mapUnitType(lead.bcn_unit_type_preferred);
      }
    }

    return { properties: props };
  },

  deal: ({ lead, route }) => ({
    properties: {
      dealname: `Idealista – ${lead.fullName}`,
      pipeline: route.pipelineId,
      dealstage: route.stageId,
      hubspot_owner_id: route.ownerId,                 // <-- enforce owner for Deal
      closedate: lead.leadDateISO,
      hs_deal_stage_probability: "0.1",
      amount: lead.amount ?? null
      // entry_point and deal_badge properties don't exist in HubSpot
    }
  })
};
