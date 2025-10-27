// Load environment variables
require('dotenv').config();

console.log('🔍 Checking environment variables for routing...\n');

console.log('ILC Codes:');
console.log(`  ILC_MADRID: "${process.env.ILC_MADRID}"`);
console.log(`  ILC_BARCELONA: "${process.env.ILC_BARCELONA}"`);

console.log('\nOwners:');
console.log(`  OWNER_JAIME_ID: "${process.env.OWNER_JAIME_ID}"`);
console.log(`  OWNER_GABY_ID: "${process.env.OWNER_GABY_ID}"`);

console.log('\nMadrid Pipeline/Stage:');
console.log(`  MADRID_PIPELINE_ID: "${process.env.MADRID_PIPELINE_ID}"`);
console.log(`  MADRID_STAGE_FORM_SUBMITTED: "${process.env.MADRID_STAGE_FORM_SUBMITTED}"`);

console.log('\nBarcelona Pipeline/Stage:');
console.log(`  BCN_PIPELINE_ID: "${process.env.BCN_PIPELINE_ID}"`);
console.log(`  BCN_STAGE_FORM_SUBMITTED: "${process.env.BCN_STAGE_FORM_SUBMITTED}"`);

console.log('\n🔍 Testing routing logic...');

const MAD_ILC = (process.env.ILC_MADRID || "").trim().toLowerCase();
const BCN_ILC = (process.env.ILC_BARCELONA || "").trim().toLowerCase();

console.log(`\nNormalized ILC codes:`);
console.log(`  MAD_ILC: "${MAD_ILC}"`);
console.log(`  BCN_ILC: "${BCN_ILC}"`);

// Test with the Barcelona ILC from the test file
const testBcnIlc = "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e";
const normalizedTestIlc = testBcnIlc.trim().toLowerCase();

console.log(`\nTest Barcelona ILC: "${testBcnIlc}"`);
console.log(`Normalized test ILC: "${normalizedTestIlc}"`);
console.log(`Matches BCN_ILC? ${normalizedTestIlc === BCN_ILC}`);

if (normalizedTestIlc === BCN_ILC) {
  console.log('✅ Should route to Barcelona');
  console.log(`  Owner: ${process.env.OWNER_GABY_ID}`);
  console.log(`  Pipeline: ${process.env.BCN_PIPELINE_ID}`);
  console.log(`  Stage: ${process.env.BCN_STAGE_FORM_SUBMITTED}`);
} else if (normalizedTestIlc === MAD_ILC) {
  console.log('❌ Routing to Madrid instead of Barcelona!');
  console.log(`  Owner: ${process.env.OWNER_JAIME_ID}`);
  console.log(`  Pipeline: ${process.env.MADRID_PIPELINE_ID}`);
  console.log(`  Stage: ${process.env.MADRID_STAGE_FORM_SUBMITTED}`);
} else {
  console.log('❌ Unknown ILC - will throw error');
}
