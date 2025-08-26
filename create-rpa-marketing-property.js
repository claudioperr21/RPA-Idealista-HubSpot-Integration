// Create Missing rpa_mark_as_marketing Property
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function createRpaMarketingProperty() {
  console.log('🔧 Creating rpa_mark_as_marketing Property...\n');
  
  try {
    // Property: rpa_mark_as_marketing
    console.log('1️⃣ Creating rpa_mark_as_marketing (checkbox)...');
    const rpaProperty = {
      name: 'rpa_mark_as_marketing',
      label: 'RPA Mark as Marketing',
      type: 'boolean',
      fieldType: 'booleancheckbox',
      groupName: 'contactinformation',
      description: 'Internal flag set by Idealista → HubSpot integration to promote contact to Marketing via workflow'
    };
    
    try {
      await hub.post('/crm/v3/properties/contacts', rpaProperty);
      console.log('   ✅ Created successfully!');
    } catch (error) {
      if (error.response?.status === 409) {
        console.log('   ℹ️  Already exists');
      } else {
        console.log('   ❌ Failed:', error.response?.data?.message || error.message);
        console.log('   📝 You need to create this property manually in HubSpot:');
        console.log('      - Field Type: Checkbox');
        console.log('      - Group: Contact information');
        console.log('      - Label: RPA Mark as Marketing');
        console.log('      - Internal Name: rpa_mark_as_marketing');
        console.log('      - Description: Internal flag set by Idealista → HubSpot integration to promote contact to Marketing via workflow');
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('🎯 READY TO TEST!');
    console.log('='.repeat(60));
    
    console.log('\n📝 NEXT STEPS:');
    console.log('1. Create the rpa_mark_as_marketing property in HubSpot (if not created)');
    console.log('2. Run: npm run preflight');
    console.log('3. Run: npm run once');
    console.log('4. Check HubSpot for real contacts and deals!');
    
  } catch (error) {
    console.error('❌ Failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

createRpaMarketingProperty();
