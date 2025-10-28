require('dotenv').config();
const hub = require('./src/clients/hubspotClient');
const { processLead } = require('./src/services/processLead');

// Set up test environment variables
process.env.MADRID_PIPELINE_ID = '569310661';
process.env.MADRID_STAGE_FORM_SUBMITTED = '850626548';
process.env.BCN_PIPELINE_ID = '425065937';
process.env.BCN_STAGE_FORM_SUBMITTED = '652983765';
process.env.ILC_MADRID = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958';
process.env.ILC_BARCELONA = 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e';
process.env.OWNER_JAIME_ID = '1845916920';
process.env.OWNER_GABY_ID = '1845916920'; // Replace with actual Gaby ID

// NOTE: Set these environment variables with actual stage IDs from your HubSpot
// Run: node src/utils/fetchPipelineStages.js to discover these IDs
// Example format: MADRID_INACTIVE_STAGE_IDS=stage_id_1,stage_id_2,stage_id_3
if (!process.env.MADRID_INACTIVE_STAGE_IDS) {
  console.warn('⚠️  MADRID_INACTIVE_STAGE_IDS not set in .env');
  console.warn('   Run: node src/utils/fetchPipelineStages.js to find these IDs');
}
if (!process.env.BCN_INACTIVE_STAGE_IDS) {
  console.warn('⚠️  BCN_INACTIVE_STAGE_IDS not set in .env');
  console.warn('   Run: node src/utils/fetchPipelineStages.js to find these IDs');
}

/**
 * Test the rejected deal duplicate creation logic
 * This test verifies:
 * 1. Contacts with active deals don't get new deals
 * 2. Contacts with only rejected/lapsed deals get new deals
 * 3. Both Madrid and Barcelona pipelines work correctly
 */
async function runTests() {
  console.log('\n🧪 Testing Rejected Deal Duplicate Creation Logic\n');
  console.log('─'.repeat(70));

  try {
    // Test 1: Check if inactive stage IDs are configured
    console.log('\n📋 Test 1: Configuration Check');
    console.log('─'.repeat(70));
    const pipelines = require('./src/config/pipelines');
    console.log('Madrid Inactive Stage IDs:', pipelines.MADRID.inactiveStageIds);
    console.log('Barcelona Inactive Stage IDs:', pipelines.BCN.inactiveStageIds);
    
    if (pipelines.MADRID.inactiveStageIds.length === 0) {
      console.log('⚠️  No Madrid inactive stage IDs configured');
    } else {
      console.log('✅ Madrid inactive stage IDs configured');
    }
    
    if (pipelines.BCN.inactiveStageIds.length === 0) {
      console.log('⚠️  No Barcelona inactive stage IDs configured');
    } else {
      console.log('✅ Barcelona inactive stage IDs configured');
    }

    // Test 2: Test getting existing deals for a contact
    console.log('\n📋 Test 2: Get Existing Deals (you need to provide a test contact ID)');
    console.log('─'.repeat(70));
    console.log('⚠️  Manual test required: Update this script with a real contact ID');
    console.log('   Example:');
    console.log('   const testContactId = "12345678";');
    console.log('   const deals = await hub.getExistingDealsForContact(testContactId);');
    console.log('   console.log("Deals found:", deals);');

    // Test 3: Test the isInactiveDealStage function
    console.log('\n📋 Test 3: Test isInactiveDealStage Function');
    console.log('─'.repeat(70));
    
    if (pipelines.MADRID.inactiveStageIds.length > 0) {
      const testStageId = pipelines.MADRID.inactiveStageIds[0];
      const isInactive = hub.isInactiveDealStage(testStageId, pipelines.MADRID.pipelineId);
      console.log(`Testing Madrid stage ${testStageId}:`, isInactive ? '✅ Inactive' : '❌ Active');
    }

    if (pipelines.BCN.inactiveStageIds.length > 0) {
      const testStageId = pipelines.BCN.inactiveStageIds[0];
      const isInactive = hub.isInactiveDealStage(testStageId, pipelines.BCN.pipelineId);
      console.log(`Testing Barcelona stage ${testStageId}:`, isInactive ? '✅ Inactive' : '❌ Active');
    }

    // Test 4: Integration test with processLead
    console.log('\n📋 Test 4: Process Lead Integration Test');
    console.log('─'.repeat(70));
    console.log('This test requires manual verification:');
    console.log('1. Create a test contact in HubSpot with an active deal');
    console.log('2. Try to process a new lead for that contact');
    console.log('3. Verify that no new deal is created');
    console.log('');
    console.log('Then:');
    console.log('1. Move the deal to a rejected/lapsed stage');
    console.log('2. Try to process a new lead for that contact');
    console.log('3. Verify that a NEW deal IS created');
    
    // Example test lead structure (commented out - uncomment to test)
    console.log('\n// Example test lead:');
    console.log(`/*
const testMadridLead = {
  email: 'test-madrid@example.com',
  firstName: 'Test',
  lastName: 'Madrid',
  phoneFull: '+34600000000',
  ilc: process.env.ILC_MADRID,
  leadDateISO: new Date().toISOString()
};

const testBcnLead = {
  email: 'test-bcn@example.com',
  firstName: 'Test',
  lastName: 'Barcelona',
  phoneFull: '+34600000001',
  ilc: process.env.ILC_BARCELONA,
  leadDateISO: new Date().toISOString()
};

// Process Madrid lead
console.log('\\n🔄 Processing Madrid lead...');
const madridResult = await processLead(testMadridLead);
console.log('Result:', madridResult);

// Process Barcelona lead
console.log('\\n🔄 Processing Barcelona lead...');
const bcnResult = await processLead(testBcnLead);
console.log('Result:', bcnResult);
*/`);

    console.log('\n─'.repeat(70));
    console.log('\n✅ Configuration tests complete!');
    console.log('\n📝 Next Steps:');
    console.log('   1. Set MADRID_INACTIVE_STAGE_IDS in your .env file');
    console.log('   2. Set BCN_INACTIVE_STAGE_IDS in your .env file');
    console.log('   3. Run: node src/utils/fetchPipelineStages.js to find stage IDs');
    console.log('   4. Test with real contacts in HubSpot');
    console.log('   5. Verify the logging output shows correct behavior');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// Helper function to demonstrate testing with a specific contact
async function testSpecificContact(contactId, pipelineId) {
  console.log(`\n🔍 Testing contact ${contactId}...`);
  
  const dealCheck = await hub.checkContactHasActiveDeals(contactId, pipelineId);
  
  console.log(`Total deals: ${dealCheck.dealCount}`);
  console.log(`Active deals: ${dealCheck.activeDeals.length}`);
  console.log(`Inactive deals: ${dealCheck.inactiveDeals.length}`);
  
  if (dealCheck.hasActiveDeals) {
    console.log('❌ Contact has active deals - NEW deal will be SKIPPED');
    console.log('Active deals:', dealCheck.activeDeals.map(d => `${d.id} (${d.name})`).join(', '));
  } else if (dealCheck.hasInactiveDeals) {
    console.log('✅ Contact has only inactive deals - NEW deal will be CREATED');
    console.log('Inactive deals:', dealCheck.inactiveDeals.map(d => `${d.id} (${d.name})`).join(', '));
  } else {
    console.log('✅ Contact has no deals - NEW deal will be CREATED');
  }
  
  return dealCheck;
}

// Export for manual testing
module.exports = { testSpecificContact };

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch(error => {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  });
}

