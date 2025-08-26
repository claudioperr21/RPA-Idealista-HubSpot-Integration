// Create Missing HubSpot Properties Script
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function createMissingProperties() {
  console.log('🔧 Creating Missing HubSpot Properties...\n');
  
  try {
    // Property 1: rpa_mark_as_marketing
    console.log('1️⃣ Creating rpa_mark_as_marketing (checkbox)...');
    const rpaProperty = {
      name: 'rpa_mark_as_marketing',
      label: 'RPA Mark as Marketing',
      type: 'boolean',
      fieldType: 'booleancheckbox',
      groupName: 'contactinformation',
      description: 'Marked by RPA as marketing contact'
    };
    
    try {
      await hub.post('/crm/v3/properties/contacts', rpaProperty);
      console.log('   ✅ Created successfully!');
    } catch (error) {
      if (error.response?.status === 409) {
        console.log('   ℹ️  Already exists');
      } else {
        console.log('   ❌ Failed:', error.response?.data?.message || error.message);
      }
    }
    
    // Property 2: lead_origin___high_level_
    console.log('\n2️⃣ Creating lead_origin___high_level_ (text)...');
    const leadOriginProperty = {
      name: 'lead_origin___high_level_',
      label: 'Lead Origin (High Level)',
      type: 'string',
      fieldType: 'text',
      groupName: 'contactinformation',
      description: 'High-level lead origin classification'
    };
    
    try {
      await hub.post('/crm/v3/properties/contacts', leadOriginProperty);
      console.log('   ✅ Created successfully!');
    } catch (error) {
      if (error.response?.status === 409) {
        console.log('   ℹ️  Already exists');
      } else {
        console.log('   ❌ Failed:', error.response?.data?.message || error.message);
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('🎯 READY TO TEST!');
    console.log('='.repeat(60));
    
    console.log('\n📝 NEXT STEPS:');
    console.log('1. Create .env file with these values:');
    console.log('');
    console.log('HUBSPOT_PRIVATE_APP_TOKEN=pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186');
    console.log('OWNER_JAIME_ID=1845916920');
    console.log('OWNER_GABY_ID=1852943042');
    console.log('MADRID_PIPELINE_ID=569310661');
    console.log('MADRID_STAGE_FORM_SUBMITTED=850626548');
    console.log('BCN_PIPELINE_ID=425065937');
    console.log('BCN_STAGE_ENQUIRE=<GET_FROM_HUBSPOT>');
    console.log('');
    console.log('2. Get the Barcelona "Enquire" stage ID from HubSpot');
    console.log('3. Run: npm run preflight');
    console.log('4. Run: npm run once');
    console.log('5. Check HubSpot for real contacts and deals!');
    
  } catch (error) {
    console.error('❌ Failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

createMissingProperties();
