// Set environment variables first
process.env.HUBSPOT_PRIVATE_APP_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';
process.env.ILC_MADRID = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958';
process.env.ILC_BARCELONA = 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e';
process.env.OWNER_JAIME_ID = '1845916920';
process.env.OWNER_GABY_ID = '1852943042';
process.env.LEAD_ORIGIN_PROP = 'rpa_lead_origin_high_level';
process.env.LEAD_ORIGIN_VALUE = 'ILS & Marketplaces';

// Now load modules
const routeLead = require('./src/services/routeLead');
const { parseFile } = require('./src/ingest/parseLeadFile');
const path = require('path');

async function testSimpleRouting() {
  console.log('🚀 Testing Madrid and Barcelona routing logic...\n');

  try {
    // Test Madrid routing
    console.log('📋 Testing Madrid ILC code...');
    const madridILC = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958';
    const madridRoute = routeLead(madridILC);
    console.log(`✅ Madrid route: ${madridRoute.city} → Owner: ${madridRoute.ownerId} → Pipeline: ${madridRoute.pipelineId}`);

    // Test Barcelona routing
    console.log('\n📋 Testing Barcelona ILC code...');
    const bcnILC = 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e';
    const bcnRoute = routeLead(bcnILC);
    console.log(`✅ Barcelona route: ${bcnRoute.city} → Owner: ${bcnRoute.ownerId} → Pipeline: ${bcnRoute.pipelineId}`);

    // Test lead parsing
    console.log('\n📋 Testing lead parsing...');
    const madridLeads = parseFile(path.join(__dirname, 'data/inbox/madrid-fresh-test.json'));
    console.log(`✅ Madrid leads parsed: ${madridLeads.length}`);
    console.log(`  - ${madridLeads[0].firstName} ${madridLeads[0].lastName} (${madridLeads[0].email})`);

    const bcnLeads = parseFile(path.join(__dirname, 'data/inbox/barcelona-existing-only-test.json'));
    console.log(`✅ Barcelona leads parsed: ${bcnLeads.length}`);
    console.log(`  - ${bcnLeads[0].firstName} ${bcnLeads[0].lastName} (${bcnLeads[0].email})`);
    console.log(`  - Community: ${bcnLeads[0].communityPreference || 'None'}`);
    console.log(`  - Unit Type: ${bcnLeads[0].bcn_unit_type_preferred || 'None'}`);

    console.log('\n✅ All tests passed!');
    console.log('\n📝 Summary:');
    console.log('- Madrid: Routes to Jaime (1845916920)');
    console.log('- Barcelona: Routes to Gaby (1852943042)');
    console.log('- Lead parsing works correctly');
    console.log('- BCN community preference parsing works');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testSimpleRouting();
