// Test Updated Property Names
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function testUpdatedProperties() {
  console.log('🔧 Testing Updated Property Names...\n');
  
  try {
    // Test the updated property names
    const updatedProps = [
      'rpa__mark_as_marketing',  // Updated with double underscore
      'lead_origin___high_level_',
      'ya_estaba_en_el_crm_',
      'entry_point',
      'bcn__lead_source',
      'bcn_marketplace_level_2',
      'bcn__fecha_de_contacto__manual_',
      'bcn__community_preference'
    ];
    
    console.log('📋 Checking updated property names:');
    
    for (const prop of updatedProps) {
      try {
        const response = await hub.get(`/crm/v3/properties/contacts/${encodeURIComponent(prop)}`);
        console.log(`   ✅ ${prop} - EXISTS`);
        
        // Show details for key properties
        if (prop === 'bcn__community_preference' && response.data.options) {
          const options = response.data.options.map(o => o.label).join(', ');
          console.log(`      Options: ${options}`);
        }
        
        if (prop === 'bcn__lead_source' && response.data.options) {
          const options = response.data.options.map(o => o.label).join(', ');
          console.log(`      Options: ${options}`);
        }
        
      } catch (error) {
        if (error.response?.status === 404) {
          console.log(`   ❌ ${prop} - MISSING`);
        } else {
          console.log(`   ⚠️  ${prop} - ERROR: ${error.message}`);
        }
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('🎯 READY TO TEST INTEGRATION!');
    console.log('='.repeat(60));
    
    console.log('\n📝 NEXT STEPS:');
    console.log('1. Create missing properties in HubSpot (if any)');
    console.log('2. Create .env file with the configuration from FINAL_SETUP_GUIDE.md');
    console.log('3. Run: npm run preflight');
    console.log('4. Run: npm run once');
    console.log('5. Check HubSpot for real contacts and deals!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

testUpdatedProperties();
