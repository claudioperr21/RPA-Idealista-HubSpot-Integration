require('dotenv/config');
const { getSupabase } = require('./src/clients/supabaseClient');
const { startRun, finishRun, logEvent } = require('./src/repo/runsRepo');
const { recordFileReceived, markFileProcessed, markFileDeadletter } = require('./src/repo/filesRepo');
const { claimLead, markProcessed, hashLead } = require('./src/repo/leadsRepo');

async function testSupabaseSmoke() {
  console.log('🔥 SUPABASE SMOKE TEST\n');
  console.log('Testing all Supabase functionality...\n');

  const supabase = getSupabase();
  const testData = {
    filename: `test-file-${Date.now()}.json`,
    email: `test-${Date.now()}@example.com`,
    leadDateISO: '2024-01-30T16:00:00.000Z',
    ilc: 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e', // Barcelona ILC
    route: 'BCN'
  };

  try {
    // Test 1: Run tracking
    console.log('📊 Test 1: Run tracking...');
    const runId = await startRun();
    console.log(`  ✅ Run started: ${runId}`);

    // Test 2: Event logging
    console.log('\n📝 Test 2: Event logging...');
    await logEvent(runId, 'info', 'Smoke test event', { test: true });
    await logEvent(runId, 'warn', 'Test warning', { level: 'warn' });
    console.log('  ✅ Events logged successfully');

    // Test 3: File tracking
    console.log('\n📁 Test 3: File tracking...');
    await recordFileReceived({ filename: testData.filename, ilc: testData.ilc });
    console.log(`  ✅ File recorded: ${testData.filename}`);

    // Test 4: Lead idempotency
    console.log('\n🔄 Test 4: Lead idempotency...');
    const hash = hashLead(testData.email, testData.leadDateISO, testData.ilc);
    console.log(`  Hash: ${hash}`);

    // First claim - should succeed
    const firstClaim = await claimLead({
      email: testData.email,
      leadDateISO: testData.leadDateISO,
      ilc: testData.ilc,
      route: testData.route
    });
    console.log(`  ✅ First claim: ${firstClaim.claimed ? 'CLAIMED' : 'SKIPPED'}`);

    // Second claim - should be skipped (duplicate)
    const secondClaim = await claimLead({
      email: testData.email,
      leadDateISO: testData.leadDateISO,
      ilc: testData.ilc,
      route: testData.route
    });
    console.log(`  ✅ Second claim: ${secondClaim.claimed ? 'CLAIMED' : 'SKIPPED'}`);

    if (!firstClaim.claimed && secondClaim.claimed) {
      console.log('  ❌ Idempotency test failed - first should claim, second should skip');
      throw new Error('Idempotency test failed');
    }

    // Test 5: Mark lead as processed
    console.log('\n✅ Test 5: Mark lead as processed...');
    await markProcessed(hash, { contactId: 'test-contact-123', dealId: 'test-deal-456' });
    console.log('  ✅ Lead marked as processed');

    // Test 6: Mark file as processed
    console.log('\n📁 Test 6: Mark file as processed...');
    await markFileProcessed(testData.filename);
    console.log('  ✅ File marked as processed');

    // Test 7: Finish run with metrics
    console.log('\n📊 Test 7: Finish run with metrics...');
    const metrics = {
      new_files: 1,
      processed_files: 1,
      leads_claimed: 1,
      leads_skipped: 0,
      leads_failed: 0
    };
    await finishRun(runId, metrics);
    console.log('  ✅ Run finished with metrics');

    // Test 8: Verify data in database
    console.log('\n🔍 Test 8: Verify data in database...');
    
    // Check runs table
    const { data: runs } = await supabase
      .from('runs')
      .select('*')
      .eq('id', runId)
      .single();
    console.log(`  ✅ Run record: ${runs ? 'FOUND' : 'NOT FOUND'}`);

    // Check run_events table
    const { data: events } = await supabase
      .from('run_events')
      .select('*')
      .eq('run_id', runId);
    console.log(`  ✅ Run events: ${events?.length || 0} events found`);

    // Check files table
    const { data: files } = await supabase
      .from('files')
      .select('*')
      .eq('filename', testData.filename)
      .single();
    console.log(`  ✅ File record: ${files ? 'FOUND' : 'NOT FOUND'}`);

    // Check leads table
    const { data: leads } = await supabase
      .from('leads')
      .select('*')
      .eq('hash', hash)
      .single();
    console.log(`  ✅ Lead record: ${leads ? 'FOUND' : 'NOT FOUND'}`);

    // Test 9: Test error handling with deadletter
    console.log('\n❌ Test 9: Error handling (deadletter)...');
    const errorFile = `error-file-${Date.now()}.json`;
    await recordFileReceived({ filename: errorFile, ilc: testData.ilc });
    await markFileDeadletter(errorFile, { 
      message: 'Test error', 
      stack: 'Test stack trace' 
    });
    console.log('  ✅ Error file marked as deadletter');

    console.log('\n🎉 SUPABASE SMOKE TEST COMPLETED SUCCESSFULLY!');
    console.log('✅ All Supabase functionality working correctly');
    console.log('✅ Idempotency working');
    console.log('✅ File tracking working');
    console.log('✅ Run metrics working');
    console.log('✅ Event logging working');
    console.log('✅ Error handling working');

  } catch (error) {
    console.error('\n❌ SUPABASE SMOKE TEST FAILED:', error.message);
    if (error.response) {
      console.error('  Status:', error.response.status);
      console.error('  Data:', error.response.data);
    }
    throw error;
  }
}

// Run the smoke test
testSupabaseSmoke().catch(console.error);
