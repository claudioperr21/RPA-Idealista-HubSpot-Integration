#!/usr/bin/env node

/**
 * Test BCN Integration Fix - Coliving Room Property
 * Tests with a Coliving Room property to ensure Unit Type mapping works correctly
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

console.log('🧪 Testing BCN Integration Fix - Coliving Room Property\n');

// Test data - using a Coliving Room property ID from the lookup table
const testLead = {
  ilc: 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e',
  email: 'test.coliving@example.com',
  firstName: 'Jane',
  lastName: 'Smith',
  fullName: 'Jane Smith',
  phoneFull: '+34698765432',
  leadDateISO: '2024-01-15',
  message: 'Test message for coliving room',
  source: 'Idealista',
  leadType: 'normal',
  propertyId: '109556763', // Coliving Room property ID from lookup table
  propertyReference: '109556763',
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

console.log('📋 Test Data (Coliving Room):');
console.log(`  Email: ${testLead.email}`);
console.log(`  Property ID: ${testLead.propertyId} (Sant Antoni Coliving Room)\n`);

// Test Deal mapping for Coliving Room
console.log('🔍 Testing Deal Mapping for Coliving Room Property');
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
    if (unitTypePref === 'CR') {
      console.log(`     ✅ Correctly mapped to "CR" for Coliving Room`);
    } else {
      console.log(`     ❌ Expected "CR" but got "${unitTypePref}"`);
    }
  } else {
    console.log(`  ❌ Unit Type Preferred: NOT SET`);
  }
  
} catch (error) {
  console.log(`❌ Deal mapping failed: ${error.message}`);
}

console.log('\n🎉 Coliving Room Test Complete!');
