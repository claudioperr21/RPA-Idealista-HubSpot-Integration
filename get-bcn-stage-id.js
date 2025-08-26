// Get Barcelona Pipeline Stage ID
const axios = require('axios');

// Your HubSpot credentials
const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function getBcnStageId() {
  console.log('🔍 Getting Barcelona Pipeline Stage ID...\n');
  
  try {
    // Get Barcelona pipeline details
    const bcnPipelineId = '425065937';
    const pipelineResponse = await hub.get(`/crm/v3/pipelines/deals/${bcnPipelineId}`);
    const pipeline = pipelineResponse.data;
    
    console.log(`📋 Pipeline: ${pipeline.label} (ID: ${pipeline.id})`);
    console.log(`   Type: ${pipeline.pipelineType}`);
    console.log('\n   Stages:');
    
    pipeline.stages.forEach(stage => {
      console.log(`   📍 ${stage.label} (ID: ${stage.id})`);
      if (stage.label.toLowerCase().includes('enquire')) {
        console.log(`      ⭐ THIS IS THE ONE YOU NEED!`);
      }
    });
    
    // Find the Enquire stage
    const enquireStage = pipeline.stages.find(s => 
      s.label.toLowerCase().includes('enquire')
    );
    
    if (enquireStage) {
      console.log('\n' + '='.repeat(60));
      console.log('🎯 BARCELONA ENQUIRE STAGE FOUND!');
      console.log('='.repeat(60));
      console.log(`   Stage: ${enquireStage.label}`);
      console.log(`   ID: ${enquireStage.id}`);
      console.log('\n📝 Add this to your .env file:');
      console.log(`BCN_STAGE_ENQUIRE=${enquireStage.id}`);
    } else {
      console.log('\n❌ No "Enquire" stage found. Available stages:');
      pipeline.stages.forEach(stage => {
        console.log(`   - ${stage.label} (ID: ${stage.id})`);
      });
    }
    
  } catch (error) {
    console.error('❌ Failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

getBcnStageId();
