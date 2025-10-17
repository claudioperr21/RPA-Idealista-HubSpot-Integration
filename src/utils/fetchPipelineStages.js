const axios = require('axios').default;

/**
 * Utility to fetch pipeline stages from HubSpot
 * Run this script to discover stage IDs for both Madrid and Barcelona pipelines
 */

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${process.env.HUBSPOT_PRIVATE_APP_TOKEN}` },
  timeout: 15000
});

async function fetchPipelineStages(pipelineId) {
  try {
    const { data } = await hub.get(`/crm/v3/pipelines/deals/${pipelineId}`);
    return data.stages || [];
  } catch (error) {
    console.error(`Error fetching stages for pipeline ${pipelineId}:`, error.message);
    throw error;
  }
}

async function findInactiveStageIds(pipelineId, targetStageNames) {
  const stages = await fetchPipelineStages(pipelineId);
  const inactiveStages = {};
  
  for (const stageName of targetStageNames) {
    const stage = stages.find(s => 
      s.label.toLowerCase().includes(stageName.toLowerCase())
    );
    if (stage) {
      inactiveStages[stageName] = stage.id;
    }
  }
  
  return inactiveStages;
}

async function getAllStages(pipelineId) {
  const stages = await fetchPipelineStages(pipelineId);
  return stages.map(s => ({ id: s.id, label: s.label, displayOrder: s.displayOrder }));
}

module.exports = {
  fetchPipelineStages,
  findInactiveStageIds,
  getAllStages
};

// CLI execution
if (require.main === module) {
  (async () => {
    require('dotenv').config();
    
    const MADRID_PIPELINE_ID = process.env.MADRID_PIPELINE_ID || '569310661';
    const BCN_PIPELINE_ID = process.env.BCN_PIPELINE_ID || '425065937';
    
    const targetStageNames = ['rejected', 'disqualified', 'repesca', 'lapsed'];
    
    console.log('\n🔍 Fetching Pipeline Stages from HubSpot...\n');
    
    // Madrid Pipeline
    console.log(`📍 MADRID PIPELINE (${MADRID_PIPELINE_ID}):`);
    console.log('─'.repeat(60));
    const madridStages = await getAllStages(MADRID_PIPELINE_ID);
    madridStages.forEach(stage => {
      const isTarget = targetStageNames.some(name => 
        stage.label.toLowerCase().includes(name.toLowerCase())
      );
      console.log(`  ${isTarget ? '→' : ' '} ${stage.label.padEnd(35)} (ID: ${stage.id})`);
    });
    
    console.log('\n📍 Inactive Stages for Madrid:');
    const madridInactive = await findInactiveStageIds(MADRID_PIPELINE_ID, targetStageNames);
    console.log(JSON.stringify(madridInactive, null, 2));
    
    // Barcelona Pipeline
    console.log(`\n📍 BARCELONA PIPELINE (${BCN_PIPELINE_ID}):`);
    console.log('─'.repeat(60));
    const bcnStages = await getAllStages(BCN_PIPELINE_ID);
    bcnStages.forEach(stage => {
      const isTarget = targetStageNames.some(name => 
        stage.label.toLowerCase().includes(name.toLowerCase())
      );
      console.log(`  ${isTarget ? '→' : ' '} ${stage.label.padEnd(35)} (ID: ${stage.id})`);
    });
    
    console.log('\n📍 Inactive Stages for Barcelona:');
    const bcnInactive = await findInactiveStageIds(BCN_PIPELINE_ID, targetStageNames);
    console.log(JSON.stringify(bcnInactive, null, 2));
    
    console.log('\n✅ Stage IDs fetched successfully!');
    console.log('\nAdd these to src/config/pipelines.js:');
    console.log(`
MADRID: {
  inactiveStageIds: ${JSON.stringify(Object.values(madridInactive))}
},
BCN: {
  inactiveStageIds: ${JSON.stringify(Object.values(bcnInactive))}
}
    `);
  })().catch(console.error);
}

