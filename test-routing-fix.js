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

async function testRoutingFix() {
  console.log('🚀 Testing routing fix for correct pipeline/stage assignment...\n');

  try {
    // Test Barcelona routing
    console.log('📋 Testing Barcelona routing...');
    const bcnLeads = parseFile(path.join(__dirname, 'data/inbox/barcelona-owner-test.json'));
    const bcnLead = bcnLeads[0];
    const bcnRoute = routeLead(bcnLead.ilc);
    
    console.log(`  Lead: ${bcnLead.firstName} ${bcnLead.lastName} (${bcnLead.email})`);
    console.log(`  Route: ${bcnRoute.city} → Owner: ${bcnRoute.ownerId} (Gaby: 1852943042)`);
    console.log(`  Pipeline: ${bcnRoute.pipelineId} (should be 425065937)`);
    console.log(`  Stage: ${bcnRoute.stageId} (should be 652983765)`);
    console.log(`  Entry Point: ${bcnRoute.entryPoint}`);
    
    // Verify routing
    if (bcnRoute.ownerId !== '1852943042') {
      throw new Error(`Barcelona owner mismatch: expected 1852943042, got ${bcnRoute.ownerId}`);
    }
    if (bcnRoute.city !== 'BCN') {
      throw new Error(`Barcelona city mismatch: expected BCN, got ${bcnRoute.city}`);
    }
    if (bcnRoute.pipelineId !== '425065937') {
      throw new Error(`Barcelona pipeline mismatch: expected 425065937, got ${bcnRoute.pipelineId}`);
    }
    if (bcnRoute.stageId !== '652983765') {
      throw new Error(`Barcelona stage mismatch: expected 652983765, got ${bcnRoute.stageId}`);
    }
    
    console.log('  ✅ Barcelona routing verified correctly');
    
    // Create Barcelona contact and deal with correct pipeline/stage
    const bcnContactProps = contactMapping({ lead: bcnLead, route: bcnRoute });
    console.log('  Creating Barcelona contact...');
    const bcnContact = await upsertContact(bcnContactProps.properties);
    console.log(`  ✅ Barcelona contact created: ${bcnContact.id}`);
    
    const bcnDealProps = dealMapping({ lead: bcnLead, route: bcnRoute });
    console.log('  Creating Barcelona deal with correct pipeline/stage...');
    const bcnDeal = await createDeal(bcnDealProps.properties);
    console.log(`  ✅ Barcelona deal created: ${bcnDeal.id}`);
    
    // Associate Barcelona contact to deal
    console.log('  Associating Barcelona contact to deal...');
    await associateDealToContact(bcnDeal.id, bcnContact.id);
    console.log('  ✅ Barcelona contact associated to deal');

    console.log('\n✅ Routing fix test successful!');
    console.log('\n📝 Summary:');
    console.log('- Barcelona contact created with Gaby as owner (1852943042)');
    console.log('- Barcelona deal created with correct pipeline (425065937) and stage (652983765)');
    console.log('- No more routing to Madrid pipeline/stage for Barcelona leads');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response?.data) {
      console.error('HubSpot error details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testRoutingFix();
