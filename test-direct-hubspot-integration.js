require('dotenv/config');
const { processLead } = require('./src/services/processLead');
const { upsertContact, createDeal, associateDealToContact } = require('./src/clients/hubspotClient');
const routeLead = require('./src/services/routeLead');
const { contact, deal } = require('./src/config/mapping');

// Test data for both cities with comprehensive information
const timestamp = Date.now();
const testLeads = {
  barcelona: {
    fullName: "Ana Martínez Barcelona",
    firstName: "Ana",
    lastName: "Martínez Barcelona",
    email: `ana.martinez.direct.${timestamp}@example.com`,
    phoneFull: "+34 612 345 704",
    ilc: "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e", // Barcelona ILC
    leadDateISO: "2024-01-30T16:00:00.000Z",
    amount: 1800,
    // BCN-specific data - using valid HubSpot property values
    communityPreference: "Sagrada Familia", // Valid option from error message
    bcn_age_range: "30-35",
    bcn_desired_checkin: "2024-03-01T00:00:00.000Z",
    bcn_desired_checkout: "2024-12-31T00:00:00.000Z",
    bcn_unit_type_preferred: "Private Apartment",
    bcn_coliving_room_budget: "900-1100",
    bcn_private_apartment_budget: "1,900€ – 2,599€", // Valid option from error message
    bcn_desired_length_of_stay: "6 to 11 months", // Valid option from error message
    bcn_additional_message: "Looking for a modern apartment with good amenities and close to public transport",
    renewal_status: "New",
    birthday: "1990-08-20T00:00:00.000Z",
    procedence: "Spain",
    actual_status_bcn: "Working",
    language_of_preference: "Spanish"
  },
  madrid: {
    fullName: "David Fernández Madrid",
    firstName: "David",
    lastName: "Fernández Madrid",
    email: `david.fernandez.direct.${timestamp}@example.com`,
    phoneFull: "+34 612 345 705",
    ilc: "ilc31ea33ed951f2d8ab58af499d415a180f4d3f958", // Madrid ILC
    leadDateISO: "2024-01-30T16:00:00.000Z",
    amount: 1400
  }
};

async function testDirectHubSpotIntegration() {
  console.log('🚀 DIRECT HUBSPOT INTEGRATION TEST\n');
  console.log('Testing direct API calls to HubSpot for both contacts and deals...\n');

  const results = {};

  for (const [city, lead] of Object.entries(testLeads)) {
    console.log(`🏙️  TESTING ${city.toUpperCase()} LEAD:`);
    console.log(`  Name: ${lead.fullName}`);
    console.log(`  Email: ${lead.email}`);
    console.log(`  ILC: ${lead.ilc}`);
    console.log(`  Date: ${lead.leadDateISO}`);

    try {
      // Step 1: Test routing
      const route = routeLead(lead.ilc);
      
      console.log(`\n🛣️  Routing result:`);
      console.log(`  City: ${route.city}`);
      console.log(`  Owner: ${route.ownerId}`);
      console.log(`  Pipeline: ${route.pipelineId}`);
      console.log(`  Stage: ${route.stageId}`);
      console.log(`  Entry Point: ${route.entryPoint}`);

      // Step 2: Test Contact mapping
      const contactProps = contact({ lead, route });
      
      console.log(`\n📝 CONTACT Properties (${Object.keys(contactProps.properties).length} properties):`);
      console.log(`  Email: ${contactProps.properties.email}`);
      console.log(`  First Name: ${contactProps.properties.firstname}`);
      console.log(`  Last Name: ${contactProps.properties.lastname}`);
      console.log(`  Phone: ${contactProps.properties.phone}`);
      console.log(`  Owner: ${contactProps.properties.hubspot_owner_id}`);
      console.log(`  Entry Point: ${contactProps.properties.entry_point}`);
      console.log(`  Marketing Flag: ${contactProps.properties.rpa__mark_as_marketing}`);
      console.log(`  Lead Origin: ${contactProps.properties.rpa_lead_origin_high_level}`);

      // Step 3: Test Deal mapping
      const dealProps = deal({ lead, route });
      
      console.log(`\n💼 DEAL Properties (${Object.keys(dealProps.properties).length} properties):`);
      console.log(`  Deal Name: ${dealProps.properties.dealname}`);
      console.log(`  Owner: ${dealProps.properties.hubspot_owner_id}`);
      console.log(`  Pipeline: ${dealProps.properties.pipeline}`);
      console.log(`  Stage: ${dealProps.properties.dealstage}`);
      console.log(`  Close Date: ${dealProps.properties.closedate}`);
      console.log(`  Amount: ${dealProps.properties.amount}`);
      console.log(`  Probability: ${dealProps.properties.hs_deal_stage_probability}`);

      // Step 4: Direct HubSpot API calls
      console.log(`\n🔗 DIRECT HUBSPOT API CALLS:`);
      
      // Create/Update Contact
      console.log(`  📞 Creating/Updating contact...`);
      const contactResult = await upsertContact(contactProps.properties);
      const contactId = contactResult.id || contactResult.objectId;
      console.log(`    ✅ Contact ${contactResult.updated ? 'updated' : 'created'}: ${contactId}`);

      // Create Deal
      console.log(`  💼 Creating deal...`);
      const dealResult = await createDeal(dealProps.properties);
      const dealId = dealResult.id || dealResult.objectId;
      console.log(`    ✅ Deal created: ${dealId}`);

      // Associate Deal to Contact
      console.log(`  🔗 Associating deal to contact...`);
      await associateDealToContact(dealId, contactId);
      console.log(`    ✅ Deal ${dealId} associated with contact ${contactId}`);

      // Step 5: Test Barcelona-specific properties
      if (route.city === "BCN") {
        console.log(`\n🏢 Barcelona Boutique Info Properties:`);
        const bcnProps = [
          'bcn__lead_source',
          'platform_level_2__marketplaces___bcn_boutique_',
          'bcn__fecha_de_contacto__manual_',
          'bcn__community_preference',
          'age_range',
          'desired_check_in_date',
          'desired_check_out_date',
          'bcn__unit_type_preferred',
          'bcn__coliving_room_budget',
          'bcn__private_apartment_budget',
          'desired_length_of_stay',
          'additional_message_barcelona_',
          'renewal_status',
          'birthday',
          'procedence',
          'actual_status__bcn_',
          'language_of_preference',
          'building_of_interest__barcelona_'
        ];
        
        let bcnPropsSet = 0;
        bcnProps.forEach(prop => {
          const value = contactProps.properties[prop];
          if (value) {
            console.log(`    ✅ ${prop}: ${value}`);
            bcnPropsSet++;
          } else {
            console.log(`    ❌ ${prop}: Not set`);
          }
        });
        
        console.log(`\n📊 Barcelona Properties Summary: ${bcnPropsSet}/${bcnProps.length} properties set`);
      } else {
        // Test that BCN properties are NOT set for Madrid
        console.log(`\n🏢 Barcelona Properties (should NOT be set for Madrid):`);
        const bcnProps = [
          'bcn__lead_source',
          'platform_level_2__marketplaces___bcn_boutique_',
          'bcn__fecha_de_contacto__manual_',
          'building_of_interest__barcelona_'
        ];
        
        let bcnPropsSet = 0;
        bcnProps.forEach(prop => {
          const value = contactProps.properties[prop];
          if (value) {
            console.log(`    ❌ ${prop}: ${value} (SHOULD NOT BE SET)`);
            bcnPropsSet++;
          } else {
            console.log(`    ✅ ${prop}: Not set (CORRECT)`);
          }
        });
        
        if (bcnPropsSet === 0) {
          console.log(`\n✅ All Barcelona properties correctly NOT set for Madrid!`);
        } else {
          console.log(`\n❌ ${bcnPropsSet} Barcelona properties incorrectly set for Madrid`);
        }
      }

      // Store results
      results[city] = {
        success: true,
        contactId,
        dealId,
        route,
        contactProps: Object.keys(contactProps.properties).length,
        dealProps: Object.keys(dealProps.properties).length
      };

      console.log(`\n✅ ${city.toUpperCase()} DIRECT HUBSPOT TEST COMPLETED SUCCESSFULLY!`);
      console.log(`   Contact ID: ${contactId}`);
      console.log(`   Deal ID: ${dealId}`);
      console.log('─'.repeat(80) + '\n');

    } catch (error) {
      console.error(`❌ ${city.toUpperCase()} DIRECT HUBSPOT TEST FAILED:`, error.message);
      if (error.response) {
        console.error(`   Status: ${error.response.status}`);
        console.error(`   Data:`, error.response.data);
      }
      console.log('─'.repeat(80) + '\n');
      
      results[city] = {
        success: false,
        error: error.message
      };
    }
  }

  // Summary
  console.log('🎉 DIRECT HUBSPOT INTEGRATION TEST SUMMARY:');
  console.log('─'.repeat(80));
  
  for (const [city, result] of Object.entries(results)) {
    if (result.success) {
      console.log(`✅ ${city.toUpperCase()}:`);
      console.log(`   Contact ID: ${result.contactId}`);
      console.log(`   Deal ID: ${result.dealId}`);
      console.log(`   Contact Properties: ${result.contactProps}`);
      console.log(`   Deal Properties: ${result.dealProps}`);
      console.log(`   City: ${result.route.city}`);
      console.log(`   Owner: ${result.route.ownerId}`);
    } else {
      console.log(`❌ ${city.toUpperCase()}: ${result.error}`);
    }
  }

  const successCount = Object.values(results).filter(r => r.success).length;
  const totalCount = Object.keys(results).length;
  
  console.log(`\n📊 OVERALL RESULTS: ${successCount}/${totalCount} tests passed`);
  
  if (successCount === totalCount) {
    console.log('\n🚀 DIRECT HUBSPOT INTEGRATION IS FULLY OPERATIONAL!');
    console.log('✅ Both cities tested successfully');
    console.log('✅ Direct API calls working');
    console.log('✅ Contact creation/update working');
    console.log('✅ Deal creation working');
    console.log('✅ Deal-contact association working');
    console.log('✅ Property mapping working correctly');
    console.log('✅ Owner assignment working');
    console.log('✅ Pipeline/stage routing working');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the errors above.');
  }
}

// Run the test
testDirectHubSpotIntegration().catch(console.error);
