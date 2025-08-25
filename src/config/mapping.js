// Maps normalized lead -> HubSpot object payloads
module.exports = {
  contact: ({ lead, route }) => {
    const props = {
      email: lead.email,
      firstname: lead.firstName,
      lastname: lead.lastName,
      phone: lead.phoneFull,
      rpa_mark_as_marketing: "true" // (1)
    };

    if (route.city === "BCN") {
      props["bcn__lead_source"] = "Marketplace";                 // (2)
      props["bcn_marketplace_level_2"] = "Idealista";            // (3)
      props["bcn__fecha_de_contacto__manual_"] = lead.leadDateISO; // (4)
    }

    // Optional helpers
    props["lead_origin___high_level_"] = "ILS & Marketplaces";
    props["ya_estaba_en_el_crm_"] = "No";
    props["entry_point"] = route.city === "BCN" ? "Idealista-BCN" : "Idealista-MAD";

    return { properties: props };
  },

  deal: ({ lead, route }) => ({
    properties: {
      dealname: `Enquiry – ${lead.fullName}`,
      pipeline: route.pipelineId,
      dealstage: route.stageId,
      hubspot_owner_id: route.ownerId,
      closedate: lead.leadDateISO, // or check-in if available
      hs_deal_stage_probability: "0.1",
      amount: lead.amount ?? null,
      entry_point: route.city === "BCN" ? "Idealista-BCN" : "Idealista-MAD"
    }
  })
};
