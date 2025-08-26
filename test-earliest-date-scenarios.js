// Set environment variables BEFORE requiring modules
process.env.ILC_MADRID = "ilc31ea33ed951f2d8ab58af499d415a180f4d3f958";
process.env.ILC_BARCELONA = "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e";
process.env.MADRID_PIPELINE_ID = "569310661";
process.env.MADRID_STAGE_FORM_SUBMITTED = "850626548";
process.env.BCN_PIPELINE_ID = "987654321";
process.env.BCN_STAGE_ENQUIRE = "123456789";
process.env.OWNER_JAIME_ID = "1845916920";
process.env.OWNER_GABY_ID = "987654321";

console.log('🚀 TEST: Earliest Date Preservation Scenarios\n');

// Test scenarios for the same Barcelona contact with multiple leads over time
const testScenarios = [
  {
    scenario: "First Lead (Earliest)",
    date: "2024-01-10T09:00:00Z",
    description: "First contact from this person - should set the date",
    expectedAction: "SET date (first contact)"
  },
  {
    scenario: "Second Lead (Newer)",
    date: "2024-01-15T14:30:00Z", 
    description: "Newer lead from same person - should preserve earlier date",
    expectedAction: "PRESERVE earlier date (2024-01-10)"
  },
  {
    scenario: "Third Lead (Even Newer)",
    date: "2024-01-20T16:45:00Z",
    description: "Even newer lead - should still preserve earliest date",
    expectedAction: "PRESERVE earliest date (2024-01-10)"
  },
  {
    scenario: "Fourth Lead (Earlier)",
    date: "2024-01-05T08:15:00Z",
    description: "Earlier lead found - should update to new earliest",
    expectedAction: "UPDATE to new earliest date (2024-01-05)"
  },
  {
    scenario: "Fifth Lead (Same as Earliest)",
    date: "2024-01-05T08:15:00Z",
    description: "Same date as current earliest - should preserve",
    expectedAction: "PRESERVE earliest date (2024-01-05)"
  }
];

console.log('📋 SCENARIO: Barcelona contact "maria.garcia@example.com" with multiple leads\n');

let currentEarliestDate = null;
let contactId = "12345"; // Simulated contact ID

testScenarios.forEach((scenario, index) => {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📅 SCENARIO ${index + 1}: ${scenario.scenario}`);
  console.log(`${'='.repeat(60)}`);
  
  console.log(`   Lead Date: ${scenario.date}`);
  console.log(`   Description: ${scenario.description}`);
  console.log(`   Expected Action: ${scenario.expectedAction}`);
  
  // Simulate the logic from hubspotClient.js
  const newDate = scenario.date;
  const existingDate = currentEarliestDate;
  
  console.log(`\n🔄 LOGIC SIMULATION:`);
  console.log(`   Existing Date: ${existingDate || 'None (new contact)'}`);
  console.log(`   New Date: ${newDate}`);
  
  if (!existingDate) {
    // First contact - set the date
    currentEarliestDate = newDate;
    console.log(`   ✅ RESULT: SET date to ${newDate} (first contact)`);
    console.log(`   📝 HubSpot Action: Create contact with bcn__fecha_de_contacto__manual_ = ${newDate}`);
  } else if (newDate < existingDate) {
    // New date is earlier - update
    currentEarliestDate = newDate;
    console.log(`   ✅ RESULT: UPDATE to new earliest date ${newDate}`);
    console.log(`   📝 HubSpot Action: Update contact with bcn__fecha_de_contacto__manual_ = ${newDate}`);
  } else {
    // New date is same or later - preserve existing
    console.log(`   ✅ RESULT: PRESERVE existing earliest date ${existingDate}`);
    console.log(`   📝 HubSpot Action: Update contact WITHOUT bcn__fecha_de_contacto__manual_ (removed from payload)`);
  }
  
  console.log(`   📊 Current Earliest Date: ${currentEarliestDate}`);
});

console.log(`\n${'='.repeat(60)}`);
console.log(`🎯 FINAL RESULT`);
console.log(`${'='.repeat(60)}`);

console.log(`\n📊 SUMMARY:`);
console.log(`   • Contact: maria.garcia@example.com`);
console.log(`   • Final Earliest Date: ${currentEarliestDate}`);
console.log(`   • Total Leads Processed: ${testScenarios.length}`);
console.log(`   • Date Updates: ${testScenarios.filter((s, i) => i === 0 || s.date < testScenarios[i-1].date).length}`);

console.log(`\n💡 IMPLEMENTATION DETAILS:`);
console.log(`   • When upserting contacts with 409 conflict (already exists)`);
console.log(`   • System fetches existing contact's bcn__fecha_de_contacto__manual_ property`);
console.log(`   • Compares existing date with new date`);
console.log(`   • Only updates if new date is EARLIER than existing date`);
console.log(`   • Otherwise, removes the date from the update payload`);

console.log(`\n✅ BENEFITS:`);
console.log(`   ✅ Always preserves the earliest contact date`);
console.log(`   ✅ Useful for tracking when a contact first showed interest`);
console.log(`   ✅ Prevents newer leads from overwriting the original contact date`);
console.log(`   ✅ Maintains data integrity for reporting and analytics`);
