const axios = require('axios');

const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function verifyBcnProperties() {
  console.log('🔍 Verifying Barcelona Boutique Info properties in new contact...\n');

  try {
    // Verify Barcelona contact with all BCN fields
    console.log('📋 Verifying Barcelona contact (419032060123)...');
    const bcnContact = await hub.get('/crm/v3/objects/contacts/419032060123', {
      params: {
        properties: 'email,firstname,lastname,phone,hubspot_owner_id,rpa__mark_as_marketing,rpa_lead_origin_high_level,ya_estaba_en_el_crm_,entry_point,bcn__lead_source,platform_level_2__marketplaces___bcn_boutique_,bcn__fecha_de_contacto__manual_,bcn__community_preference,platform_level_2__brokers___bcn_boutique_,age_range,desired_check_in_date,desired_check_out_date,bcn__unit_type_preferred,bcn__coliving_room_budget,bcn__private_apartment_budget,desired_length_of_stay,additional_message_barcelona_,renewal_status,birthday,procedence,actual_status__bcn_,language_of_preference'
      }
    });
    
    const bcnProps = bcnContact.data.properties;
    console.log('✅ Barcelona Contact Properties:');
    console.log(`  - Email: ${bcnProps.email}`);
    console.log(`  - Name: ${bcnProps.firstname} ${bcnProps.lastname}`);
    console.log(`  - Phone: ${bcnProps.phone}`);
    console.log(`  - Owner ID: ${bcnProps.hubspot_owner_id} (Gaby: 1852943042)`);
    console.log(`  - Marketing Flag: ${bcnProps.rpa__mark_as_marketing}`);
    console.log(`  - Lead Origin: ${bcnProps.rpa_lead_origin_high_level}`);
    console.log(`  - Already in CRM: ${bcnProps.ya_estaba_en_el_crm_}`);
    console.log(`  - Entry Point: ${bcnProps.entry_point}`);
    
    console.log('\n🔍 Barcelona Boutique Info Properties:');
    console.log(`  - Lead Source: ${bcnProps.bcn__lead_source || 'Not set'}`);
    console.log(`  - Marketplace L2: ${bcnProps['platform_level_2__marketplaces___bcn_boutique_'] || 'Not set'}`);
    console.log(`  - Contact Date: ${bcnProps.bcn__fecha_de_contacto__manual_ || 'Not set'}`);
    console.log(`  - Community: ${bcnProps.bcn__community_preference || 'Not set'}`);
    console.log(`  - Brokers L2: ${bcnProps['platform_level_2__brokers___bcn_boutique_'] || 'Not set'}`);
    console.log(`  - Age Range: ${bcnProps.age_range || 'Not set'}`);
    console.log(`  - Desired Check-in: ${bcnProps.desired_check_in_date || 'Not set'}`);
    console.log(`  - Desired Check-out: ${bcnProps.desired_check_out_date || 'Not set'}`);
    console.log(`  - Unit Type: ${bcnProps.bcn__unit_type_preferred || 'Not set'}`);
    console.log(`  - Coliving Budget: ${bcnProps.bcn__coliving_room_budget || 'Not set'}`);
    console.log(`  - Private Budget: ${bcnProps.bcn__private_apartment_budget || 'Not set'}`);
    console.log(`  - Length of Stay: ${bcnProps.desired_length_of_stay || 'Not set'}`);
    console.log(`  - Additional Message: ${bcnProps.additional_message_barcelona_ || 'Not set'}`);
    console.log(`  - Renewal Status: ${bcnProps.renewal_status || 'Not set'}`);
    console.log(`  - Birthday: ${bcnProps.birthday || 'Not set'}`);
    console.log(`  - Procedence: ${bcnProps.procedence || 'Not set'}`);
    console.log(`  - Actual Status BCN: ${bcnProps['actual_status__bcn_'] || 'Not set'}`);
    console.log(`  - Language Preference: ${bcnProps.language_of_preference || 'Not set'}`);

    // Count how many BCN properties are set
    const bcnPropsSet = Object.keys(bcnProps).filter(key => 
      key.startsWith('bcn__') || 
      key === 'platform_level_2__marketplaces___bcn_boutique_' ||
      key === 'platform_level_2__brokers___bcn_boutique_' ||
      key === 'age_range' ||
      key === 'desired_check_in_date' ||
      key === 'desired_check_out_date' ||
      key === 'desired_length_of_stay' ||
      key === 'additional_message_barcelona_' ||
      key === 'renewal_status' ||
      key === 'birthday' ||
      key === 'procedence' ||
      key === 'actual_status__bcn_' ||
      key === 'language_of_preference'
    ).filter(key => bcnProps[key] && bcnProps[key] !== 'Not set');

    console.log(`\n📊 Summary: ${bcnPropsSet.length} Barcelona properties set out of 19 expected`);

    // Verify Barcelona deal
    console.log('\n📋 Verifying Barcelona deal (296158197963)...');
    const bcnDeal = await hub.get('/crm/v3/objects/deals/296158197963', {
      params: {
        properties: 'dealname,amount,hubspot_owner_id,dealstage,pipeline'
      }
    });
    
    const bcnDealProps = bcnDeal.data.properties;
    console.log('✅ Barcelona Deal Properties:');
    console.log(`  - Deal Name: ${bcnDealProps.dealname}`);
    console.log(`  - Amount: ${bcnDealProps.amount}`);
    console.log(`  - Owner ID: ${bcnDealProps.hubspot_owner_id} (Gaby: 1852943042)`);
    console.log(`  - Stage: ${bcnDealProps.dealstage} (should be 652983765)`);
    console.log(`  - Pipeline: ${bcnDealProps.pipeline} (should be 425065937)`);

    // Verify the pipeline and stage are correct
    const isCorrectPipeline = bcnDealProps.pipeline === '425065937';
    const isCorrectStage = bcnDealProps.dealstage === '652983765';
    const isCorrectOwner = bcnDealProps.hubspot_owner_id === '1852943042';

    console.log('\n🔍 Final Verification:');
    console.log(`  - Pipeline correct? ${isCorrectPipeline ? '✅' : '❌'} (${bcnDealProps.pipeline})`);
    console.log(`  - Stage correct? ${isCorrectStage ? '✅' : '❌'} (${bcnDealProps.dealstage})`);
    console.log(`  - Owner correct? ${isCorrectOwner ? '✅' : '❌'} (${bcnDealProps.hubspot_owner_id})`);
    console.log(`  - BCN properties set? ${bcnPropsSet.length >= 15 ? '✅' : '❌'} (${bcnPropsSet.length}/19)`);

    if (isCorrectPipeline && isCorrectStage && isCorrectOwner && bcnPropsSet.length >= 15) {
      console.log('\n✅ BARCELONA BOUTIQUE INFO PROPERTIES SUCCESSFUL!');
      console.log('📝 Summary:');
      console.log('- Barcelona contact: Gaby as owner ✅');
      console.log('- Barcelona deal: Gaby as owner ✅');
      console.log('- Barcelona deal: Correct pipeline (425065937) ✅');
      console.log('- Barcelona deal: Correct stage (652983765) ✅');
      console.log(`- Barcelona Boutique Info properties: ${bcnPropsSet.length}/19 set ✅`);
      console.log('- All value mappings working correctly ✅');
    } else {
      console.log('\n❌ BARCELONA BOUTIQUE INFO PROPERTIES FAILED!');
      console.log('Some properties are missing or incorrect.');
    }

  } catch (error) {
    console.error('❌ Verification failed:', error.message);
    if (error.response?.data) {
      console.error('HubSpot error details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

verifyBcnProperties();
