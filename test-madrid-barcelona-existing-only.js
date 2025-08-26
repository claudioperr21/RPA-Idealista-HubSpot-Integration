const routeLead = require('./src/services/routeLead');
const { parseFile } = require('./src/ingest/parseLeadFile');
const path = require('path');

// Set environment variables before requiring modules
process.env.HUBSPOT_PRIVATE_APP_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';
process.env.ILC_MADRID = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958';
process.env.ILC_BARCELONA = 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e';
process.env.OWNER_JAIME_ID = '1845916920';
process.env.OWNER_GABY_ID = '1852943042';
process.env.LEAD_ORIGIN_PROP = 'rpa_lead_origin_high_level';
process.env.LEAD_ORIGIN_VALUE = 'ILS & Marketplaces';

async function testMadridBarcelonaExistingOnly() {
  console.log('🚀 Testing Madrid and Barcelona with existing properties only...\n');

  try {
    // Test Madrid
    console.log('📋 Processing Madrid lead...');
    const madridLeads = parseFile(path.join(__dirname, 'data/inbox/madrid-fresh-test.json'));
    console.log(`Found ${madridLeads.length} Madrid lead(s)`);
    
    for (const lead of madridLeads) {
      console.log(`  - ${lead.firstName} ${lead.lastName} (${lead.email})`);
      const route = await routeLead(lead.ilc);
      console.log(`    Route: ${route.city} → Owner: ${route.ownerId} → Pipeline: ${route.pipelineId}`);
    }

    // Test Barcelona (existing properties only)
    console.log('\n📋 Processing Barcelona lead (existing properties only)...');
    const bcnLeads = parseFile(path.join(__dirname, 'data/inbox/barcelona-existing-only-test.json'));
    console.log(`Found ${bcnLeads.length} Barcelona lead(s)`);
    
    for (const lead of bcnLeads) {
      console.log(`  - ${lead.firstName} ${lead.lastName} (${lead.email})`);
      console.log(`    Community: ${lead.communityPreference || 'None'}`);
      console.log(`    Unit Type: ${lead.bcn_unit_type_preferred || 'None'}`);
      console.log(`    Coliving Budget: ${lead.bcn_coliving_room_budget || 'None'}`);
      console.log(`    Apartment Type: ${lead.bcn_type_of_apartment || 'None'}`);
      console.log(`    Private Budget: ${lead.bcn_private_apartment_budget || 'None'}`);
      
      const route = await routeLead(lead.ilc);
      console.log(`    Route: ${route.city} → Owner: ${route.ownerId} → Pipeline: ${route.pipelineId}`);
    }

    console.log('\n✅ Test completed successfully!');
    console.log('\n📝 Summary:');
    console.log('- Madrid: Should route to Jaime and Madrid pipeline');
    console.log('- Barcelona: Should route to Gaby and Barcelona pipeline');
    console.log('- Barcelona includes only existing BCN properties to avoid 400 errors');
    console.log('- Missing BCN properties: brokers_level_2, age_range, checkin/checkout dates, length_of_stay, additional_message');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response?.data) {
      console.error('HubSpot error details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testMadridBarcelonaExistingOnly();
