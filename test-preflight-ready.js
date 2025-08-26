// Test Preflight Ready - All Properties Configured
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function testPreflightReady() {
  console.log('🔧 Testing Preflight Readiness - All Properties...\n');
  
  try {
    // All required properties for preflight
    const requiredProps = [
      'rpa__mark_as_marketing',
      'bcn__lead_source',
      'bcn_marketplace_level_2',
      'bcn__fecha_de_contacto__manual_',
      'bcn__community_preference',
      'rpa_lead_origin_high_level' // NEW!
    ];
    
    console.log('📋 Checking all required properties:');
    
    let allExist = true;
    
    for (const prop of requiredProps) {
      try {
        const response = await hub.get(`/crm/v3/properties/contacts/${encodeURIComponent(prop)}`);
        console.log(`   ✅ ${prop} - EXISTS`);
        
        // Show special details for key properties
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
          allExist = false;
        } else {
          console.log(`   ⚠️  ${prop} - ERROR: ${error.message}`);
          allExist = false;
        }
      }
    }
    
    // Test deal property
    console.log('\n📋 Checking deal property:');
    try {
      const dealResponse = await hub.get('/crm/v3/properties/deals/deal_source');
      console.log('   ✅ deal_source - EXISTS');
      
      if (dealResponse.data.options) {
        const options = dealResponse.data.options.map(o => o.label).join(', ');
        console.log(`      Options: ${options}`);
      }
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('   ❌ deal_source - MISSING');
        allExist = false;
      } else {
        console.log(`   ⚠️  deal_source - ERROR: ${error.message}`);
        allExist = false;
      }
    }
    
    console.log('\n' + '='.repeat(60));
    
    if (allExist) {
      console.log('🎉 PREFLIGHT READY! All properties exist!');
      console.log('='.repeat(60));
      console.log('\n📝 NEXT STEPS:');
      console.log('1. Create .env file with the configuration from FINAL_READY_TO_TEST.md');
      console.log('2. Run: npm run preflight (should pass!)');
      console.log('3. Run: npm run once');
      console.log('4. Check HubSpot for real contacts and deals!');
    } else {
      console.log('❌ PREFLIGHT NOT READY - Missing properties');
      console.log('='.repeat(60));
      console.log('\n📝 You need to create the missing properties in HubSpot first.');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

testPreflightReady();
