// Test Real Integration - Final Version
const fs = require('fs');
const path = require('path');

// Set ALL environment variables for the test
process.env.HUBSPOT_PRIVATE_APP_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';
process.env.OWNER_JAIME_ID = '1845916920';
process.env.OWNER_GABY_ID = '1852943042';
process.env.MADRID_PIPELINE_ID = '569310661';
process.env.MADRID_STAGE_FORM_SUBMITTED = '850626548';
process.env.BCN_PIPELINE_ID = '425065937';
process.env.BCN_STAGE_ENQUIRE = '720711125';
process.env.LEAD_ORIGIN_PROP = 'rpa_lead_origin_high_level';
process.env.LEAD_ORIGIN_VALUE = 'ILS & Marketplaces';
process.env.ILC_MADRID = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958';
process.env.ILC_BARCELONA = 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e';

// Now import the modules after setting environment variables
const { parseFile } = require('./src/ingest/parseLeadFile');
const routeLead = require('./src/services/routeLead');
const { processLead } = require('./src/services/processLead');

async function testRealIntegration() {
  console.log('🚀 Testing Real Integration - Creating Contacts and Deals in HubSpot...\n');
  
  const inboxDir = path.resolve('data/inbox');
  const testFiles = [
    'madrid-test-new.json',
    'barcelona-test-new.json', 
    'barcelona-gracia-test-new.json'
  ];
  
  console.log('📋 Processing test files:');
  
  for (const filename of testFiles) {
    const filepath = path.join(inboxDir, filename);
    
    if (!fs.existsSync(filepath)) {
      console.log(`   ❌ ${filename} - File not found`);
      continue;
    }
    
    console.log(`\n🔧 Processing: ${filename}`);
    
    try {
      // Parse the lead file
      const leads = parseFile(filepath);
      console.log(`   📊 Found ${leads.length} leads`);
      
      // Process each lead
      for (const lead of leads) {
        console.log(`   👤 Processing lead: ${lead.fullName} (${lead.email})`);
        
        // Route the lead using the ILC code
        const route = routeLead(lead.ilc);
        console.log(`   🎯 Route: ${route.city} → Owner ID: ${route.ownerId}, Pipeline: ${route.pipelineId}`);
        
        // Process the lead (create contact and deal in HubSpot)
        const result = await processLead(lead, route);
        
        if (result.success) {
          console.log(`   ✅ SUCCESS: Contact ${result.contact.id}, Deal ${result.deal.id}`);
          
          // Show contact properties
          if (result.contact.properties) {
            console.log(`      📧 Contact: ${result.contact.properties.email}`);
            console.log(`      🏷️  Entry Point: ${result.contact.properties.entry_point}`);
            console.log(`      📍 Lead Origin: ${result.contact.properties[process.env.LEAD_ORIGIN_PROP]}`);
            
            if (route.city === 'BCN' && result.contact.properties.bcn__community_preference) {
              console.log(`      🏘️  Community: ${result.contact.properties.bcn__community_preference}`);
            }
          }
          
          // Show deal properties
          if (result.deal.properties) {
            console.log(`      💼 Deal: ${result.deal.properties.dealname}`);
            console.log(`      🏷️  Source: ${result.deal.properties.deal_source || 'N/A'}`);
          }
        } else {
          console.log(`   ❌ FAILED: ${result.error}`);
        }
      }
      
    } catch (error) {
      console.log(`   ❌ ERROR processing ${filename}: ${error.message}`);
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('🎉 REAL INTEGRATION TEST COMPLETE!');
  console.log('='.repeat(60));
  console.log('\n📝 Check your HubSpot account for:');
  console.log('   - New contacts with lead origin "ILS & Marketplaces"');
  console.log('   - New deals in Madrid and Barcelona pipelines');
  console.log('   - Barcelona contacts with community preferences');
  console.log('   - All deals with "Idealista" badge');
}

testRealIntegration().catch(console.error);
