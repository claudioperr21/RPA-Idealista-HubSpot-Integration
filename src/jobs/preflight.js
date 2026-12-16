const { ensureContactProps, ensureDealProps, ensureBcnProps, ensureBuildingOfInterestBcn } = require("../utils/hubspotSchema");
const { getSupabase } = require('../clients/supabaseClient');

(async () => {
  // Check required environment variables
  const must = [
    "OWNER_JAIME_ID", "OWNER_GABY_ID",
    "MADRID_PIPELINE_ID", "MADRID_STAGE_FORM_SUBMITTED",
    "BCN_PIPELINE_ID", "BCN_STAGE_FORM_SUBMITTED",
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

  // Check Supabase connectivity
  async function checkSupabase() {
    const sb = getSupabase();
    const { error } = await sb.from('runs').select('id').limit(1);
    if (error) throw error;
    const { error: batchError } = await sb.from('hubspot_batches').select('id').limit(1);
    if (batchError) throw batchError;
    const { error: dealError } = await sb.from('hubspot_deals').select('id').limit(1);
    if (dealError) throw dealError;
    console.log('✅ Supabase reachable (runs, hubspot_batches, hubspot_deals)');
  }
  await checkSupabase();
})().catch(err => {
  console.error("❌ Preflight failed:", err.message);
  process.exit(1);
});
