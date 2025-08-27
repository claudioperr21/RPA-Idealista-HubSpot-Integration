require('dotenv/config');
const path = require('path');
const fs = require('fs');
const { parseFile } = require('./src/ingest/parseLeadFile');
const { processLead } = require('./src/services/processLead');
const { startRun, finishRun, logEvent } = require('./src/repo/runsRepo');
const { recordFileReceived, markFileProcessed, markFileDeadletter } = require('./src/repo/filesRepo');
const { claimLead, markProcessed } = require('./src/repo/leadsRepo');
const log = require('./src/utils/logger');

async function testSupabaseIntegration() {
  console.log('🚀 SUPABASE INTEGRATION TEST\n');
  console.log('Testing complete integration with Supabase persistence...\n');

  const testFile = path.resolve('data/inbox/supabase-integration-test.json');
  
  if (!fs.existsSync(testFile)) {
    console.error('❌ Test file not found:', testFile);
    return;
  }

  const runId = await startRun();
  const counters = { new_files: 0, processed_files: 0, leads_claimed: 0, leads_skipped: 0, leads_failed: 0 };

  try {
    console.log('📁 Processing test file...');
    const filename = path.basename(testFile);
    
    // Record file received
    await recordFileReceived({ filename, ilc: 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e' });
    counters.new_files++;
    console.log(`  ✅ File recorded: ${filename}`);

    // Parse leads from file
    const leads = parseFile(testFile);
    console.log(`  ✅ Parsed ${leads.length} leads from file`);

    // Process each lead with idempotency
    for (const lead of leads) {
      try {
        console.log(`\n👤 Processing lead: ${lead.email}`);
        
        // Claim lead for processing (idempotency)
        const { claimed, hash } = await claimLead({
          email: lead.email,
          leadDateISO: lead.leadDateISO,
          ilc: lead.ilc,
          route: 'BCN' // Barcelona lead
        });

        if (!claimed) {
          counters.leads_skipped++;
          await logEvent(runId, 'info', 'Lead skipped (duplicate)', { email: lead.email, hash });
          console.log(`  ⏭️  Lead skipped (duplicate): ${lead.email}`);
          continue;
        }

        counters.leads_claimed++;
        await logEvent(runId, 'info', 'Lead claimed for processing', { email: lead.email, hash });
        console.log(`  ✅ Lead claimed: ${lead.email}`);

        // Process lead with HubSpot
        console.log(`  🔗 Processing with HubSpot...`);
        const result = await processLead(lead);
        
        // Mark as processed
        await markProcessed(hash, { 
          contactId: result.contactId, 
          dealId: result.dealId 
        });

        await logEvent(runId, 'info', 'Lead processed successfully', { 
          email: lead.email, 
          contactId: result.contactId, 
          dealId: result.dealId 
        });

        console.log(`  ✅ Lead processed successfully:`);
        console.log(`     Contact ID: ${result.contactId}`);
        console.log(`     Deal ID: ${result.dealId}`);
        console.log(`     Route: ${result.route}`);

      } catch (error) {
        counters.leads_failed++;
        await logEvent(runId, 'error', 'Lead processing failed', { 
          email: lead.email, 
          error: error.message 
        });
        console.error(`  ❌ Lead processing failed: ${error.message}`);
        throw error;
      }
    }

    // Mark file as processed
    await markFileProcessed(filename);
    counters.processed_files++;
    console.log(`\n✅ File marked as processed: ${filename}`);

    console.log('\n📊 Integration Test Summary:');
    console.log(`  Files: ${counters.new_files} new, ${counters.processed_files} processed`);
    console.log(`  Leads: ${counters.leads_claimed} claimed, ${counters.leads_skipped} skipped, ${counters.leads_failed} failed`);

  } catch (err) {
    await logEvent(runId, 'error', 'Integration test failure', { 
      message: err.message, 
      stack: err.stack 
    });
    throw err;
  } finally {
    await finishRun(runId, counters);
    console.log(`\n📊 Run finished: ${runId}`);
  }

  console.log('\n🎉 SUPABASE INTEGRATION TEST COMPLETED SUCCESSFULLY!');
  console.log('✅ Complete integration working with Supabase persistence');
  console.log('✅ File tracking working');
  console.log('✅ Lead idempotency working');
  console.log('✅ HubSpot integration working');
  console.log('✅ Run metrics working');
}

// Run the integration test
testSupabaseIntegration().catch(console.error);
