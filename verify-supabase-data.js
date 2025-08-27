require('dotenv/config');
const { getSupabase } = require('./src/clients/supabaseClient');

async function verifySupabaseData() {
  console.log('🔍 VERIFYING SUPABASE DATA\n');
  
  const supabase = getSupabase();

  try {
    // Check recent runs
    console.log('📊 Recent Runs:');
    const { data: runs } = await supabase
      .from('runs')
      .select('*')
      .order('started_at', { ascending: false })
      .limit(5);
    
    runs?.forEach(run => {
      console.log(`  Run ${run.id}: ${run.new_files} files, ${run.leads_claimed} claimed, ${run.leads_skipped} skipped, ${run.leads_failed} failed`);
      console.log(`    Started: ${run.started_at}, Finished: ${run.finished_at}`);
    });

    // Check recent files
    console.log('\n📁 Recent Files:');
    const { data: files } = await supabase
      .from('files')
      .select('*')
      .order('received_at', { ascending: false })
      .limit(5);
    
    files?.forEach(file => {
      console.log(`  ${file.filename}: ${file.status} (${file.received_at})`);
      if (file.error) {
        console.log(`    Error: ${JSON.stringify(file.error)}`);
      }
    });

    // Check recent leads
    console.log('\n👤 Recent Leads:');
    const { data: leads } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);
    
    leads?.forEach(lead => {
      console.log(`  ${lead.email}: ${lead.route} (${lead.created_at})`);
      console.log(`    Hash: ${lead.hash.substring(0, 16)}...`);
      console.log(`    Contact: ${lead.contact_id || 'N/A'}, Deal: ${lead.deal_id || 'N/A'}`);
    });

    // Check recent events
    console.log('\n📝 Recent Events:');
    const { data: events } = await supabase
      .from('run_events')
      .select('*')
      .order('ts', { ascending: false })
      .limit(10);
    
    events?.forEach(event => {
      console.log(`  [${event.level.toUpperCase()}] ${event.message}`);
      if (event.payload) {
        console.log(`    Payload: ${JSON.stringify(event.payload)}`);
      }
    });

    console.log('\n✅ Supabase data verification complete!');

  } catch (error) {
    console.error('❌ Error verifying Supabase data:', error.message);
    throw error;
  }
}

verifySupabaseData().catch(console.error);
