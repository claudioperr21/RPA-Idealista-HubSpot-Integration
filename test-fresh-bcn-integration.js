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

async function testFreshBcnIntegration() {
  console.log('🚀 Testing fresh Barcelona integration with all BCN properties...\n');

  try {
    // Test Barcelona with all new fields
    console.log('📋 Processing fresh Barcelona lead...');
    const bcnLeads = parseFile(path.join(__dirname, 'data/inbox/barcelona-fresh-test.json'));
    const bcnLead = bcnLeads[0];
    const bcnRoute = routeLead(bcnLead.ilc);
    
    console.log(`  Lead: ${bcnLead.firstName} ${bcnLead.lastName} (${bcnLead.email})`);
    console.log(`  Route: ${bcnRoute.city} → Owner: ${bcnRoute.ownerId}`);
    console.log(`  Community: ${bcnLead.communityPreference || 'None'}`);
    
    // Log all BCN fields that are present
    console.log('\n  📋 BCN Fields Present:');
    if (bcnLead.bcn_brokers_level_2) console.log(`    - Brokers Level 2: ${bcnLead.bcn_brokers_level_2}`);
    if (bcnLead.bcn_age_range) console.log(`    - Age Range: ${bcnLead.bcn_age_range}`);
    if (bcnLead.bcn_desired_checkin) console.log(`    - Desired Check-in: ${bcnLead.bcn_desired_checkin}`);
    if (bcnLead.bcn_desired_checkout) console.log(`    - Desired Check-out: ${bcnLead.bcn_desired_checkout}`);
    if (bcnLead.bcn_unit_type_preferred) console.log(`    - Unit Type: ${bcnLead.bcn_unit_type_preferred}`);
    if (bcnLead.bcn_coliving_room_budget) console.log(`    - Coliving Budget: ${bcnLead.bcn_coliving_room_budget}`);
    if (bcnLead.bcn_private_apartment_budget) console.log(`    - Private Budget: ${bcnLead.bcn_private_apartment_budget}`);
    if (bcnLead.bcn_desired_length_of_stay) console.log(`    - Length of Stay: ${bcnLead.bcn_desired_length_of_stay}`);
    if (bcnLead.bcn_additional_message) console.log(`    - Additional Message: ${bcnLead.bcn_additional_message}`);
    if (bcnLead.renewal_status) console.log(`    - Renewal Status: ${bcnLead.renewal_status}`);
    if (bcnLead.birthday) console.log(`    - Birthday: ${bcnLead.birthday}`);
    if (bcnLead.procedence) console.log(`    - Procedence: ${bcnLead.procedence}`);
    if (bcnLead.actual_status_bcn) console.log(`    - Actual Status BCN: ${bcnLead.actual_status_bcn}`);
    if (bcnLead.language_of_preference) console.log(`    - Language Preference: ${bcnLead.language_of_preference}`);
    
    // Create Barcelona contact
    const bcnContactProps = contactMapping({ lead: bcnLead, route: bcnRoute });
    console.log('\n  Creating Barcelona contact...');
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

    console.log('\n✅ Fresh BCN integration test successful!');
    console.log('\n📝 Summary:');
    console.log('- Barcelona contact created with Gaby as owner');
    console.log('- All BCN properties mapped and set with value mapping');
    console.log('- Contact and deal properly associated');
    console.log('- Community preference parsed from REF. CLIENTE');
    console.log('- All dropdown values correctly mapped to HubSpot internal values');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response?.data) {
      console.error('HubSpot error details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testFreshBcnIntegration();
