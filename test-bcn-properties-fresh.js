// Set environment variables first
process.env.HUBSPOT_PRIVATE_APP_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';
process.env.ILC_MADRID = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958';
process.env.ILC_BARCELONA = 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e';
process.env.OWNER_JAIME_ID = '1845916920';
process.env.OWNER_GABY_ID = '1852943042';
process.env.LEAD_ORIGIN_PROP = 'rpa_lead_origin_high_level';
process.env.LEAD_ORIGIN_VALUE = 'ILS & Marketplaces';
process.env.MADRID_PIPELINE_ID = '569310661';
process.env.MADRID_STAGE_FORM_SUBMITTED = '850626548';
process.env.BCN_PIPELINE_ID = '425065937';
process.env.BCN_STAGE_ENQUIRE = '720711125';

// Now load modules
const routeLead = require('./src/services/routeLead');
const { parseFile } = require('./src/ingest/parseLeadFile');
const { upsertContact, createDeal, associateDealToContact } = require('./src/clients/hubspotClient');
const { contact: contactMapping, deal: dealMapping } = require('./src/config/mapping');
const path = require('path');

async function testBcnPropertiesFresh() {
  console.log('🚀 Testing Barcelona Boutique Info properties with fresh contact...\n');

  try {
    // Parse the Barcelona test file
    console.log('📋 Parsing Barcelona test file...');
    const bcnLeads = parseFile(path.join(__dirname, 'data/inbox/barcelona-bcn-test.json'));
    const bcnLead = bcnLeads[0];
    
    console.log(`  Lead: ${bcnLead.firstName} ${bcnLead.lastName} (${bcnLead.email})`);
    console.log(`  Community: ${bcnLead.communityPreference || 'None'}`);
    
    // Route the lead
    const bcnRoute = routeLead(bcnLead.ilc);
    console.log(`  Route: ${bcnRoute.city} → Owner: ${bcnRoute.ownerId}`);
    console.log(`  Pipeline: ${bcnRoute.pipelineId}, Stage: ${bcnRoute.stageId}`);

    // Create Barcelona contact with all BCN properties
    const bcnContactProps = contactMapping({ lead: bcnLead, route: bcnRoute });
    console.log('\n📋 Creating Barcelona contact with BCN properties...');
    const bcnContact = await upsertContact(bcnContactProps.properties);
    console.log(`  ✅ Barcelona contact created: ${bcnContact.id}`);
    
    // Create Barcelona deal
    const bcnDealProps = dealMapping({ lead: bcnLead, route: bcnRoute });
    console.log('  Creating Barcelona deal...');
    const bcnDeal = await createDeal(bcnDealProps.properties);
    console.log(`  ✅ Barcelona deal created: ${bcnDeal.id}`);
    
    // Associate contact to deal
    console.log('  Associating contact to deal...');
    await associateDealToContact(bcnDeal.id, bcnContact.id);
    console.log('  ✅ Contact associated to deal');

    console.log('\n✅ Barcelona Boutique Info properties test successful!');
    console.log('\n📝 Summary:');
    console.log(`- Contact ID: ${bcnContact.id}`);
    console.log(`- Deal ID: ${bcnDeal.id}`);
    console.log('- All 19 Barcelona Boutique Info properties should be set');
    console.log('- Check HubSpot contact to verify BCN properties are visible');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response?.data) {
      console.error('HubSpot error details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testBcnPropertiesFresh();
