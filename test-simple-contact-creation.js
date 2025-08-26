// Test Simple Contact Creation - Debug 400 Error
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function testSimpleContactCreation() {
  console.log('🔍 Testing Simple Contact Creation...\n');
  
  // Test 1: Basic contact with minimal properties
  console.log('📋 Test 1: Basic contact with minimal properties');
  try {
    const basicContact = {
      properties: {
        email: 'test.basic@example.com',
        firstname: 'Test',
        lastname: 'Basic',
        phone: '+34612345678',
        hubspot_owner_id: '1852943042', // Gaby
        rpa__mark_as_marketing: 'true',
        rpa_lead_origin_high_level: 'ILS & Marketplaces',
        ya_estaba_en_el_crm_: 'No',
        entry_point: 'Idealista-BCN'
      }
    };
    
    const response = await hub.post('/crm/v3/objects/contacts', basicContact);
    console.log('✅ Basic contact created successfully');
    console.log(`   Contact ID: ${response.data.id}`);
  } catch (error) {
    console.log('❌ Basic contact failed:');
    console.log(`   Status: ${error.response?.status}`);
    console.log(`   Message: ${error.response?.data?.message || error.message}`);
    if (error.response?.data?.errors) {
      console.log('   Errors:');
      error.response.data.errors.forEach(err => {
        console.log(`     - ${err.message}`);
      });
    }
  }
  
  console.log('\n' + '='.repeat(50));
  
  // Test 2: Contact with BCN properties
  console.log('📋 Test 2: Contact with BCN properties');
  try {
    const bcnContact = {
      properties: {
        email: 'test.bcn@example.com',
        firstname: 'Test',
        lastname: 'BCN',
        phone: '+34612345679',
        hubspot_owner_id: '1852943042', // Gaby
        rpa__mark_as_marketing: 'true',
        rpa_lead_origin_high_level: 'ILS & Marketplaces',
        ya_estaba_en_el_crm_: 'No',
        entry_point: 'Idealista-BCN',
        bcn__lead_source: 'Marketplace',
        bcn_marketplace_level_2: 'Idealista',
        bcn__fecha_de_contacto__manual_: '2024-01-27',
        bcn__community_preference: 'Gracia',
        bcn__unit_type_preferred: 'Coliving Room',
        bcn__coliving_room_budget: '900-1100',
        bcn__type_of_apartment: 'Studio',
        bcn__private_apartment_budget: '1300-1600'
      }
    };
    
    const response = await hub.post('/crm/v3/objects/contacts', bcnContact);
    console.log('✅ BCN contact created successfully');
    console.log(`   Contact ID: ${response.data.id}`);
  } catch (error) {
    console.log('❌ BCN contact failed:');
    console.log(`   Status: ${error.response?.status}`);
    console.log(`   Message: ${error.response?.data?.message || error.message}`);
    if (error.response?.data?.errors) {
      console.log('   Errors:');
      error.response.data.errors.forEach(err => {
        console.log(`     - ${err.message}`);
      });
    }
  }
}

testSimpleContactCreation().catch(console.error);
