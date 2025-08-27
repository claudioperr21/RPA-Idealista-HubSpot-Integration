require('dotenv/config');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

async function checkDeadletterError() {
  console.log('🔍 **Checking Deadletter Error Details**\n');
  
  try {
    // Get the specific error details from Fly.io logs
    console.log('📋 **Extracting Error Details from Fly.io Logs**');
    
    // Get logs around the time of the error (13:35:09-13:35:11)
    const { stdout: logs } = await execAsync('flyctl logs --instance 4d899393c91778 --since 2025-08-27T13:35:00Z --until 2025-08-27T13:36:00Z');
    
    console.log('📊 **Logs around the error time (13:35:09-13:35:11):**');
    console.log('=' .repeat(80));
    
    const logLines = logs.split('\n');
    let errorContext = [];
    let foundError = false;
    
    for (const line of logLines) {
      if (line.includes('13:35:09') || line.includes('13:35:10') || line.includes('13:35:11')) {
        errorContext.push(line);
        if (line.includes('ERROR') || line.includes('File failed')) {
          foundError = true;
        }
      }
    }
    
    if (errorContext.length > 0) {
      errorContext.forEach(line => console.log(line));
    } else {
      console.log('No specific error logs found in the time range.');
    }
    
    console.log('=' .repeat(80));
    
    // Get more recent logs to see if there are any patterns
    console.log('\n📋 **Recent Error Patterns (Last 24 hours):**');
    console.log('=' .repeat(80));
    
    const { stdout: recentLogs } = await execAsync('flyctl logs --instance 4d899393c91778 --since 2025-08-27T00:00:00Z');
    
    const recentLogLines = recentLogs.split('\n');
    const errorLines = recentLogLines.filter(line => 
      line.includes('ERROR') || 
      line.includes('File failed') || 
      line.includes('deadletter') ||
      line.includes('Lead Processing Error') ||
      line.includes('File Processing Error')
    );
    
    if (errorLines.length > 0) {
      console.log(`Found ${errorLines.length} error-related log entries:`);
      errorLines.slice(-10).forEach((line, index) => {
        console.log(`${index + 1}. ${line}`);
      });
    } else {
      console.log('No error patterns found in recent logs.');
    }
    
    console.log('=' .repeat(80));
    
    // Analyze the specific file that failed
    console.log('\n📁 **Analysis of Failed File:**');
    console.log('=' .repeat(80));
    
    const failedFileName = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958_20250827_153202.json';
    console.log(`Failed file: ${failedFileName}`);
    console.log(`File timestamp: 2025-08-27 15:32:02 (based on filename)`);
    console.log(`Processing time: 2025-08-27 13:35:09 (when error occurred)`);
    console.log(`Time difference: ~1 hour 57 minutes (file was processed later than created)`);
    
    // Check if this file was processed multiple times
    const duplicateProcessing = recentLogLines.filter(line => 
      line.includes(failedFileName.replace('.json', ''))
    );
    
    console.log(`\n📊 **File Processing History:**`);
    console.log(`File appeared in ${duplicateProcessing.length} log entries:`);
    duplicateProcessing.forEach((line, index) => {
      console.log(`${index + 1}. ${line}`);
    });
    
    console.log('=' .repeat(80));
    
    // Summary and recommendations
    console.log('\n🎯 **Error Analysis Summary:**');
    console.log('=' .repeat(80));
    
    console.log('✅ **What we know:**');
    console.log('   - File was downloaded successfully');
    console.log('   - File processing started at 13:35:09');
    console.log('   - Lead processing error occurred');
    console.log('   - File was moved to deadletter');
    console.log('   - Email notifications were sent successfully');
    
    console.log('\n❓ **What we need to investigate:**');
    console.log('   - Specific lead processing error details');
    console.log('   - File content/structure issues');
    console.log('   - HubSpot API response errors');
    console.log('   - Data validation failures');
    
    console.log('\n💡 **Recommendations:**');
    console.log('   1. Check the actual file content in production');
    console.log('   2. Review HubSpot API logs for specific errors');
    console.log('   3. Verify data structure matches expected format');
    console.log('   4. Check if this is a recurring pattern');
    
  } catch (error) {
    console.error('❌ Error checking deadletter:', error.message);
  }
}

// Run the analysis
checkDeadletterError().then(() => {
  console.log('\n🔍 **Deadletter Error Analysis Complete**');
  process.exit(0);
}).catch((error) => {
  console.error('❌ Analysis failed:', error);
  process.exit(1);
});
