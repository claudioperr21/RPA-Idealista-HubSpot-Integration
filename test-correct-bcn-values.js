// Test with Correct BCN Dropdown Values
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function testCorrectBcnValues() {
  console.log('🔍 Testing with Correct BCN Dropdown Values...\n');
  
  // Test contact with correct BCN dropdown values
  console.log('📋 Test: Contact with correct BCN dropdown values');
  try {
    const bcnContact = {
      properties: {
        email: 'test.correct.bcn@example.com',
        firstname: 'Test',
        lastname: 'Correct BCN',
        phone: '+34612345680',
        hubspot_owner_id: '1852943042', // Gaby
        rpa__mark_as_marketing: 'true',
        rpa_lead_origin_high_level: 'ILS & Marketplaces',
        ya_estaba_en_el_crm_: 'No',
        entry_point: 'Idealista-BCN',
        bcn__lead_source: 'Marketplace',
        bcn_marketplace_level_2: 'Idealista',
        bcn__fecha_de_contacto__manual_: '2024-01-27',
        bcn__community_preference: 'Gracia',
        // Correct dropdown values based on error message
        bcn__unit_type_preferred: 'CR', // "Coliving Room" value
        bcn__coliving_room_budget: '850€ - 1000€', // Correct dropdown value
        bcn__type_of_apartment: '1 bedroom', // Correct dropdown value
        bcn__private_apartment_budget: '1,300€ – 1,899€' // Correct dropdown value
      }
    };
    
    const response = await hub.post('/crm/v3/objects/contacts', bcnContact);
    console.log('✅ BCN contact created successfully with correct values');
    console.log(`   Contact ID: ${response.data.id}`);
    
    // Verify the contact was created with correct properties
    const contactResponse = await hub.get(`/crm/v3/objects/contacts/${response.data.id}`, {
      params: {
        properties: 'email,firstname,lastname,hubspot_owner_id,entry_point,bcn__lead_source,bcn_marketplace_level_2,bcn__community_preference,bcn__unit_type_preferred,bcn__coliving_room_budget,bcn__type_of_apartment,bcn__private_apartment_budget'
      }
    });
    
    const contact = contactResponse.data;
    console.log('\n📋 Created Contact Properties:');
    console.log(`   📧 Email: ${contact.properties.email}`);
    console.log(`   👤 Owner ID: ${contact.properties.hubspot_owner_id}`);
    console.log(`   🏷️  Entry Point: ${contact.properties.entry_point}`);
    console.log(`   🏘️  BCN Lead Source: ${contact.properties.bcn__lead_source}`);
    console.log(`   🏪 BCN Marketplace Level 2: ${contact.properties.bcn_marketplace_level_2}`);
    console.log(`   🏘️  Community Preference: ${contact.properties.bcn__community_preference}`);
    console.log(`   🏠 BCN Unit Type: ${contact.properties.bcn__unit_type_preferred}`);
    console.log(`   💰 BCN Coliving Budget: ${contact.properties.bcn__coliving_room_budget}`);
    console.log(`   🏢 BCN Apartment Type: ${contact.properties.bcn__type_of_apartment}`);
    console.log(`   💰 BCN Private Budget: ${contact.properties.bcn__private_apartment_budget}`);
    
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

testCorrectBcnValues().catch(console.error);
