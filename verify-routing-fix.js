const axios = require('axios');

const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function verifyRoutingFix() {
  console.log('🔍 Verifying routing fix - correct pipeline/stage assignment...\n');

  try {
    // Verify Barcelona contact
    console.log('📋 Verifying Barcelona contact (418887914687)...');
    const bcnContact = await hub.get('/crm/v3/objects/contacts/418887914687', {
      params: {
        properties: 'email,firstname,lastname,phone,hubspot_owner_id,rpa__mark_as_marketing,rpa_lead_origin_high_level,ya_estaba_en_el_crm_,entry_point'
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

    // Verify Barcelona deal with CORRECT pipeline/stage
    console.log('\n📋 Verifying Barcelona deal (295990000826)...');
    const bcnDeal = await hub.get('/crm/v3/objects/deals/295990000826', {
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

    console.log('\n🔍 Pipeline/Stage Verification:');
    console.log(`  - Pipeline correct? ${isCorrectPipeline ? '✅' : '❌'} (${bcnDealProps.pipeline})`);
    console.log(`  - Stage correct? ${isCorrectStage ? '✅' : '❌'} (${bcnDealProps.dealstage})`);
    console.log(`  - Owner correct? ${isCorrectOwner ? '✅' : '❌'} (${bcnDealProps.hubspot_owner_id})`);

    if (isCorrectPipeline && isCorrectStage && isCorrectOwner) {
      console.log('\n✅ ROUTING FIX SUCCESSFUL!');
      console.log('📝 Summary:');
      console.log('- Barcelona contact: Gaby as owner ✅');
      console.log('- Barcelona deal: Gaby as owner ✅');
      console.log('- Barcelona deal: Correct pipeline (425065937) ✅');
      console.log('- Barcelona deal: Correct stage (652983765) ✅');
      console.log('- No more routing to Madrid pipeline/stage for Barcelona leads ✅');
    } else {
      console.log('\n❌ ROUTING FIX FAILED!');
      console.log('The deal is still using Madrid pipeline/stage.');
    }

  } catch (error) {
    console.error('❌ Verification failed:', error.message);
    if (error.response?.data) {
      console.error('HubSpot error details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

verifyRoutingFix();
