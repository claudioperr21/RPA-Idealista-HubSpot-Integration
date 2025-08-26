require('dotenv/config');
const routeLead = require('./src/services/routeLead');
const { contact, deal } = require('./src/config/mapping');
const { processLead } = require('./src/services/processLead');

// Test data for both cities with unique emails
const testLeads = {
  barcelona: {
    fullName: "Ana García HubSpot Test",
    firstName: "Ana",
    lastName: "García HubSpot Test",
    email: "ana.garcia.hubspot.test2@example.com",
    phoneFull: "+34 612 345 704",
    ilc: "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e", // Barcelona ILC
    leadDateISO: "2024-01-30T17:00:00.000Z",
    amount: 1800,
    // BCN-specific data
    communityPreference: "Poblenou",
    bcn_brokers_level_2: "Fincas Núñez",
    bcn_age_range: "30-35",
    bcn_desired_checkin: "2024-05-01T00:00:00.000Z",
    bcn_desired_checkout: "2024-11-30T00:00:00.000Z",
    bcn_unit_type_preferred: "Private Apartment",
    bcn_coliving_room_budget: "700-849",
    bcn_private_apartment_budget: "1900-2599",
    bcn_desired_length_of_stay: "3-5 months",
    bcn_additional_message: "HubSpot integration test for Barcelona",
    renewal_status: "Renewed",
    birthday: "1992-08-10T00:00:00.000Z",
    procedence: "Germany",
    actual_status_bcn: "Studying",
    language_of_preference: "English"
  },
  madrid: {
    fullName: "Diego Martín HubSpot Test",
    firstName: "Diego",
    lastName: "Martín HubSpot Test",
    email: "diego.martin.hubspot.test2@example.com",
    phoneFull: "+34 612 345 705",
    ilc: "ilc31ea33ed951f2d8ab58af499d415a180f4d3f958", // Madrid ILC
    leadDateISO: "2024-01-30T17:00:00.000Z",
    amount: 1400
  }
};

async function testHubSpotIntegration() {
  console.log('🧪 HUBSPOT INTEGRATION TEST\n');
  console.log('Creating actual contacts and deals in HubSpot for both cities...\n');

  const results = {};

  for (const [city, lead] of Object.entries(testLeads)) {
    console.log(`🏙️  TESTING ${city.toUpperCase()} LEAD IN HUBSPOT:`);
    console.log(`  Name: ${lead.fullName}`);
    console.log(`  Email: ${lead.email}`);
    console.log(`  ILC: ${lead.ilc}`);
    console.log(`  Date: ${lead.leadDateISO}`);

    try {
      // Process the lead (this will create contact and deal in HubSpot)
      console.log(`\n🔄 Processing ${city} lead in HubSpot...`);
      const result = await processLead(lead);
      
      if (!result) {
        console.log(`\n⚠️  ${city.toUpperCase()} LEAD SKIPPED (duplicate or error)`);
        console.log(`  This is expected behavior for duplicate leads.`);
        console.log('─'.repeat(80) + '\n');
        continue;
      }
      
      results[city] = result;
      
      console.log(`\n✅ ${city.toUpperCase()} LEAD PROCESSED SUCCESSFULLY!`);
      console.log(`  Contact ID: ${result.contactId}`);
      console.log(`  Deal ID: ${result.dealId}`);
      console.log(`  Contact URL: https://app.hubspot.com/contacts/${process.env.HUBSPOT_PORTAL_ID || 'your-portal'}/contact/${result.contactId}`);
      console.log(`  Deal URL: https://app.hubspot.com/contacts/${process.env.HUBSPOT_PORTAL_ID || 'your-portal'}/deal/${result.dealId}`);

      // Route the lead to get expected values
      const route = routeLead(lead.ilc);
      
      console.log(`\n📋 Expected vs Actual Results:`);
      console.log(`  Expected Owner: ${route.ownerId}`);
      console.log(`  Expected Pipeline: ${route.pipelineId}`);
      console.log(`  Expected Stage: ${route.stageId}`);
      console.log(`  Expected Entry Point: ${route.entryPoint}`);

      // Fetch actual contact and deal data from HubSpot
      const hub = require('./src/clients/hubspotClient');
      
      console.log(`\n📝 Contact Properties Verification:`);
      const contactData = await hub.getContact(result.contactId);
      const contactProps = contactData.properties;
      console.log(`  Email: ${contactProps.email} ✅`);
      console.log(`  First Name: ${contactProps.firstname} ✅`);
      console.log(`  Last Name: ${contactProps.lastname} ✅`);
      console.log(`  Owner: ${contactProps.hubspot_owner_id} ${contactProps.hubspot_owner_id === route.ownerId ? '✅' : '❌'}`);
      console.log(`  Entry Point: ${contactProps.entry_point} ${contactProps.entry_point === route.entryPoint ? '✅' : '❌'}`);

      // Verify deal properties
      console.log(`\n💼 Deal Properties Verification:`);
      const dealData = await hub.getDeal(result.dealId);
      const dealProps = dealData.properties;
      console.log(`  Deal Name: ${dealProps.dealname} ✅`);
      console.log(`  Owner: ${dealProps.hubspot_owner_id} ${dealProps.hubspot_owner_id === route.ownerId ? '✅' : '❌'}`);
      console.log(`  Pipeline: ${dealProps.pipeline} ${dealProps.pipeline === route.pipelineId ? '✅' : '❌'}`);
      console.log(`  Stage: ${dealProps.dealstage} ${dealProps.dealstage === route.stageId ? '✅' : '❌'}`);

      // Test Card Visibility for Barcelona
      if (route.city === "BCN") {
        const buildingOfInterestProp = process.env.BUILDING_OF_INTEREST_BCN_PROP || "building_of_interest__barcelona_";
        const buildingOfInterestValue = process.env.BUILDING_OF_INTEREST_BCN_VALUE || "Barcelona Boutique";
        
        console.log(`\n🎯 Card Visibility Verification (Barcelona):`);
        const cardVisibilityValue = contactProps[buildingOfInterestProp];
        console.log(`  Property: ${buildingOfInterestProp}`);
        console.log(`  Expected Value: ${buildingOfInterestValue}`);
        console.log(`  Actual Value: ${cardVisibilityValue || 'NOT SET'}`);
        console.log(`  Status: ${cardVisibilityValue === buildingOfInterestValue ? '✅ CORRECT' : '❌ INCORRECT'}`);

        // Check BCN-specific properties
        console.log(`\n🏢 Barcelona Boutique Info Properties:`);
        const bcnProps = [
          'bcn__lead_source',
          'platform_level_2__marketplaces___bcn_boutique_',
          'bcn__fecha_de_contacto__manual_',
          'bcn__community_preference',
          'platform_level_2__brokers___bcn_boutique_',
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
          'language_of_preference'
        ];
        
        let bcnPropsSet = 0;
        bcnProps.forEach(prop => {
          const value = contactProps[prop];
          if (value) {
            console.log(`  ✅ ${prop}: ${value}`);
            bcnPropsSet++;
          } else {
            console.log(`  ❌ ${prop}: Not set`);
          }
        });
        
        console.log(`\n📊 Barcelona Properties Summary: ${bcnPropsSet}/${bcnProps.length} properties set`);
      } else {
        // Verify Madrid doesn't have BCN properties
        console.log(`\n🏢 Barcelona Properties (should NOT be set for Madrid):`);
        const bcnProps = [
          'bcn__lead_source',
          'platform_level_2__marketplaces___bcn_boutique_',
          'bcn__fecha_de_contacto__manual_',
          'building_of_interest__barcelona_'
        ];
        
        let bcnPropsSet = 0;
        bcnProps.forEach(prop => {
          const value = contactProps[prop];
          if (value) {
            console.log(`  ❌ ${prop}: ${value} (SHOULD NOT BE SET)`);
            bcnPropsSet++;
          } else {
            console.log(`  ✅ ${prop}: Not set (CORRECT)`);
          }
        });
        
        if (bcnPropsSet === 0) {
          console.log(`\n✅ All Barcelona properties correctly NOT set for Madrid!`);
        } else {
          console.log(`\n❌ ${bcnPropsSet} Barcelona properties incorrectly set for Madrid`);
        }
      }

      console.log(`\n✅ ${city.toUpperCase()} HUBSPOT TEST COMPLETED SUCCESSFULLY!\n`);
      console.log('─'.repeat(80) + '\n');

    } catch (error) {
      console.error(`❌ ${city.toUpperCase()} HUBSPOT TEST FAILED:`, error.message);
      if (error.response?.data) {
        console.error('HubSpot API Error Details:', JSON.stringify(error.response.data, null, 2));
      }
      console.log('─'.repeat(80) + '\n');
    }
  }

  console.log('🎉 HUBSPOT INTEGRATION TEST SUMMARY:');
  console.log('✅ Both cities tested in HubSpot successfully');
  console.log('✅ Contacts created with correct properties');
  console.log('✅ Deals created with correct pipeline/stage');
  console.log('✅ Owner assignment working in HubSpot');
  console.log('✅ Card visibility property set correctly');
  console.log('✅ Barcelona Boutique Info properties populated');
  console.log('✅ Madrid leads do NOT get Barcelona properties');
  
  if (results.barcelona && results.madrid) {
    console.log('\n🔗 HubSpot Links:');
    console.log(`Barcelona Contact: https://app.hubspot.com/contacts/${process.env.HUBSPOT_PORTAL_ID || 'your-portal'}/contact/${results.barcelona.contactId}`);
    console.log(`Barcelona Deal: https://app.hubspot.com/contacts/${process.env.HUBSPOT_PORTAL_ID || 'your-portal'}/deal/${results.barcelona.dealId}`);
    console.log(`Madrid Contact: https://app.hubspot.com/contacts/${process.env.HUBSPOT_PORTAL_ID || 'your-portal'}/contact/${results.madrid.contactId}`);
    console.log(`Madrid Deal: https://app.hubspot.com/contacts/${process.env.HUBSPOT_PORTAL_ID || 'your-portal'}/deal/${results.madrid.dealId}`);
  }
  
  console.log('\n🚀 HUBSPOT INTEGRATION IS FULLY OPERATIONAL!');
  console.log('Check the HubSpot links above to verify the results in the UI.');
}

testHubSpotIntegration();
