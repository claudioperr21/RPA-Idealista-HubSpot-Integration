const { DEAL_BADGE_PROP, DEAL_BADGE_LABEL } = require("../utils/hubspotSchema");
const LEAD_ORIGIN_PROP = process.env.LEAD_ORIGIN_PROP || "rpa_lead_origin_high_level";
const LEAD_ORIGIN_VALUE = process.env.LEAD_ORIGIN_VALUE || "ILS & Marketplaces";
const BCN = require("./bcnContactProps");
const BCN_MAPPING = require("./bcnValueMapping");
const BOI_VALUE = process.env.BUILDING_OF_INTEREST_BCN_VALUE || "Barcelona Boutique";
const { getPropertyDetails } = require("./propertyReferenceLookup");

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

    // Store Idealista message on Contact (for all cities)
    if (lead.message && lead.message.trim()) {
      props[BCN.ADDITIONAL_MSG_BCN] = lead.message;
    }

    if (route.city === "BCN") {
      props[BCN.LEAD_SOURCE]   = "Marketplace";
      props[BCN.MARKETPLACE_L2]= "Idealista";
      
      // REMOVED: Auto-setting of FECHA_CONTACTO - leave blank per user request
      // const leadDate = new Date(lead.leadDateISO);
      // leadDate.setUTCHours(0, 0, 0, 0);
      // props[BCN.FECHA_CONTACTO]= leadDate.toISOString();

      // Card visibility hook - force "Barcelona Boutique" for BCN only
      props[BCN.BUILDING_OF_INTEREST] = BOI_VALUE;

      // REMOVED: Community Preference and Unit Type moved to deal level
    }

    return { properties: props };
  },

  deal: ({ lead, route }) => {
    const dealProps = {
      dealname: `Idealista – ${lead.fullName}`,
      pipeline: route.pipelineId,
      dealstage: route.stageId,
      hubspot_owner_id: route.ownerId,                 // <-- enforce owner for Deal
      // REMOVED: closedate auto-setting - leave blank per user request
      // closedate: lead.leadDateISO,
      hs_deal_stage_probability: "0.1",
      amount: lead.amount ?? null
      // entry_point and deal_badge properties don't exist in HubSpot
    };

    // Get property details from property ID lookup
    // Real FTP data provides propertyId (not propertyReference)
    const propertyDetails = getPropertyDetails(lead.propertyId || lead.propertyReference, route.city);

    // Barcelona-specific deal properties
    if (route.city === "BCN") {
      if (propertyDetails) {
        // Use lookup table data if available
        if (propertyDetails.community) {
          dealProps[BCN.COMMUNITY_PREF] = propertyDetails.community;
        }
        if (propertyDetails.unitType) {
          dealProps[BCN.UNIT_TYPE_PREF] = BCN_MAPPING.mapUnitType(propertyDetails.unitType);
        }
      } else {
        // Fallback to parsed data from customerReference
        if (lead.communityPreference) {
          dealProps[BCN.COMMUNITY_PREF] = lead.communityPreference;
        }
        if (lead.bcn_unit_type_preferred) {
          dealProps[BCN.UNIT_TYPE_PREF] = BCN_MAPPING.mapUnitType(lead.bcn_unit_type_preferred);
        }
      }
    }

    // Madrid-specific deal properties
    if (route.city === "MAD") {
      if (propertyDetails && propertyDetails.unitType) {
        // Map to Madrid Unit Type property - verified in HubSpot
        dealProps['unit_type__carabanchel_'] = propertyDetails.unitType;
      }
    }

    return { properties: dealProps };
  }
};
