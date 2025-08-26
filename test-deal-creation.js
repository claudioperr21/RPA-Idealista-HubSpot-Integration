// Test Deal Creation
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function testDealCreation() {
  console.log('🔧 Testing Deal Creation...\n');
  
  try {
    // Test deal data for Madrid (without entry_point)
    const dealData = {
      properties: {
        dealname: 'Idealista – Test Contact',
        pipeline: '569310661',  // Madrid pipeline
        dealstage: '850626548',  // Madrid stage
        hubspot_owner_id: '1845916920',  // Jaime
        closedate: '2024-01-20T14:30:00Z',
        hs_deal_stage_probability: '0.1',
        deal_source: 'Idealista'
      }
    };
    
    console.log('📋 Creating deal with data:');
    console.log(JSON.stringify(dealData, null, 2));
    
    const response = await hub.post('/crm/v3/objects/deals', dealData);
    console.log('\n✅ SUCCESS! Deal created:');
    console.log(`   ID: ${response.data.id}`);
    console.log(`   Name: ${response.data.properties.dealname}`);
    
  } catch (error) {
    console.log('\n❌ FAILED:');
    console.log(`   Status: ${error.response?.status}`);
    console.log(`   Message: ${error.response?.data?.message || error.message}`);
    console.log(`   Details: ${JSON.stringify(error.response?.data, null, 2)}`);
  }
}

testDealCreation();
