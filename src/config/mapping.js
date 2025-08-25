// Maps normalized lead -> HubSpot object payloads
module.exports = {
  contact: ({ lead, route }) => {
    const props = {
      email: lead.email,
      firstname: lead.firstName,
      lastname: lead.lastName,
      phone: lead.phoneFull,
      // single marketing trigger you'll use in your workflow
      rpa_mark_as_marketing: "true"
    };

    // BCN analytics properties (safe to set for BCN only)
    if (route.city === "BCN") {
      props["bcn__lead_source"] = "Marketplace";
      props["platform_level_2__marketplaces___bcn_boutique_"] = "Idealista";
      props["bcn__fecha_de_contacto__manual_"] = lead.leadDateISO;
      props["entry_point"] = "Idealista-BCN";
    }

    // Generic optional props
    props["lead_origin___high_level_"] = "ILS & Marketplaces";
    props["ya_estaba_en_el_crm_"] = "No";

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
