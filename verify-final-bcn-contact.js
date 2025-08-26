// Verify Final BCN Contact Properties
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function verifyFinalBcnContact() {
  console.log('🔍 Verifying Final BCN Contact Properties...\n');
  
  // Contact ID from the final test
  const contactId = '418809557206'; // Carmen Rodríguez López
  
  try {
    const response = await hub.get(`/crm/v3/objects/contacts/${contactId}`, {
      params: {
        properties: 'email,firstname,lastname,phone,hubspot_owner_id,entry_point,rpa_lead_origin_high_level,bcn__lead_source,bcn_marketplace_level_2,bcn__fecha_de_contacto__manual_,bcn__community_preference,bcn__unit_type_preferred,bcn__coliving_room_budget,bcn__type_of_apartment,bcn__private_apartment_budget,rpa__mark_as_marketing,ya_estaba_en_el_crm_'
      }
    });
    
    const contact = response.data;
    console.log('📋 Final BCN Contact Properties:');
    console.log('='.repeat(50));
    console.log(`👤 Contact: ${contact.properties.firstname} ${contact.properties.lastname}`);
    console.log(`📧 Email: ${contact.properties.email}`);
    console.log(`📱 Phone: ${contact.properties.phone}`);
    console.log(`👤 Owner ID: ${contact.properties.hubspot_owner_id}`);
    console.log(`🏷️  Entry Point: ${contact.properties.entry_point}`);
    console.log(`📍 Lead Origin: ${contact.properties.rpa_lead_origin_high_level}`);
    console.log(`✅ RPA Mark as Marketing: ${contact.properties.rpa__mark_as_marketing}`);
    console.log(`📅 Ya estaba en el CRM: ${contact.properties.ya_estaba_en_el_crm_}`);
    
    console.log('\n🏘️  BCN-Specific Properties:');
    console.log(`   BCN Lead Source: ${contact.properties.bcn__lead_source}`);
    console.log(`   BCN Marketplace Level 2: ${contact.properties.bcn_marketplace_level_2}`);
    console.log(`   BCN Fecha de contacto: ${contact.properties.bcn__fecha_de_contacto__manual_}`);
    console.log(`   Community Preference: ${contact.properties.bcn__community_preference}`);
    
    console.log('\n💰 BCN Extended Properties (with value mapping):');
    console.log(`   Unit Type Preferred: ${contact.properties.bcn__unit_type_preferred}`);
    console.log(`   Coliving Room Budget: ${contact.properties.bcn__coliving_room_budget}`);
    console.log(`   Type of Apartment: ${contact.properties.bcn__type_of_apartment}`);
    console.log(`   Private Apartment Budget: ${contact.properties.bcn__private_apartment_budget}`);
    
    // Verify owner assignment
    const ownerName = contact.properties.hubspot_owner_id === '1845916920' ? 'Jaime' : 
                     contact.properties.hubspot_owner_id === '1852943042' ? 'Gaby' : 'Unknown';
    console.log(`\n👤 Owner Assignment: ${ownerName} (${ownerName === 'Gaby' ? '✅' : '❌'})`);
    
    console.log('\n' + '='.repeat(60));
    console.log('🎯 VERIFICATION SUMMARY');
    console.log('='.repeat(60));
    console.log('\n✅ Expected Results:');
    console.log('   - Contact owner set to Gaby (ID: 1852943042)');
    console.log('   - Entry point: "Idealista-BCN"');
    console.log('   - Lead origin: "ILS & Marketplaces"');
    console.log('   - BCN properties populated correctly');
    console.log('   - Dropdown values mapped correctly');
    console.log('   - All required fields present');
    
  } catch (error) {
    console.log(`❌ Error fetching contact ${contactId}: ${error.message}`);
  }
}

verifyFinalBcnContact().catch(console.error);
