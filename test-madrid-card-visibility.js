require('dotenv/config');
const routeLead = require('./src/services/routeLead');
const { contact } = require('./src/config/mapping');

// Test data for Madrid lead (simulating parsed lead)
const testLead = {
  fullName: "Ana García Madrid",
  firstName: "Ana",
  lastName: "García Madrid",
  email: "ana.madrid.test@example.com",
  phoneFull: "+34 612 345 701",
  ilc: "ilc31ea33ed951f2d8ab58af499d415a180f4d3f958", // Madrid ILC
  leadDateISO: "2024-01-30T15:00:00.000Z",
  amount: null
};

async function testMadridCardVisibility() {
  console.log('🧪 Testing Madrid Card Visibility Integration...\n');

  try {
    console.log('📋 Test lead:');
    console.log(`  Name: ${testLead.fullName}`);
    console.log(`  Email: ${testLead.email}`);
    console.log(`  ILC: ${testLead.ilc}`);
    console.log(`  Date: ${testLead.leadDateISO}`);

    // Route the lead
    const route = routeLead(testLead.ilc);
    
    console.log('\n🛣️  Routing result:');
    console.log(`  City: ${route.city}`);
    console.log(`  Owner: ${route.ownerId}`);
    console.log(`  Pipeline: ${route.pipelineId}`);
    console.log(`  Stage: ${route.stageId}`);
    console.log(`  Entry Point: ${route.entryPoint}`);

    // Map to HubSpot properties
    const contactProps = contact({ lead: testLead, route });
    
    console.log('\n📝 Contact properties:');
    console.log(`  Email: ${contactProps.properties.email}`);
    console.log(`  First Name: ${contactProps.properties.firstname}`);
    console.log(`  Last Name: ${contactProps.properties.lastname}`);
    console.log(`  Owner: ${contactProps.properties.hubspot_owner_id}`);
    console.log(`  Entry Point: ${contactProps.properties.entry_point}`);
    
    // Check for Building of Interest property
    const buildingOfInterestProp = process.env.BUILDING_OF_INTEREST_BCN_PROP || "building_of_interest__barcelona_";
    const buildingOfInterestValue = process.env.BUILDING_OF_INTEREST_BCN_VALUE || "Barcelona Boutique";
    
    console.log('\n🎯 Card Visibility Properties:');
    console.log(`  Property: ${buildingOfInterestProp}`);
    console.log(`  Value: ${buildingOfInterestValue}`);
    console.log(`  Set on contact: ${contactProps.properties[buildingOfInterestProp] ? '❌ YES (SHOULD NOT BE SET)' : '✅ NO (CORRECT)'}`);
    
    if (!contactProps.properties[buildingOfInterestProp]) {
      console.log('  ✅ Card visibility property correctly NOT set for Madrid!');
    } else {
      console.log('  ❌ Card visibility property incorrectly set for Madrid');
    }

    // Check that BCN properties are NOT set for Madrid
    console.log('\n🏢 Barcelona Boutique Info Properties (should NOT be set for Madrid):');
    const bcnProps = [
      'bcn__lead_source',
      'platform_level_2__marketplaces___bcn_boutique_',
      'bcn__fecha_de_contacto__manual_',
      'platform_level_2__brokers___bcn_boutique_'
    ];
    
    let bcnPropsSet = 0;
    bcnProps.forEach(prop => {
      const value = contactProps.properties[prop];
      if (value) {
        console.log(`  ❌ ${prop}: ${value} (SHOULD NOT BE SET)`);
        bcnPropsSet++;
      } else {
        console.log(`  ✅ ${prop}: Not set (CORRECT)`);
      }
    });

    if (bcnPropsSet === 0) {
      console.log('\n✅ All Barcelona properties correctly NOT set for Madrid!');
    } else {
      console.log(`\n❌ ${bcnPropsSet} Barcelona properties incorrectly set for Madrid`);
    }

    console.log('\n✅ Test completed successfully!');
    console.log('\n📋 Summary:');
    console.log('- Madrid leads should NOT have Building of Interest property set');
    console.log('- Madrid leads should NOT have Barcelona Boutique Info properties set');
    console.log('- This ensures the Barcelona card only shows for Barcelona leads');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testMadridCardVisibility();
