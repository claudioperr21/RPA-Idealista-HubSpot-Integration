// Test Single Contact Creation
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function testSingleContact() {
  console.log('🔧 Testing Single Contact Creation...\n');
  
  try {
    // Test contact data with correct entry_point value
    const contactData = {
      properties: {
        email: 'test.contact@example.com',
        firstname: 'Test',
        lastname: 'Contact',
        phone: '+34612345678',
        rpa__mark_as_marketing: 'true',
        rpa_lead_origin_high_level: 'ILS & Marketplaces',
        ya_estaba_en_el_crm_: 'No',
        entry_point: 'Idealista'  // Fixed: use the correct value that exists in HubSpot
      }
    };
    
    console.log('📋 Creating contact with data:');
    console.log(JSON.stringify(contactData, null, 2));
    
    const response = await hub.post('/crm/v3/objects/contacts', contactData);
    console.log('\n✅ SUCCESS! Contact created:');
    console.log(`   ID: ${response.data.id}`);
    console.log(`   Email: ${response.data.properties.email}`);
    
  } catch (error) {
    console.log('\n❌ FAILED:');
    console.log(`   Status: ${error.response?.status}`);
    console.log(`   Message: ${error.response?.data?.message || error.message}`);
    console.log(`   Details: ${JSON.stringify(error.response?.data, null, 2)}`);
  }
}

testSingleContact();
