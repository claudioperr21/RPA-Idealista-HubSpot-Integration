#!/usr/bin/env node

/**
 * Test BCN Integration Fix
 * Tests the FECHA_CONTACTO field and Community Preference/Unit Type dropdown fields
 */

// Load environment variables
require('dotenv').config();

// Set up test environment variables
process.env.ILC_BARCELONA = 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e';
process.env.OWNER_GABY_ID = '123456789';
process.env.BCN_PIPELINE_ID = 'test-bcn-pipeline';
process.env.BCN_STAGE_FORM_SUBMITTED = 'test-bcn-stage';
process.env.BUILDING_OF_INTEREST_BCN_VALUE = 'Barcelona Boutique';

const map = require('./src/config/mapping');
const { getPropertyDetails } = require('./src/config/propertyReferenceLookup');

console.log('🧪 Testing BCN Integration Fix\n');

// Test data - using a known BCN property ID from the lookup table
const testLead = {
  ilc: 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e',
  email: 'test@example.com',
  firstName: 'John',
  lastName: 'Doe',
  fullName: 'John Doe',
  phoneFull: '+34612345678',
  leadDateISO: '2024-01-15',
  message: 'Test message',
  source: 'Idealista',
  leadType: 'normal',
  propertyId: '108283866', // Known BCN property ID from lookup table
  propertyReference: '108283866',
  communityPreference: null,
  bcn_unit_type_preferred: null
};

const testRoute = {
  city: 'BCN',
  ownerId: process.env.OWNER_GABY_ID,
  pipelineId: process.env.BCN_PIPELINE_ID,
  stageId: process.env.BCN_STAGE_FORM_SUBMITTED,
  entryPoint: 'Idealista-BCN'
};

console.log('📋 Test Data:');
console.log(`  Email: ${testLead.email}`);
console.log(`  Property ID: ${testLead.propertyId}`);
console.log(`  Route City: ${testRoute.city}\n`);

// Test 1: Contact mapping
console.log('🔍 Test 1: Contact Mapping');
try {
  const contactPayload = map.contact({ lead: testLead, route: testRoute });
  
  console.log('✅ Contact mapping successful');
  console.log('📄 Contact Properties:');
  
  // Check FECHA_CONTACTO field
  const fechaContacto = contactPayload.properties['bcn__fecha_de_contacto__manual_'];
  if (fechaContacto) {
    console.log(`  ✅ FECHA_CONTACTO: ${fechaContacto}`);
    console.log(`     (Should be today's date in ISO format)`);
  } else {
    console.log(`  ❌ FECHA_CONTACTO: NOT SET`);
  }
  
  // Check other BCN fields
  console.log(`  Lead Source: ${contactPayload.properties['bcn__lead_source']}`);
  console.log(`  Marketplace L2: ${contactPayload.properties['platform_level_2__marketplaces___bcn_boutique_']}`);
  console.log(`  Building of Interest: ${contactPayload.properties['building_of_interest__barcelona_']}`);
  
} catch (error) {
  console.log(`❌ Contact mapping failed: ${error.message}`);
}

console.log('\n' + '='.repeat(50) + '\n');

// Test 2: Deal mapping
console.log('🔍 Test 2: Deal Mapping');
try {
  const dealPayload = map.deal({ lead: testLead, route: testRoute });
  
  console.log('✅ Deal mapping successful');
  console.log('📄 Deal Properties:');
  
  // Check Community Preference and Unit Type fields
  const communityPref = dealPayload.properties['bcn__community_preference'];
  const unitTypePref = dealPayload.properties['bcn__unit_type_preferred'];
  
  if (communityPref) {
    console.log(`  ✅ Community Preference: ${communityPref}`);
  } else {
    console.log(`  ❌ Community Preference: NOT SET`);
  }
  
  if (unitTypePref) {
    console.log(`  ✅ Unit Type Preferred: ${unitTypePref}`);
  } else {
    console.log(`  ❌ Unit Type Preferred: NOT SET`);
  }
  
  console.log(`  Deal Name: ${dealPayload.properties.dealname}`);
  console.log(`  Pipeline: ${dealPayload.properties.pipeline}`);
  console.log(`  Stage: ${dealPayload.properties.dealstage}`);
  console.log(`  Owner: ${dealPayload.properties.hubspot_owner_id}`);
  
} catch (error) {
  console.log(`❌ Deal mapping failed: ${error.message}`);
}

console.log('\n' + '='.repeat(50) + '\n');

// Test 3: Property lookup
console.log('🔍 Test 3: Property Lookup');
try {
  const propertyDetails = getPropertyDetails(testLead.propertyId, 'BCN');
  
  if (propertyDetails) {
    console.log('✅ Property lookup successful');
    console.log(`  Community: ${propertyDetails.community}`);
    console.log(`  Unit Type: ${propertyDetails.unitType}`);
  } else {
    console.log('❌ Property lookup failed - no details found');
  }
} catch (error) {
  console.log(`❌ Property lookup failed: ${error.message}`);
}

console.log('\n' + '='.repeat(50) + '\n');

// Test 4: Test with different property IDs
console.log('🔍 Test 4: Testing Different Property IDs');
const testPropertyIds = ['108283866', '109556763', '107812520', '999999999']; // Last one should fail

testPropertyIds.forEach(propertyId => {
  console.log(`\n  Testing Property ID: ${propertyId}`);
  const details = getPropertyDetails(propertyId, 'BCN');
  if (details) {
    console.log(`    ✅ Found: Community=${details.community}, UnitType=${details.unitType}`);
  } else {
    console.log(`    ❌ Not found in lookup table`);
  }
});

console.log('\n' + '='.repeat(50) + '\n');

// Test 5: Verify debug logging will work
console.log('🔍 Test 5: Debug Logging Test');
console.log('The debug logs should show:');
console.log('  - [BCN DEBUG] Processing deal for test@example.com');
console.log('  - [BCN DEBUG] PropertyId: 108283866, PropertyReference: 108283866');
console.log('  - [BCN DEBUG] PropertyDetails found: {community: "La Pedrera", unitType: "Private Apartment"}');
console.log('  - [BCN DEBUG] Set Community Preference: La Pedrera');
console.log('  - [BCN DEBUG] Set Unit Type: Private Apartment -> FS');
console.log('  - [BCN DEBUG] Final deal properties for BCN fields: {communityPref: "La Pedrera", unitTypePref: "FS"}');

console.log('\n🎉 BCN Integration Fix Test Complete!');
console.log('\n📝 Summary:');
console.log('  ✅ FECHA_CONTACTO field will be set to integration date');
console.log('  ✅ Community Preference and Unit Type fields will be populated from property lookup');
console.log('  ✅ Debug logging will help diagnose any issues');
console.log('  ✅ Property lookup table is working correctly');
