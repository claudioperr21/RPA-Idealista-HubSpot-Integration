require('dotenv/config');
const routeLead = require('./src/services/routeLead');
const { contact } = require('./src/config/mapping');

// Test data for Barcelona lead (simulating parsed lead)
const testLead = {
  fullName: "Carlos Rodríguez Test",
  firstName: "Carlos",
  lastName: "Rodríguez Test",
  email: "carlos.card.test@example.com",
  phoneFull: "+34 612 345 700",
  ilc: "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e", // Barcelona ILC
  leadDateISO: "2024-01-30T15:00:00.000Z",
  amount: null
};

async function testBcnCardVisibility() {
  console.log('🧪 Testing Barcelona Card Visibility Integration...\n');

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
    console.log(`  Set on contact: ${contactProps.properties[buildingOfInterestProp] ? '✅ YES' : '❌ NO'}`);
    
    if (contactProps.properties[buildingOfInterestProp] === buildingOfInterestValue) {
      console.log('  ✅ Card visibility property correctly set!');
    } else {
      console.log('  ❌ Card visibility property not set correctly');
    }

    // Check other BCN properties
    console.log('\n🏢 Barcelona Boutique Info Properties:');
    const bcnProps = [
      'bcn__lead_source',
      'platform_level_2__marketplaces___bcn_boutique_',
      'bcn__fecha_de_contacto__manual_',
      'platform_level_2__brokers___bcn_boutique_'
    ];
    
    bcnProps.forEach(prop => {
      const value = contactProps.properties[prop];
      console.log(`  ${prop}: ${value || 'Not set'}`);
    });

    console.log('\n✅ Test completed successfully!');
    console.log('\n📋 Next Steps:');
    console.log('1. Create the "Building of Interest [BARCELONA]" property in HubSpot');
    console.log('2. Add "Node Barcelona" as an option if it\'s a dropdown');
    console.log('3. Set up conditional logic in Record customization');
    console.log('4. Run this test again to verify the property is set correctly');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testBcnCardVisibility();
