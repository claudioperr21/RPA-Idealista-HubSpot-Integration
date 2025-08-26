// Verify HubSpot Properties - Check Actual Values Set
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function verifyHubSpotProperties() {
  console.log('🔍 Verifying HubSpot Properties...\n');
  
  // Contact IDs from the test
  const contactIds = [
    '419010402543', // Sofia García López (Madrid)
    '418790078697', // Isabella Rodríguez Vega (Barcelona)
    '418827119807'  // Carlos Morales Fernández (Barcelona)
  ];
  
  // Deal IDs from the test
  const dealIds = [
    '295811467491', // Madrid deal
    '296026013918', // Barcelona deal
    '295802578165'  // Barcelona Gracia deal
  ];
  
  console.log('📋 Checking Contacts:');
  console.log('='.repeat(50));
  
  for (const contactId of contactIds) {
    try {
      const response = await hub.get(`/crm/v3/objects/contacts/${contactId}`, {
        params: {
          properties: 'email,firstname,lastname,phone,entry_point,rpa_lead_origin_high_level,bcn__lead_source,bcn_marketplace_level_2,bcn__fecha_de_contacto__manual_,bcn__community_preference,rpa__mark_as_marketing,ya_estaba_en_el_crm_'
        }
      });
      
      const contact = response.data;
      console.log(`\n👤 Contact: ${contact.properties.firstname} ${contact.properties.lastname}`);
      console.log(`   📧 Email: ${contact.properties.email}`);
      console.log(`   📱 Phone: ${contact.properties.phone}`);
      console.log(`   🏷️  Entry Point: ${contact.properties.entry_point}`);
      console.log(`   📍 Lead Origin: ${contact.properties.rpa_lead_origin_high_level}`);
      console.log(`   ✅ RPA Mark as Marketing: ${contact.properties.rpa__mark_as_marketing}`);
      console.log(`   📅 Ya estaba en el CRM: ${contact.properties.ya_estaba_en_el_crm_}`);
      
      // Barcelona-specific properties
      if (contact.properties.bcn__lead_source) {
        console.log(`   🏘️  BCN Lead Source: ${contact.properties.bcn__lead_source}`);
        console.log(`   🏪 BCN Marketplace Level 2: ${contact.properties.bcn_marketplace_level_2}`);
        console.log(`   📅 BCN Fecha de contacto: ${contact.properties.bcn__fecha_de_contacto__manual_}`);
        console.log(`   🏘️  Community Preference: ${contact.properties.bcn__community_preference || 'Not set'}`);
      }
      
    } catch (error) {
      console.log(`   ❌ Error fetching contact ${contactId}: ${error.message}`);
    }
  }
  
  console.log('\n📋 Checking Deals:');
  console.log('='.repeat(50));
  
  for (const dealId of dealIds) {
    try {
      const response = await hub.get(`/crm/v3/objects/deals/${dealId}`, {
        params: {
          properties: 'dealname,pipeline,dealstage,hubspot_owner_id,closedate,deal_source,hs_deal_stage_probability'
        }
      });
      
      const deal = response.data;
      console.log(`\n💼 Deal: ${deal.properties.dealname}`);
      console.log(`   🏷️  Source: ${deal.properties.deal_source}`);
      console.log(`   📅 Close Date: ${deal.properties.closedate}`);
      console.log(`   👤 Owner ID: ${deal.properties.hubspot_owner_id}`);
      console.log(`   📊 Pipeline: ${deal.properties.pipeline}`);
      console.log(`   📈 Stage: ${deal.properties.dealstage}`);
      console.log(`   🎯 Probability: ${deal.properties.hs_deal_stage_probability}`);
      
      // Verify owner assignment
      const ownerName = deal.properties.hubspot_owner_id === '1845916920' ? 'Jaime' : 
                       deal.properties.hubspot_owner_id === '1852943042' ? 'Gaby' : 'Unknown';
      console.log(`   👤 Owner: ${ownerName}`);
      
    } catch (error) {
      console.log(`   ❌ Error fetching deal ${dealId}: ${error.message}`);
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('🎯 VERIFICATION SUMMARY');
  console.log('='.repeat(60));
  console.log('\n✅ Expected Results:');
  console.log('   - All contacts have lead origin "ILS & Marketplaces"');
  console.log('   - Madrid contacts: entry_point = "Idealista"');
  console.log('   - Barcelona contacts: entry_point = "Idealista-BCN"');
  console.log('   - Barcelona contacts have BCN-specific properties');
  console.log('   - All deals have "Idealista" badge');
  console.log('   - Madrid deals assigned to Jaime');
  console.log('   - Barcelona deals assigned to Gaby');
}

verifyHubSpotProperties().catch(console.error);
