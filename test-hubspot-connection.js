// Test HubSpot Connection and Discovery Script
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function testConnection() {
  console.log('🔧 Testing HubSpot Connection...\n');

  try {
    // Test 1: Get account info using a different endpoint
    console.log('1️⃣ Testing basic connection...');
    const accountResponse = await hub.get('/crm/v3/owners');
    console.log('✅ Connection successful!');
    console.log(`   Found ${accountResponse.data.results.length} users/owners\n`);

    // Test 2: Get contact properties
    console.log('2️⃣ Discovering contact properties...');
    const contactPropsResponse = await hub.get('/crm/v3/properties/contacts');
    const contactProps = contactPropsResponse.data.results;

    console.log(`   Found ${contactProps.length} contact properties`);

    // Check for required properties with correct names
    const requiredProps = [
      'rpa__mark_as_marketing',  // Double underscore
      'rpa_lead_origin_high_level',  // Single underscores
      'ya_estaba_en_el_crm_',
      'entry_point',
      'bcn__lead_source',
      'bcn_marketplace_level_2',
      'bcn__fecha_de_contacto__manual_',
      'bcn__community_preference'
    ];

    console.log('\n   Required properties status:');
    requiredProps.forEach(prop => {
      const found = contactProps.find(p => p.name === prop);
      if (found) {
        console.log(`   ✅ ${prop} - EXISTS`);
        if (found.fieldType === 'enumeration' && found.options) {
          console.log(`      Options: ${found.options.map(o => o.label).join(', ')}`);
        }
      } else {
        console.log(`   ❌ ${prop} - MISSING`);
      }
    });

    // Test 3: Get deal properties
    console.log('\n3️⃣ Discovering deal properties...');
    const dealPropsResponse = await hub.get('/crm/v3/properties/deals');
    const dealProps = dealPropsResponse.data.results;

    console.log(`   Found ${dealProps.length} deal properties`);

    const dealSourceProp = dealProps.find(p => p.name === 'deal_source');
    if (dealSourceProp) {
      console.log('   ✅ deal_source - EXISTS');
      if (dealSourceProp.options) {
        console.log(`      Options: ${dealSourceProp.options.map(o => o.label).join(', ')}`);
      }
    } else {
      console.log('   ❌ deal_source - MISSING');
    }

    // Test 4: Get pipelines (fixed endpoint)
    console.log('\n4️⃣ Discovering pipelines...');
    const pipelinesResponse = await hub.get('/crm/v3/pipelines/deals');
    const pipelines = pipelinesResponse.data.results;

    console.log(`   Found ${pipelines.length} deal pipelines:`);
    pipelines.forEach(pipeline => {
      console.log(`   📋 ${pipeline.label} (ID: ${pipeline.id})`);
      console.log(`      Type: ${pipeline.pipelineType}`);
      console.log(`      Stages: ${pipeline.stages.map(s => s.label).join(', ')}`);
    });

    // Test 5: Get users/owners
    console.log('\n5️⃣ Discovering users/owners...');
    const usersResponse = await hub.get('/crm/v3/owners');
    const users = usersResponse.data.results;

    console.log(`   Found ${users.length} users/owners:`);
    users.forEach(user => {
      console.log(`   👤 ${user.firstName} ${user.lastName} (ID: ${user.id})`);
      console.log(`      Email: ${user.email}`);
      console.log(`      Active: ${user.active ? 'Yes' : 'No'}`);
    });

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 SETUP SUMMARY');
    console.log('='.repeat(60));

    const missingContactProps = requiredProps.filter(prop =>
      !contactProps.find(p => p.name === prop)
    );

    const missingDealProps = !dealProps.find(p => p.name === 'deal_source') ? ['deal_source'] : [];

    if (missingContactProps.length === 0 && missingDealProps.length === 0) {
      console.log('✅ All required properties exist!');
    } else {
      console.log('❌ Missing properties:');
      if (missingContactProps.length > 0) {
        console.log(`   Contact properties: ${missingContactProps.join(', ')}`);
      }
      if (missingDealProps.length > 0) {
        console.log(`   Deal properties: ${missingDealProps.join(', ')}`);
      }
    }

    console.log('\n📝 NEXT STEPS:');
    console.log('1. Create missing properties in HubSpot');
    console.log('2. Note down pipeline IDs and stage IDs');
    console.log('3. Note down owner IDs for Jaime and Gaby');
    console.log('4. Update your .env file with the correct IDs');
    console.log('5. Run: npm run preflight');

  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

testConnection();
