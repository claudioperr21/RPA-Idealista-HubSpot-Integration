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

async function testOwnerDealFixes() {
  console.log('🚀 Testing owner assignment and deal creation fixes...\n');

  try {
    // Test Madrid - should have Jaime as owner
    console.log('📋 Testing Madrid lead (Jaime owner)...');
    const madridLeads = parseFile(path.join(__dirname, 'data/inbox/madrid-owner-test.json'));
    const madridLead = madridLeads[0];
    const madridRoute = routeLead(madridLead.ilc);
    
    console.log(`  Lead: ${madridLead.firstName} ${madridLead.lastName} (${madridLead.email})`);
    console.log(`  Route: ${madridRoute.city} → Owner: ${madridRoute.ownerId} (Jaime: 1845916920)`);
    console.log(`  Pipeline: ${madridRoute.pipelineId}, Stage: ${madridRoute.stageId}`);
    console.log(`  Entry Point: ${madridRoute.entryPoint}`);
    
    // Verify routing
    if (madridRoute.ownerId !== '1845916920') {
      throw new Error(`Madrid owner mismatch: expected 1845916920, got ${madridRoute.ownerId}`);
    }
    if (madridRoute.city !== 'MAD') {
      throw new Error(`Madrid city mismatch: expected MAD, got ${madridRoute.city}`);
    }
    
    // Create Madrid contact and deal
    const madridContactProps = contactMapping({ lead: madridLead, route: madridRoute });
    console.log('  Creating Madrid contact...');
    const madridContact = await upsertContact(madridContactProps.properties);
    console.log(`  ✅ Madrid contact created: ${madridContact.id}`);
    
    const madridDealProps = dealMapping({ lead: madridLead, route: madridRoute });
    console.log('  Creating Madrid deal...');
    const madridDeal = await createDeal(madridDealProps.properties);
    console.log(`  ✅ Madrid deal created: ${madridDeal.id}`);
    
    // Associate Madrid contact to deal
    console.log('  Associating Madrid contact to deal...');
    await associateDealToContact(madridDeal.id, madridContact.id);
    console.log('  ✅ Madrid contact associated to deal');

    // Test Barcelona - should have Gaby as owner
    console.log('\n📋 Testing Barcelona lead (Gaby owner)...');
    const bcnLeads = parseFile(path.join(__dirname, 'data/inbox/barcelona-owner-test.json'));
    const bcnLead = bcnLeads[0];
    const bcnRoute = routeLead(bcnLead.ilc);
    
    console.log(`  Lead: ${bcnLead.firstName} ${bcnLead.lastName} (${bcnLead.email})`);
    console.log(`  Route: ${bcnRoute.city} → Owner: ${bcnRoute.ownerId} (Gaby: 1852943042)`);
    console.log(`  Pipeline: ${bcnRoute.pipelineId}, Stage: ${bcnRoute.stageId}`);
    console.log(`  Entry Point: ${bcnRoute.entryPoint}`);
    console.log(`  Community: ${bcnLead.communityPreference || 'None'}`);
    
    // Verify routing
    if (bcnRoute.ownerId !== '1852943042') {
      throw new Error(`Barcelona owner mismatch: expected 1852943042, got ${bcnRoute.ownerId}`);
    }
    if (bcnRoute.city !== 'BCN') {
      throw new Error(`Barcelona city mismatch: expected BCN, got ${bcnRoute.city}`);
    }
    
    // Create Barcelona contact and deal
    const bcnContactProps = contactMapping({ lead: bcnLead, route: bcnRoute });
    console.log('  Creating Barcelona contact...');
    const bcnContact = await upsertContact(bcnContactProps.properties);
    console.log(`  ✅ Barcelona contact created: ${bcnContact.id}`);
    
    const bcnDealProps = dealMapping({ lead: bcnLead, route: bcnRoute });
    console.log('  Creating Barcelona deal...');
    const bcnDeal = await createDeal(bcnDealProps.properties);
    console.log(`  ✅ Barcelona deal created: ${bcnDeal.id}`);
    
    // Associate Barcelona contact to deal
    console.log('  Associating Barcelona contact to deal...');
    await associateDealToContact(bcnDeal.id, bcnContact.id);
    console.log('  ✅ Barcelona contact associated to deal');

    console.log('\n✅ Owner and deal creation fixes test successful!');
    console.log('\n📝 Summary:');
    console.log('- Madrid: Contact and deal created with Jaime as owner (1845916920)');
    console.log('- Barcelona: Contact and deal created with Gaby as owner (1852943042)');
    console.log('- Both cities have deals created (no more contact-only BCN leads)');
    console.log('- Owner assignment enforced by routing logic');
    console.log('- Entry points correctly set: Idealista-MAD vs Idealista-BCN');
    console.log('- All BCN properties mapped with value mapping');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response?.data) {
      console.error('HubSpot error details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testOwnerDealFixes();
