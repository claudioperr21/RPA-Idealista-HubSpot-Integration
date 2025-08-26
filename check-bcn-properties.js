// Check BCN Properties in HubSpot
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function checkBcnProperties() {
  console.log('🔍 Checking BCN Properties in HubSpot...\n');
  
  const bcnProperties = [
    'bcn__fecha_de_contacto__manual_',
    'bcn__lead_source',
    'bcn_marketplace_level_2',
    'bcn__community_preference',
    'bcn__brokers_level_2',
    'bcn__age_range',
    'bcn__desired_checkin_date',
    'bcn__desired_checkout_date',
    'bcn__unit_type_preferred',
    'bcn__coliving_room_budget',
    'bcn__type_of_apartment',
    'bcn__private_apartment_budget',
    'bcn__desired_length_of_stay',
    'bcn__additional_message'
  ];
  
  console.log('📋 BCN Properties Status:');
  console.log('='.repeat(50));
  
  const results = {
    exists: [],
    missing: []
  };
  
  for (const propName of bcnProperties) {
    try {
      const response = await hub.get(`/crm/v3/properties/contacts/${encodeURIComponent(propName)}`);
      console.log(`✅ ${propName} - EXISTS`);
      results.exists.push(propName);
    } catch (error) {
      if (error.response?.status === 404) {
        console.log(`❌ ${propName} - MISSING`);
        results.missing.push(propName);
      } else {
        console.log(`⚠️  ${propName} - ERROR: ${error.message}`);
      }
    }
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('📊 SUMMARY:');
  console.log(`✅ Existing: ${results.exists.length} properties`);
  console.log(`❌ Missing: ${results.missing.length} properties`);
  
  if (results.missing.length > 0) {
    console.log('\n🔧 Missing Properties:');
    results.missing.forEach(prop => {
      console.log(`   - ${prop}`);
    });
    
    console.log('\n📝 To create these properties in HubSpot:');
    console.log('   1. Go to Settings → Properties → Contact properties');
    console.log('   2. Create each missing property with the exact API name');
    console.log('   3. Set appropriate field types (text, dropdown, date, etc.)');
  }
  
  return results;
}

checkBcnProperties().catch(console.error);
