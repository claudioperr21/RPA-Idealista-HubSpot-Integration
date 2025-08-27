require('dotenv/config');
const { getSupabase } = require('./src/clients/supabaseClient');
const NotificationService = require('./src/services/notificationService');
const log = require('./src/utils/logger');

async function investigateSystemStatus() {
  console.log('🔍 **RPA System Status Investigation**\n');
  
  try {
    const supabase = getSupabase();
    
    // 1. Check the last run from Supabase
    console.log('📊 **Checking Last Run Information**');
    const { data: lastRun, error: lastRunError } = await supabase
      .from('runs')
      .select('*')
      .order('started_at', { ascending: false })
      .limit(1)
      .single();
    
    if (lastRunError) {
      console.log('❌ Error fetching last run:', lastRunError.message);
      return;
    }
    
    if (!lastRun) {
      console.log('⚠️  No runs found in database');
      return;
    }
    
    console.log(`✅ Last run found:`);
    console.log(`   - Run ID: ${lastRun.id}`);
    console.log(`   - Started: ${lastRun.started_at}`);
    console.log(`   - Finished: ${lastRun.finished_at || 'Still running'}`);
    console.log(`   - Status: ${lastRun.finished_at ? 'Completed' : 'Running'}`);
    console.log(`   - New files: ${lastRun.new_files}`);
    console.log(`   - Processed files: ${lastRun.processed_files}`);
    console.log(`   - Leads claimed: ${lastRun.leads_claimed}`);
    console.log(`   - Leads skipped: ${lastRun.leads_skipped}`);
    console.log(`   - Leads failed: ${lastRun.leads_failed}`);
    
    // 2. Calculate time since last run
    const lastRunTime = new Date(lastRun.started_at);
    const now = new Date();
    const timeSinceLastRun = now - lastRunTime;
    const hoursSinceLastRun = timeSinceLastRun / (1000 * 60 * 60);
    const daysSinceLastRun = hoursSinceLastRun / 24;
    
    console.log(`\n⏰ **Time Analysis:**`);
    console.log(`   - Time since last run: ${hoursSinceLastRun.toFixed(2)} hours (${daysSinceLastRun.toFixed(2)} days)`);
    console.log(`   - Expected frequency: Every 5 minutes (scheduled)`);
    console.log(`   - Expected runs since last: ${Math.floor(hoursSinceLastRun * 12)} runs`);
    
    // 3. Check for recent run events
    console.log(`\n📋 **Recent Run Events:**`);
    const { data: recentEvents, error: eventsError } = await supabase
      .from('run_events')
      .select('*')
      .eq('run_id', lastRun.id)
      .order('ts', { ascending: false })
      .limit(10);
    
    if (eventsError) {
      console.log('❌ Error fetching run events:', eventsError.message);
    } else if (recentEvents && recentEvents.length > 0) {
      console.log(`   - Found ${recentEvents.length} recent events:`);
      recentEvents.forEach((event, index) => {
        console.log(`     ${index + 1}. [${event.level.toUpperCase()}] ${event.message} (${event.ts})`);
        if (event.payload) {
          console.log(`        Payload: ${JSON.stringify(event.payload)}`);
        }
      });
    } else {
      console.log('   - No recent events found');
    }
    
    // 4. Check for pending files
    console.log(`\n📁 **File Status Check:**`);
    const { data: pendingFiles, error: filesError } = await supabase
      .from('files')
      .select('*')
      .eq('status', 'pending')
      .order('received_at', { ascending: false });
    
    if (filesError) {
      console.log('❌ Error fetching pending files:', filesError.message);
    } else if (pendingFiles && pendingFiles.length > 0) {
      console.log(`   - Found ${pendingFiles.length} pending files:`);
      pendingFiles.slice(0, 5).forEach((file, index) => {
        console.log(`     ${index + 1}. ${file.filename} (received: ${file.received_at})`);
      });
      if (pendingFiles.length > 5) {
        console.log(`     ... and ${pendingFiles.length - 5} more files`);
      }
    } else {
      console.log('   - No pending files found');
    }
    
    // 5. Check for deadlettered files
    const { data: deadletterFiles, error: deadletterError } = await supabase
      .from('files')
      .select('*')
      .eq('status', 'deadletter')
      .order('received_at', { ascending: false })
      .limit(5);
    
    if (deadletterError) {
      console.log('❌ Error fetching deadletter files:', deadletterError.message);
    } else if (deadletterFiles && deadletterFiles.length > 0) {
      console.log(`   - Found ${deadletterFiles.length} deadlettered files:`);
      deadletterFiles.forEach((file, index) => {
        console.log(`     ${index + 1}. ${file.filename} (error: ${file.error?.message || 'Unknown'})`);
      });
    } else {
      console.log('   - No deadlettered files found');
    }
    
    // 6. Check recent leads
    console.log(`\n👥 **Recent Leads Check:**`);
    const { data: recentLeads, error: leadsError } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);
    
    if (leadsError) {
      console.log('❌ Error fetching recent leads:', leadsError.message);
    } else if (recentLeads && recentLeads.length > 0) {
      console.log(`   - Found ${recentLeads.length} recent leads:`);
      recentLeads.forEach((lead, index) => {
        console.log(`     ${index + 1}. ${lead.email} (${lead.route}) - ${lead.created_at}`);
      });
    } else {
      console.log('   - No recent leads found');
    }
    
    // 7. System Health Assessment
    console.log(`\n🏥 **System Health Assessment:**`);
    
    if (hoursSinceLastRun > 1) {
      console.log(`❌ **CRITICAL**: System appears to be down!`);
      console.log(`   - Last run was ${hoursSinceLastRun.toFixed(2)} hours ago`);
      console.log(`   - Expected runs every 5 minutes`);
      console.log(`   - Missing approximately ${Math.floor(hoursSinceLastRun * 12)} scheduled runs`);
      
      // Send critical notification
      await NotificationService.sendCritical(
        'RPA System Down - Investigation Required',
        `The RPA system has not run for ${hoursSinceLastRun.toFixed(2)} hours. Last run was at ${lastRun.started_at}`,
        null,
        {
          lastRunId: lastRun.id,
          lastRunTime: lastRun.started_at,
          hoursSinceLastRun: hoursSinceLastRun,
          expectedRuns: Math.floor(hoursSinceLastRun * 12)
        },
        null
      );
      
    } else if (hoursSinceLastRun > 0.5) {
      console.log(`⚠️  **WARNING**: System may be experiencing issues`);
      console.log(`   - Last run was ${hoursSinceLastRun.toFixed(2)} hours ago`);
      console.log(`   - This is longer than expected for a 5-minute schedule`);
      
      // Send warning notification
      await NotificationService.sendWarning(
        'RPA System Delay - Investigation Recommended',
        `The RPA system has not run for ${hoursSinceLastRun.toFixed(2)} hours. This may indicate an issue.`,
        {
          lastRunId: lastRun.id,
          lastRunTime: lastRun.started_at,
          hoursSinceLastRun: hoursSinceLastRun
        },
        null
      );
      
    } else {
      console.log(`✅ **HEALTHY**: System appears to be running normally`);
      console.log(`   - Last run was ${hoursSinceLastRun.toFixed(2)} hours ago`);
      console.log(`   - Within expected timeframe for 5-minute schedule`);
    }
    
    // 8. Recommendations
    console.log(`\n💡 **Recommendations:**`);
    if (hoursSinceLastRun > 1) {
      console.log(`   1. Check Fly.io deployment status: flyctl status`);
      console.log(`   2. Check application logs: flyctl logs`);
      console.log(`   3. Restart the application: flyctl restart`);
      console.log(`   4. Verify environment variables: flyctl secrets list`);
      console.log(`   5. Check HubSpot API connectivity`);
      console.log(`   6. Check Supabase connectivity`);
      console.log(`   7. Verify FTP server accessibility`);
    } else if (hoursSinceLastRun > 0.5) {
      console.log(`   1. Monitor the system for the next hour`);
      console.log(`   2. Check application logs for any errors`);
      console.log(`   3. Verify all external services are accessible`);
    } else {
      console.log(`   1. Continue monitoring as normal`);
      console.log(`   2. System appears to be functioning correctly`);
    }
    
  } catch (error) {
    console.error('❌ Investigation failed:', error.message);
    console.error(error.stack);
    
    // Send critical notification about investigation failure
    await NotificationService.sendCritical(
      'RPA System Investigation Failed',
      'Unable to investigate system status due to an error',
      error.stack,
      { error: error.message },
      null
    );
  }
}

// Run the investigation
investigateSystemStatus().then(() => {
  console.log('\n🔍 **Investigation Complete**');
  process.exit(0);
}).catch((error) => {
  console.error('❌ Investigation failed:', error);
  process.exit(1);
});
