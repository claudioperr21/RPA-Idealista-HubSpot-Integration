const { DEAL_BADGE_PROP, DEAL_BADGE_LABEL } = require("../utils/hubspotSchema");
const LEAD_ORIGIN_PROP = process.env.LEAD_ORIGIN_PROP || "rpa_lead_origin_high_level";
const LEAD_ORIGIN_VALUE = process.env.LEAD_ORIGIN_VALUE || "ILS & Marketplaces";
const BCN = require("./bcnContactProps");
const BCN_MAPPING = require("./bcnValueMapping");
const BOI_VALUE = process.env.BUILDING_OF_INTEREST_BCN_VALUE || "Barcelona Boutique";
const { getPropertyDetails } = require("./propertyReferenceLookup");
const { toHubspotCommunity } = require("./bcnCommunityMap");
const log = require("../utils/logger");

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
      
      // Set FECHA_CONTACTO to exact integration date
      const integrationDate = new Date();
      integrationDate.setUTCHours(0, 0, 0, 0);
      props[BCN.FECHA_CONTACTO] = integrationDate.toISOString();

      // Card visibility hook - force "Barcelona Boutique" for BCN only
      props[BCN.BUILDING_OF_INTEREST] = BOI_VALUE;

      // Set Community Preference and Unit Type on CONTACT level
      const propertyDetails = getPropertyDetails(lead.propertyId || lead.propertyReference, route.city);
      
      if (propertyDetails) {
        // Use lookup table data if available
        if (propertyDetails.community) {
          const community = toHubspotCommunity(propertyDetails.community);
          if (community) {
            props[BCN.COMMUNITY_PREF] = community;
            log.info(`[BCN CONTACT DEBUG] Set Community Preference: ${propertyDetails.community} -> ${community}`);
          } else {
            log.info(`[BCN CONTACT DEBUG] No HubSpot option for community "${propertyDetails.community}"`);
          }
        }
        if (propertyDetails.unitType) {
          const mappedUnitType = BCN_MAPPING.mapUnitType(propertyDetails.unitType);
          props[BCN.UNIT_TYPE_PREF] = mappedUnitType;
          log.info(`[BCN CONTACT DEBUG] Set Unit Type: ${propertyDetails.unitType} -> ${mappedUnitType}`);
        }
      } else {
        log.info(`[BCN CONTACT DEBUG] No property details found, trying fallback values`);
        // Fallback to parsed data from customerReference
        if (lead.communityPreference) {
          const community = toHubspotCommunity(lead.communityPreference);
          if (community) {
            props[BCN.COMMUNITY_PREF] = community;
            log.info(`[BCN CONTACT DEBUG] Set Community Preference (fallback): ${lead.communityPreference} -> ${community}`);
          } else {
            log.info(`[BCN CONTACT DEBUG] No HubSpot option for community "${lead.communityPreference}"`);
          }
        }
        if (lead.bcn_unit_type_preferred) {
          const mappedUnitType = BCN_MAPPING.mapUnitType(lead.bcn_unit_type_preferred);
          props[BCN.UNIT_TYPE_PREF] = mappedUnitType;
          log.info(`[BCN CONTACT DEBUG] Set Unit Type (fallback): ${lead.bcn_unit_type_preferred} -> ${mappedUnitType}`);
        }
      }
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

    // Debug logging for stage assignment
    if (route.city === "BCN") {
      log.info(`[STAGE DEBUG] BCN deal stage assignment:`, {
        email: lead.email,
        routeStageId: route.stageId,
        dealstage: dealProps.dealstage,
        envVar: process.env.BCN_STAGE_FORM_SUBMITTED,
        expectedStage: "720711125"
      });
    }

    // Get property details from property ID lookup
    // Real FTP data provides propertyId (not propertyReference)
    const propertyDetails = getPropertyDetails(lead.propertyId || lead.propertyReference, route.city);

    // Barcelona-specific deal properties
    if (route.city === "BCN") {
      log.info(`[BCN DEBUG] Processing deal for ${lead.email}`);
      log.info(`[BCN DEBUG] PropertyId: ${lead.propertyId}, PropertyReference: ${lead.propertyReference}`);
      log.info(`[BCN DEBUG] PropertyDetails found:`, propertyDetails);
      
      // Set deal city to Barcelona
      dealProps.city = "Barcelona";
      log.info(`[BCN DEBUG] Set deal city to Barcelona`);
      
      // Note: Community Preference and Unit Type are set on CONTACT level, not deal level
      log.info(`[BCN DEBUG] BCN deal created - Community/Unit Type properties are set on contact`);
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
