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
process.env.BCN_PIPELINE_ID = '569310661';
process.env.BCN_STAGE_ENQUIRE = '850626548';

// Now load modules
const routeLead = require('./src/services/routeLead');
const { parseFile } = require('./src/ingest/parseLeadFile');
const { upsertContact, createDeal, associateDealToContact } = require('./src/clients/hubspotClient');
const { contact: contactMapping, deal: dealMapping } = require('./src/config/mapping');
const path = require('path');

async function testCompleteIntegration() {
  console.log('🚀 Testing complete Madrid and Barcelona integration...\n');

  try {
    // Test Madrid
    console.log('📋 Processing Madrid lead...');
    const madridLeads = parseFile(path.join(__dirname, 'data/inbox/madrid-final-test.json'));
    const madridLead = madridLeads[0];
    const madridRoute = routeLead(madridLead.ilc);
    
    console.log(`  Lead: ${madridLead.firstName} ${madridLead.lastName} (${madridLead.email})`);
    console.log(`  Route: ${madridRoute.city} → Owner: ${madridRoute.ownerId}`);
    
    // Create Madrid contact
    const madridContactProps = contactMapping({ lead: madridLead, route: madridRoute });
    console.log('  Creating Madrid contact...');
    const madridContact = await upsertContact(madridContactProps.properties);
    console.log(`  ✅ Madrid contact created: ${madridContact.id}`);
    
    // Create Madrid deal
    const madridDealProps = dealMapping({ lead: madridLead, route: madridRoute });
    console.log('  Creating Madrid deal...');
    const madridDeal = await createDeal(madridDealProps.properties);
    console.log(`  ✅ Madrid deal created: ${madridDeal.id}`);
    
    // Associate Madrid contact to deal
    console.log('  Associating Madrid contact to deal...');
    await associateDealToContact(madridDeal.id, madridContact.id);
    console.log('  ✅ Madrid contact associated to deal');

    // Test Barcelona (existing properties only)
    console.log('\n📋 Processing Barcelona lead...');
    const bcnLeads = parseFile(path.join(__dirname, 'data/inbox/barcelona-final-test.json'));
    const bcnLead = bcnLeads[0];
    const bcnRoute = routeLead(bcnLead.ilc);
    
    console.log(`  Lead: ${bcnLead.firstName} ${bcnLead.lastName} (${bcnLead.email})`);
    console.log(`  Route: ${bcnRoute.city} → Owner: ${bcnRoute.ownerId}`);
    console.log(`  Community: ${bcnLead.communityPreference || 'None'}`);
    console.log(`  Unit Type: ${bcnLead.bcn_unit_type_preferred || 'None'}`);
    
    // Create Barcelona contact
    const bcnContactProps = contactMapping({ lead: bcnLead, route: bcnRoute });
    console.log('  Creating Barcelona contact...');
    const bcnContact = await upsertContact(bcnContactProps.properties);
    console.log(`  ✅ Barcelona contact created: ${bcnContact.id}`);
    
    // Create Barcelona deal
    const bcnDealProps = dealMapping({ lead: bcnLead, route: bcnRoute });
    console.log('  Creating Barcelona deal...');
    const bcnDeal = await createDeal(bcnDealProps.properties);
    console.log(`  ✅ Barcelona deal created: ${bcnDeal.id}`);
    
    // Associate Barcelona contact to deal
    console.log('  Associating Barcelona contact to deal...');
    await associateDealToContact(bcnDeal.id, bcnContact.id);
    console.log('  ✅ Barcelona contact associated to deal');

    console.log('\n✅ Complete integration test successful!');
    console.log('\n📝 Summary:');
    console.log('- Madrid: Contact and deal created with Jaime as owner');
    console.log('- Barcelona: Contact and deal created with Gaby as owner');
    console.log('- BCN contact includes community preference and existing BCN fields');
    console.log('- All contacts and deals properly associated');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response?.data) {
      console.error('HubSpot error details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testCompleteIntegration();
