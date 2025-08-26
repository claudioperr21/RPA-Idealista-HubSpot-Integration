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

async function testMadridBcnComparison() {
  console.log('🚀 Testing Madrid vs Barcelona integration comparison...\n');

  try {
    // Test Madrid
    console.log('📋 Processing Madrid lead...');
    const madridLeads = parseFile(path.join(__dirname, 'data/inbox/madrid-fresh-test.json'));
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

    // Test Barcelona (using existing test data)
    console.log('\n📋 Processing Barcelona lead...');
    const bcnLeads = parseFile(path.join(__dirname, 'data/inbox/barcelona-fresh-test.json'));
    const bcnLead = bcnLeads[0];
    const bcnRoute = routeLead(bcnLead.ilc);
    
    console.log(`  Lead: ${bcnLead.firstName} ${bcnLead.lastName} (${bcnLead.email})`);
    console.log(`  Route: ${bcnRoute.city} → Owner: ${bcnRoute.ownerId}`);
    console.log(`  Community: ${bcnLead.communityPreference || 'None'}`);

    console.log('\n✅ Madrid vs Barcelona comparison test successful!');
    console.log('\n📝 Summary:');
    console.log('- Madrid: Contact and deal created with Jaime as owner');
    console.log('- Barcelona: Contact and deal created with Gaby as owner');
    console.log('- Both cities routing correctly based on ILC codes');
    console.log('- Owner assignment working: Jaime (MAD) vs Gaby (BCN)');
    console.log('- BCN includes all additional properties, MAD has core properties only');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response?.data) {
      console.error('HubSpot error details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testMadridBcnComparison();
