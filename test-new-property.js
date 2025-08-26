// Test New Lead Origin Property Configuration
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function testNewProperty() {
  console.log('🔧 Testing New Lead Origin Property Configuration...\n');
  
  try {
    // Test the correct property name that was created
    const newProp = 'rpa_lead_origin_high_level';
    
    console.log('📋 Checking new property:');
    
    try {
      const response = await hub.get(`/crm/v3/properties/contacts/${encodeURIComponent(newProp)}`);
      console.log(`   ✅ ${newProp} - EXISTS`);
      console.log(`      Type: ${response.data.fieldType}`);
      console.log(`      Label: ${response.data.label}`);
    } catch (error) {
      if (error.response?.status === 404) {
        console.log(`   ❌ ${newProp} - MISSING`);
        console.log('   📝 You need to create this property in HubSpot:');
        console.log('      - Field Type: Single-line text');
        console.log('      - Group: Contact information');
        console.log('      - Label: Lead Origin (High Level)');
        console.log('      - Internal Name: rpa_lead_origin_high_level');
      } else {
        console.log(`   ⚠️  ${newProp} - ERROR: ${error.message}`);
      }
    }
    
    // Test environment variable configuration
    console.log('\n🔧 Testing Environment Variable Configuration:');
    const LEAD_ORIGIN_PROP = process.env.LEAD_ORIGIN_PROP || "rpa_lead_origin_high_level";
    const LEAD_ORIGIN_VALUE = process.env.LEAD_ORIGIN_VALUE || "ILS & Marketplaces";
    
    console.log(`   LEAD_ORIGIN_PROP: ${LEAD_ORIGIN_PROP}`);
    console.log(`   LEAD_ORIGIN_VALUE: ${LEAD_ORIGIN_VALUE}`);
    
    // Test mapping logic
    console.log('\n📋 Testing Mapping Logic:');
    console.log('   Contact properties will include:');
    console.log(`   - ${LEAD_ORIGIN_PROP}: "${LEAD_ORIGIN_VALUE}"`);
    
    console.log('\n' + '='.repeat(60));
    console.log('🎯 READY TO TEST INTEGRATION!');
    console.log('='.repeat(60));
    
    console.log('\n📝 NEXT STEPS:');
    console.log('1. Create the rpa_lead_origin_high_level property in HubSpot (if missing)');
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

testNewProperty();
