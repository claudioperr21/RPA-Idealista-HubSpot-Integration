// Test script for customerReference parsing logic
const { resolveCommunityFromRef, resolveUnitTypeFromRef } = require('./src/config/bcnCommunityMap');

console.log('🧪 Testing customerReference Parsing Logic\n');

// Test cases based on user requirements
const testCases = [
  {
    input: "Alquiler de piso en Calle de la Providència Vila de Gràcia, Barcelona",
    expectedCommunity: "Gracia",
    expectedUnitType: "Private Apartment"
  },
  {
    input: "Alquiler de habitación en Calle de Sardenya El Fort Pienc, Barcelona",
    expectedCommunity: "El Fort Pienc", 
    expectedUnitType: "Coliving Room"
  },
  {
    input: "Piso en Sagrada Familia, Barcelona",
    expectedCommunity: "Sagrada Familia",
    expectedUnitType: "Private Apartment"
  },
  {
    input: "Habitación en Poblenou, Barcelona",
    expectedCommunity: "Poblenou",
    expectedUnitType: "Coliving Room"
  },
  {
    input: "Apartment in Eixample, Barcelona",
    expectedCommunity: "Eixample",
    expectedUnitType: "Private Apartment"
  },
  {
    input: "Room in Born, Barcelona",
    expectedCommunity: "Born",
    expectedUnitType: "Coliving Room"
  },
  // Backward compatibility tests
  {
    input: "Sagrada Familia Community - Premium Property",
    expectedCommunity: "Sagrada Familia",
    expectedUnitType: null
  },
  {
    input: "Gracia Community",
    expectedCommunity: "Gracia",
    expectedUnitType: null
  }
];

console.log('📋 Test Results:');
console.log('='.repeat(80));

let passed = 0;
let failed = 0;

testCases.forEach((testCase, index) => {
  const actualCommunity = resolveCommunityFromRef(testCase.input);
  const actualUnitType = resolveUnitTypeFromRef(testCase.input);
  
  const communityMatch = actualCommunity === testCase.expectedCommunity;
  const unitTypeMatch = actualUnitType === testCase.expectedUnitType;
  const allMatch = communityMatch && unitTypeMatch;
  
  console.log(`\nTest ${index + 1}: ${allMatch ? '✅' : '❌'}`);
  console.log(`Input: "${testCase.input}"`);
  console.log(`Community: Expected "${testCase.expectedCommunity}" → Got "${actualCommunity}" ${communityMatch ? '✅' : '❌'}`);
  console.log(`Unit Type: Expected "${testCase.expectedUnitType}" → Got "${actualUnitType}" ${unitTypeMatch ? '✅' : '❌'}`);
  
  if (allMatch) {
    passed++;
  } else {
    failed++;
  }
});

console.log('\n' + '='.repeat(80));
console.log('📊 Summary:');
console.log(`✅ Passed: ${passed}`);
console.log(`❌ Failed: ${failed}`);
console.log(`📈 Success Rate: ${Math.round((passed / testCases.length) * 100)}%`);

if (failed === 0) {
  console.log('\n🎉 All tests passed! The customerReference parsing logic is working correctly.');
} else {
  console.log('\n⚠️  Some tests failed. Please review the parsing logic.');
}

// Demo of the parsing in action
console.log('\n🎬 Demo:');
console.log('='.repeat(40));

const demoRef1 = "Alquiler de piso en Calle de la Providència Vila de Gràcia, Barcelona";
const demoRef2 = "Alquiler de habitación en Calle de Sardenya El Fort Pienc, Barcelona";

console.log('\nExample 1:');
console.log(`Input: "${demoRef1}"`);
console.log(`→ Community: "${resolveCommunityFromRef(demoRef1)}"`);
console.log(`→ Unit Type: "${resolveUnitTypeFromRef(demoRef1)}"`);

console.log('\nExample 2:');
console.log(`Input: "${demoRef2}"`);
console.log(`→ Community: "${resolveCommunityFromRef(demoRef2)}"`);
console.log(`→ Unit Type: "${resolveUnitTypeFromRef(demoRef2)}"`);

console.log('\n✅ Testing complete!');
