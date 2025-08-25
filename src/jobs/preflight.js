const { ensureContactProps, ensureDealProps } = require("../utils/hubspotSchema");

(async () => {
  await ensureContactProps();
  await ensureDealProps(); // NEW
  console.log("✅ HubSpot contact & deal properties present (including Idealista option).");
})().catch(err => {
  console.error("❌ Preflight failed:", err.message);
  process.exit(1);
});
