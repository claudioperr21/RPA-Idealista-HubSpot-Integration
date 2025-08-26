// Test BCN Extended Fields and Contact Owner Assignment
const fs = require('fs');
const path = require('path');

// Set ALL environment variables for the test
process.env.HUBSPOT_PRIVATE_APP_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';
process.env.OWNER_JAIME_ID = '1845916920';
process.env.OWNER_GABY_ID = '1852943042';
process.env.MADRID_PIPELINE_ID = '569310661';
process.env.MADRID_STAGE_FORM_SUBMITTED = '850626548';
process.env.BCN_PIPELINE_ID = '425065937';
process.env.BCN_STAGE_ENQUIRE = '652983765';
process.env.LEAD_ORIGIN_PROP = 'rpa_lead_origin_high_level';
process.env.LEAD_ORIGIN_VALUE = 'ILS & Marketplaces';
process.env.ILC_MADRID = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958';
process.env.ILC_BARCELONA = 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e';

// Now import the modules after setting environment variables
const { parseFile } = require('./src/ingest/parseLeadFile');
const routeLead = require('./src/services/routeLead');
const { processLead } = require('./src/services/processLead');

async function testBcnExtendedFields() {
  console.log('🚀 Testing BCN Extended Fields and Contact Owner Assignment...\n');
  
  // Clear any existing deduplication store
  try {
    fs.unlinkSync('data/.ledger.json');
  } catch (e) {
    // File doesn't exist, that's fine
  }
  
  const inboxDir = path.resolve('data/inbox');
  const testFiles = [
    'madrid-complete-test.json',
    'barcelona-extended-test.json'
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
        
        // Verify owner assignment
        const expectedOwner = route.city === 'MAD' ? 'Jaime' : 'Gaby';
        const actualOwner = route.ownerId === process.env.OWNER_JAIME_ID ? 'Jaime' : 'Gaby';
        console.log(`   👤 Owner Assignment: ${actualOwner} (${expectedOwner === actualOwner ? '✅' : '❌'})`);
        
        // Show BCN extended fields if present
        if (route.city === 'BCN') {
          console.log(`   🏘️  BCN Extended Fields:`);
          if (lead.bcn_age_range) console.log(`      📊 Age Range: ${lead.bcn_age_range}`);
          if (lead.bcn_desired_checkin) console.log(`      📅 Desired Check-in: ${lead.bcn_desired_checkin}`);
          if (lead.bcn_desired_checkout) console.log(`      📅 Desired Check-out: ${lead.bcn_desired_checkout}`);
          if (lead.bcn_unit_type_preferred) console.log(`      🏠 Unit Type Preferred: ${lead.bcn_unit_type_preferred}`);
          if (lead.bcn_coliving_room_budget) console.log(`      💰 Coliving Budget: ${lead.bcn_coliving_room_budget}`);
          if (lead.bcn_type_of_apartment) console.log(`      🏢 Apartment Type: ${lead.bcn_type_of_apartment}`);
          if (lead.bcn_private_apartment_budget) console.log(`      💰 Private Apartment Budget: ${lead.bcn_private_apartment_budget}`);
          if (lead.bcn_desired_length_of_stay) console.log(`      ⏱️  Length of Stay: ${lead.bcn_desired_length_of_stay}`);
          if (lead.bcn_additional_message) console.log(`      💬 Additional Message: ${lead.bcn_additional_message.substring(0, 50)}...`);
        }
        
        // Process the lead (create contact and deal in HubSpot)
        const result = await processLead(lead, route);
        
        if (result && result.success !== false) {
          console.log(`   ✅ SUCCESS: Contact ${result.contact?.id}, Deal ${result.deal?.id}`);
          
          // Show contact properties
          if (result.contact?.properties) {
            console.log(`      📧 Contact: ${result.contact.properties.email}`);
            console.log(`      👤 Contact Owner ID: ${result.contact.properties.hubspot_owner_id || 'Not set'}`);
            console.log(`      🏷️  Entry Point: ${result.contact.properties.entry_point}`);
            console.log(`      📍 Lead Origin: ${result.contact.properties[process.env.LEAD_ORIGIN_PROP]}`);
            
            if (route.city === 'BCN') {
              console.log(`      🏘️  BCN Lead Source: ${result.contact.properties.bcn__lead_source || 'N/A'}`);
              console.log(`      🏪 BCN Marketplace Level 2: ${result.contact.properties.bcn_marketplace_level_2 || 'N/A'}`);
              console.log(`      📅 BCN Fecha de contacto: ${result.contact.properties.bcn__fecha_de_contacto__manual_ || 'N/A'}`);
              console.log(`      🏘️  Community Preference: ${result.contact.properties.bcn__community_preference || 'N/A'}`);
              
              // Show new BCN extended fields
              if (result.contact.properties.bcn__age_range) console.log(`      📊 BCN Age Range: ${result.contact.properties.bcn__age_range}`);
              if (result.contact.properties.bcn__desired_checkin_date) console.log(`      📅 BCN Desired Check-in: ${result.contact.properties.bcn__desired_checkin_date}`);
              if (result.contact.properties.bcn__desired_checkout_date) console.log(`      📅 BCN Desired Check-out: ${result.contact.properties.bcn__desired_checkout_date}`);
              if (result.contact.properties.bcn__unit_type_preferred) console.log(`      🏠 BCN Unit Type: ${result.contact.properties.bcn__unit_type_preferred}`);
              if (result.contact.properties.bcn__coliving_room_budget) console.log(`      💰 BCN Coliving Budget: ${result.contact.properties.bcn__coliving_room_budget}`);
              if (result.contact.properties.bcn__type_of_apartment) console.log(`      🏢 BCN Apartment Type: ${result.contact.properties.bcn__type_of_apartment}`);
              if (result.contact.properties.bcn__private_apartment_budget) console.log(`      💰 BCN Private Budget: ${result.contact.properties.bcn__private_apartment_budget}`);
              if (result.contact.properties.bcn__desired_length_of_stay) console.log(`      ⏱️  BCN Length of Stay: ${result.contact.properties.bcn__desired_length_of_stay}`);
              if (result.contact.properties.bcn__additional_message) console.log(`      💬 BCN Additional Message: ${result.contact.properties.bcn__additional_message.substring(0, 50)}...`);
            }
          }
          
          // Show deal properties
          if (result.deal?.properties) {
            console.log(`      💼 Deal: ${result.deal.properties.dealname}`);
            console.log(`      🏷️  Source: ${result.deal.properties.deal_source || 'N/A'}`);
            console.log(`      👤 Deal Owner ID: ${result.deal.properties.hubspot_owner_id || 'N/A'}`);
          }
        } else {
          console.log(`   ❌ FAILED: ${result?.error || 'Unknown error'}`);
        }
      }
      
    } catch (error) {
      console.log(`   ❌ ERROR processing ${filename}: ${error.message}`);
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('🎉 BCN EXTENDED FIELDS TEST SUMMARY');
  console.log('='.repeat(60));
  console.log('\n✅ Expected Results:');
  console.log('   - Madrid leads → Jaime (Owner ID: 1845916920)');
  console.log('   - Barcelona leads → Gaby (Owner ID: 1852943042)');
  console.log('   - Contact owners set via hubspot_owner_id');
  console.log('   - BCN extended fields populated when present in source data');
  console.log('   - All BCN-specific properties set correctly');
  console.log('\n📝 Check your HubSpot account for the created contacts and deals!');
}

testBcnExtendedFields().catch(console.error);
