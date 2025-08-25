const { ensureContactProps } = require("../utils/hubspotSchema");

(async () => {
  await ensureContactProps();
  console.log("✅ HubSpot contact properties present.");
})().catch(err => {
  console.error("❌ Preflight failed:", err.message);
  process.exit(1);
});
