require('dotenv/config');
const { getSupabase } = require('../clients/supabaseClient');
const { ensureContactProps, ensureDealProps } = require('../utils/hubspotSchema');
const NotificationService = require('../services/notificationService');
const log = require('../utils/logger');

async function healthCheck() {
  console.log('🏥 RPA SYSTEM HEALTH CHECK\n');
  
  const startTime = Date.now();
  const results = {
    hubspot: { status: 'unknown', error: null },
    supabase: { status: 'unknown', error: null },
    ftp: { status: 'unknown', error: null },
    email: { status: 'unknown', error: null }
  };
  
  try {
    // Check 1: HubSpot connectivity
    console.log('🔗 Checking HubSpot connectivity...');
    try {
      await ensureContactProps();
      await ensureDealProps();
      results.hubspot.status = 'healthy';
      console.log('  ✅ HubSpot: Connected and properties verified');
    } catch (error) {
      results.hubspot.status = 'error';
      results.hubspot.error = error.message;
      console.log(`  ❌ HubSpot: ${error.message}`);
    }
    
    // Check 2: Supabase connectivity
    console.log('\n🗄️  Checking Supabase connectivity...');
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase.from('runs').select('id').limit(1);
      if (error) throw error;
      results.supabase.status = 'healthy';
      console.log('  ✅ Supabase: Connected and database accessible');
    } catch (error) {
      results.supabase.status = 'error';
      results.supabase.error = error.message;
      console.log(`  ❌ Supabase: ${error.message}`);
    }
    
    // Check 3: FTP connectivity (basic check)
    console.log('\n📁 Checking FTP connectivity...');
    try {
      const ftp = require('basic-ftp');
      const client = new ftp.Client();
      client.ftp.verbose = false;
      
      await client.access({
        host: process.env.FTP_HOST,
        user: process.env.FTP_USER,
        password: process.env.FTP_PASSWORD,
        secure: false
      });
      
      await client.list();
      client.close();
      
      results.ftp.status = 'healthy';
      console.log('  ✅ FTP: Connected and accessible');
    } catch (error) {
      results.ftp.status = 'error';
      results.ftp.error = error.message;
      console.log(`  ❌ FTP: ${error.message}`);
    }
    
    // Check 4: Email notification system
    console.log('\n📧 Checking email notification system...');
    try {
      if (process.env.EMAIL_ENABLED === 'true') {
                 // Test email configuration without sending
         const { createTransport } = require('nodemailer');
         const transporter = createTransport({
          service: process.env.EMAIL_PROVIDER || 'gmail',
          auth: {
            user: process.env.EMAIL_USER,
            pass: (process.env.EMAIL_APP_PASSWORD || '').replace(/\s+/g, '')
          }
        });
        
        await transporter.verify();
        results.email.status = 'healthy';
        console.log('  ✅ Email: Configuration valid and ready');
      } else {
        results.email.status = 'disabled';
        console.log('  ⚠️  Email: Notifications disabled');
      }
    } catch (error) {
      results.email.status = 'error';
      results.email.error = error.message;
      console.log(`  ❌ Email: ${error.message}`);
    }
    
    // Calculate overall health
    const duration = Date.now() - startTime;
    const healthyServices = Object.values(results).filter(r => r.status === 'healthy').length;
    const totalServices = Object.keys(results).length;
    const overallHealth = healthyServices === totalServices ? 'healthy' : 'degraded';
    
    console.log('\n📊 HEALTH CHECK SUMMARY');
    console.log(`⏱️  Duration: ${duration}ms`);
    console.log(`🏥 Overall Status: ${overallHealth.toUpperCase()}`);
    console.log(`✅ Healthy Services: ${healthyServices}/${totalServices}`);
    
    Object.entries(results).forEach(([service, result]) => {
      const icon = result.status === 'healthy' ? '✅' : result.status === 'disabled' ? '⚠️' : '❌';
      console.log(`  ${icon} ${service.toUpperCase()}: ${result.status}`);
      if (result.error) {
        console.log(`    Error: ${result.error}`);
      }
    });
    
    // Send notifications based on results
    if (overallHealth === 'healthy') {
      await NotificationService.sendHealthCheck('healthy', {
        duration,
        healthyServices,
        totalServices,
        results
      });
      console.log('\n✅ Health check completed successfully - no notifications sent');
    } else {
      const failedServices = Object.entries(results)
        .filter(([_, result]) => result.status === 'error')
        .map(([service, result]) => ({ service, error: result.error }));
      
      await NotificationService.sendWarning(
        'System Health Check Failed',
        `${totalServices - healthyServices} services are unhealthy`,
        {
          duration,
          healthyServices,
          totalServices,
          failedServices,
          results
        }
      );
      console.log('\n⚠️  Health check completed with issues - warning notification sent');
    }
    
    return { overallHealth, results, duration };
    
  } catch (error) {
    console.error('\n💥 HEALTH CHECK FAILED:', error.message);
    
    await NotificationService.sendCritical(
      'Health Check System Failure',
      'The health check system itself failed to run',
      error.stack,
      { error: error.message }
    );
    
    throw error;
  }
}

// Run health check if called directly
if (require.main === module) {
  healthCheck().catch(error => {
    console.error('Health check failed:', error);
    process.exit(1);
  });
}

module.exports = healthCheck;
