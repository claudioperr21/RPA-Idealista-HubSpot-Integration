const { ensureContactProps, ensureDealProps, ensureBcnProps, ensureBuildingOfInterestBcn } = require("../utils/hubspotSchema");

(async () => {
  // Check required environment variables
  const must = [
    "OWNER_JAIME_ID", "OWNER_GABY_ID",
    "MADRID_PIPELINE_ID", "MADRID_STAGE_FORM_SUBMITTED",
    "BCN_PIPELINE_ID", "BCN_STAGE_ENQUIRE",
    "ILC_MADRID", "ILC_BARCELONA"
  ];

  for (const k of must) {
    if (!process.env[k]) {
      throw new Error(`Missing required environment variable: ${k}`);
    }
  }
  console.log("✅ Owners & pipeline/stage envs present.");

  // Validate HubSpot properties
  await ensureContactProps();
  await ensureDealProps();
  await ensureBcnProps();
  await ensureBuildingOfInterestBcn();   // NEW
  console.log("✅ HubSpot properties present (core + BCN set).");
  console.log("✅ BCN Building of Interest property verified.");
})().catch(err => {
  console.error("❌ Preflight failed:", err.message);
  process.exit(1);
});
