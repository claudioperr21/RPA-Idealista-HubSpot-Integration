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
      if (lead.communityPreference) props[BCN.COMMUNITY_PREF] = lead.communityPreference;

      // Card visibility hook - force "Barcelona Boutique" for BCN only
      props[BCN.BUILDING_OF_INTEREST] = BOI_VALUE;

      // Optional BCN props (only if present)
      if (lead.bcn_brokers_level_2)         props[BCN.BROKERS_L2] = BCN_MAPPING.mapBrokersLevel2(lead.bcn_brokers_level_2); // Mapped
      if (lead.bcn_age_range)                props[BCN.AGE_RANGE] = BCN_MAPPING.mapAgeRange(lead.bcn_age_range); // Mapped
      if (lead.bcn_desired_checkin)          props[BCN.DESIRED_CHECKIN] = lead.bcn_desired_checkin;
      if (lead.bcn_desired_checkout)         props[BCN.DESIRED_CHECKOUT] = lead.bcn_desired_checkout;
      if (lead.bcn_unit_type_preferred)      props[BCN.UNIT_TYPE_PREF] = BCN_MAPPING.mapUnitType(lead.bcn_unit_type_preferred); // Mapped
      if (lead.bcn_coliving_room_budget)     props[BCN.COLIVING_BUDGET] = BCN_MAPPING.mapColivingBudget(lead.bcn_coliving_room_budget); // Mapped
      if (lead.bcn_private_apartment_budget) props[BCN.PRIVATE_APT_BUDGET] = BCN_MAPPING.mapPrivateBudget(lead.bcn_private_apartment_budget); // Mapped
      if (lead.bcn_desired_length_of_stay)   props[BCN.LENGTH_OF_STAY] = BCN_MAPPING.mapLengthOfStay(lead.bcn_desired_length_of_stay); // Mapped
      if (lead.bcn_additional_message)       props[BCN.ADDITIONAL_MSG_BCN] = lead.bcn_additional_message;
      if (lead.renewal_status)               props[BCN.RENEWAL_STATUS] = BCN_MAPPING.mapRenewalStatus(lead.renewal_status); // Mapped
      if (lead.birthday)                     props[BCN.BIRTHDAY] = lead.birthday;
      if (lead.procedence)                   props[BCN.PROCEDENCE] = lead.procedence;
      if (lead.actual_status_bcn)            props[BCN.ACTUAL_STATUS_BCN] = BCN_MAPPING.mapActualStatusBcn(lead.actual_status_bcn); // Mapped
      if (lead.language_of_preference)       props[BCN.LANGUAGE_PREF] = BCN_MAPPING.mapLanguagePreference(lead.language_of_preference); // Mapped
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
