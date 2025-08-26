// Set environment variables BEFORE requiring modules
process.env.ILC_MADRID = "ilc31ea33ed951f2d8ab58af499d415a180f4d3f958";
process.env.ILC_BARCELONA = "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e";
process.env.MADRID_PIPELINE_ID = "569310661";
process.env.MADRID_STAGE_FORM_SUBMITTED = "850626548";
process.env.BCN_PIPELINE_ID = "987654321";
process.env.BCN_STAGE_ENQUIRE = "123456789";
process.env.OWNER_JAIME_ID = "1845916920";
process.env.OWNER_GABY_ID = "987654321";

console.log('🚀 DEMONSTRATION: Earliest Date Preservation Feature\n');

console.log('📋 SCENARIO: Barcelona contact with multiple lead dates');
console.log('   - First lead: 2024-01-15T10:30:00Z (earliest)');
console.log('   - Second lead: 2024-01-16T14:20:00Z (newer)');
console.log('   - Third lead: 2024-01-14T09:15:00Z (earlier than first)\n');

console.log('🔄 EXPECTED BEHAVIOR:');
console.log('   1. First lead creates contact with date: 2024-01-15T10:30:00Z');
console.log('   2. Second lead updates contact but keeps date: 2024-01-15T10:30:00Z (earlier preserved)');
console.log('   3. Third lead updates contact and changes date to: 2024-01-14T09:15:00Z (new earliest)\n');

console.log('💡 IMPLEMENTATION DETAILS:');
console.log('   - When upserting a contact with 409 conflict (already exists)');
console.log('   - System fetches existing contact with bcn__fecha_de_contacto__manual_ property');
console.log('   - Compares existing date with new date');
console.log('   - Only updates if new date is EARLIER than existing date');
console.log('   - Otherwise, removes the date from the update payload\n');

console.log('✅ This ensures the "earliest contact date" is always preserved');
console.log('✅ Useful for tracking when a contact first showed interest');
console.log('✅ Prevents newer leads from overwriting the original contact date');
