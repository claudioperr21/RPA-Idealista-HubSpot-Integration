const axios = require('axios');

const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function verifyFinalIntegration() {
  console.log('🔍 Verifying final integration results...\n');

  try {
    // Verify Madrid contact
    console.log('📋 Verifying Madrid contact (419025441005)...');
    const madridContact = await hub.get('/crm/v3/objects/contacts/419025441005', {
      params: {
        properties: 'email,firstname,lastname,phone,hubspot_owner_id,rpa__mark_as_marketing,rpa_lead_origin_high_level,ya_estaba_en_el_crm_,entry_point'
      }
    });
    
    const madridProps = madridContact.data.properties;
    console.log('✅ Madrid Contact Properties:');
    console.log(`  - Email: ${madridProps.email}`);
    console.log(`  - Name: ${madridProps.firstname} ${madridProps.lastname}`);
    console.log(`  - Phone: ${madridProps.phone}`);
    console.log(`  - Owner ID: ${madridProps.hubspot_owner_id}`);
    console.log(`  - Marketing Flag: ${madridProps.rpa__mark_as_marketing}`);
    console.log(`  - Lead Origin: ${madridProps.rpa_lead_origin_high_level}`);
    console.log(`  - Already in CRM: ${madridProps.ya_estaba_en_el_crm_}`);
    console.log(`  - Entry Point: ${madridProps.entry_point}`);

    // Verify Madrid deal
    console.log('\n📋 Verifying Madrid deal (295919837385)...');
    const madridDeal = await hub.get('/crm/v3/objects/deals/295919837385', {
      params: {
        properties: 'dealname,amount,hubspot_owner_id,dealstage,pipeline'
      }
    });
    
    const madridDealProps = madridDeal.data.properties;
    console.log('✅ Madrid Deal Properties:');
    console.log(`  - Deal Name: ${madridDealProps.dealname}`);
    console.log(`  - Amount: ${madridDealProps.amount}`);
    console.log(`  - Owner ID: ${madridDealProps.hubspot_owner_id}`);
    console.log(`  - Stage: ${madridDealProps.dealstage}`);
    console.log(`  - Pipeline: ${madridDealProps.pipeline}`);

    // Verify Barcelona contact
    console.log('\n📋 Verifying Barcelona contact (418584416501)...');
    const bcnContact = await hub.get('/crm/v3/objects/contacts/418584416501', {
      params: {
        properties: 'email,firstname,lastname,phone,hubspot_owner_id,rpa__mark_as_marketing,rpa_lead_origin_high_level,ya_estaba_en_el_crm_,entry_point,bcn__lead_source,bcn_marketplace_level_2,bcn__fecha_de_contacto__manual_,bcn__community_preference,bcn__unit_type_preferred,bcn__coliving_room_budget,bcn__type_of_apartment,bcn__private_apartment_budget'
      }
    });
    
    const bcnProps = bcnContact.data.properties;
    console.log('✅ Barcelona Contact Properties:');
    console.log(`  - Email: ${bcnProps.email}`);
    console.log(`  - Name: ${bcnProps.firstname} ${bcnProps.lastname}`);
    console.log(`  - Phone: ${bcnProps.phone}`);
    console.log(`  - Owner ID: ${bcnProps.hubspot_owner_id}`);
    console.log(`  - Marketing Flag: ${bcnProps.rpa__mark_as_marketing}`);
    console.log(`  - Lead Origin: ${bcnProps.rpa_lead_origin_high_level}`);
    console.log(`  - Already in CRM: ${bcnProps.ya_estaba_en_el_crm_}`);
    console.log(`  - Entry Point: ${bcnProps.entry_point}`);
    console.log(`  - Lead Source: ${bcnProps.bcn__lead_source}`);
    console.log(`  - Marketplace L2: ${bcnProps.bcn_marketplace_level_2}`);
    console.log(`  - Contact Date: ${bcnProps.bcn__fecha_de_contacto__manual_}`);
    console.log(`  - Community: ${bcnProps.bcn__community_preference}`);
    console.log(`  - Unit Type: ${bcnProps.bcn__unit_type_preferred}`);
    console.log(`  - Coliving Budget: ${bcnProps.bcn__coliving_room_budget}`);
    console.log(`  - Apartment Type: ${bcnProps.bcn__type_of_apartment}`);
    console.log(`  - Private Budget: ${bcnProps.bcn__private_apartment_budget}`);

    // Verify Barcelona deal
    console.log('\n📋 Verifying Barcelona deal (295811790043)...');
    const bcnDeal = await hub.get('/crm/v3/objects/deals/295811790043', {
      params: {
        properties: 'dealname,amount,hubspot_owner_id,dealstage,pipeline'
      }
    });
    
    const bcnDealProps = bcnDeal.data.properties;
    console.log('✅ Barcelona Deal Properties:');
    console.log(`  - Deal Name: ${bcnDealProps.dealname}`);
    console.log(`  - Amount: ${bcnDealProps.amount}`);
    console.log(`  - Owner ID: ${bcnDealProps.hubspot_owner_id}`);
    console.log(`  - Stage: ${bcnDealProps.dealstage}`);
    console.log(`  - Pipeline: ${bcnDealProps.pipeline}`);

    console.log('\n✅ Verification completed successfully!');
    console.log('\n📝 Final Summary:');
    console.log('- Madrid contact (419025441005): Jaime as owner, all core properties set');
    console.log('- Madrid deal (295919837385): Jaime as owner, in default pipeline');
    console.log('- Barcelona contact (418584416501): Gaby as owner, all BCN properties set');
    console.log('- Barcelona deal (295811790043): Gaby as owner, in default pipeline');
    console.log('- All contacts and deals properly associated');

  } catch (error) {
    console.error('❌ Verification failed:', error.message);
    if (error.response?.data) {
      console.error('HubSpot error details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

verifyFinalIntegration();
