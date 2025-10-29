module.exports = function routeLead(ilcRaw) {
  // Load environment variables dynamically to ensure they're available
  const MAD_ILC = (process.env.ILC_MADRID || "").trim().toLowerCase();
  const BCN_ILC = (process.env.ILC_BARCELONA || "").trim().toLowerCase();
  
  const ilc = (ilcRaw || "").trim().toLowerCase();

  if (ilc === BCN_ILC) {
    // Force BCN deals to always go to Form Submitted stage
    // This ensures consistency regardless of environment variable issues
    const formSubmittedStageId = '720711125'; // Form Submitted stage ID (corrected)
    
    return {
      city: "BCN",
      ownerId: process.env.OWNER_GABY_ID,                  // Contact & Deal owner
      pipelineId: process.env.BCN_PIPELINE_ID,
      stageId: formSubmittedStageId, // Always use Form Submitted stage
      entryPoint: "Idealista-BCN"
    };
  }
  if (ilc === MAD_ILC) {
    return {
      city: "MAD",
      ownerId: process.env.OWNER_JAIME_ID,                 // Contact & Deal owner
      pipelineId: process.env.MADRID_PIPELINE_ID,
      stageId: process.env.MADRID_STAGE_FORM_SUBMITTED,
      entryPoint: "Idealista"
    };
  }

  throw new Error(`Unknown ILC for routing: ${ilcRaw}`);
};
