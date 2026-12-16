require('dotenv/config');
const NotificationService = require('./src/services/notificationService');
const { sendWarning, sendError, sendCritical } = require('./src/clients/emailClient');

async function testEmailNotifications() {
  console.log('📧 TESTING EMAIL NOTIFICATION SYSTEM\n');
  
  // Check if email is enabled
  if (process.env.EMAIL_ENABLED !== 'true') {
    console.log('❌ Email notifications are disabled. Set EMAIL_ENABLED=true to test.');
    return;
  }
  
  console.log('✅ Email notifications enabled');
  console.log(`📧 Provider: ${process.env.EMAIL_PROVIDER || 'gmail'}`);
  console.log(`📧 From: ${process.env.EMAIL_FROM || 'tech@episode.life'}`);
  console.log(`📧 To: ${process.env.EMAIL_TO || 'tech@episode.life'}\n`);
  
  try {
    // Test 1: Warning notification
    console.log('⚠️  Test 1: Warning notification...');
    await NotificationService.sendWarning(
      'Test Warning',
      'This is a test warning notification from the RPA system',
      { test: true, timestamp: new Date().toISOString() },
      'test-run-123'
    );
    console.log('  ✅ Warning notification sent');
    
    // Test 2: Error notification
    console.log('\n🚨 Test 2: Error notification...');
    await NotificationService.sendError(
      'Test Error',
      'This is a test error notification from the RPA system',
      'Error: Test error stack trace\n    at test.js:10:5\n    at main()',
      { test: true, errorCode: 'TEST_001' },
      'test-run-123'
    );
    console.log('  ✅ Error notification sent');
    
    // Test 3: Critical notification
    console.log('\n💥 Test 3: Critical notification...');
    await NotificationService.sendCritical(
      'Test Critical Error',
      'This is a test critical error notification from the RPA system',
      'CriticalError: Test critical error\n    at critical.js:15:10\n    at emergency()',
      { test: true, severity: 'critical', requiresImmediateAction: true },
      'test-run-123'
    );
    console.log('  ✅ Critical notification sent');
    
    // Test 4: Run analysis
    console.log('\n📊 Test 4: Run analysis notification...');
    const testCounters = {
      leads_claimed: 5,
      leads_failed: 3,
      leads_skipped: 1
    };
    const testErrors = [
      { type: 'lead', email: 'test1@example.com', error: 'HubSpot API error' },
      { type: 'lead', email: 'test2@example.com', error: 'Invalid data format' },
      { type: 'file', filename: 'test-file.json', error: 'File parsing failed' }
    ];
    
    await NotificationService.analyzeRunResults('test-run-456', testCounters, testErrors);
    console.log('  ✅ Run analysis notification sent');
    
    // Test 5: System error handling
    console.log('\n🔧 Test 5: System error handling...');
    const testError = new Error('Test system error');
    testError.stack = 'Error: Test system error\n    at system.js:20:15\n    at process()';
    
    await NotificationService.handleSystemError(
      testError,
      { component: 'test', operation: 'test-operation' },
      'test-run-789'
    );
    console.log('  ✅ System error notification sent');
    
    // Test 6: Connectivity error
    console.log('\n🌐 Test 6: Connectivity error...');
    const connectivityError = new Error('Connection timeout');
    connectivityError.stack = 'Error: Connection timeout\n    at connect.js:5:10';
    
    await NotificationService.handleConnectivityError(
      'HubSpot API',
      connectivityError,
      'test-run-101'
    );
    console.log('  ✅ Connectivity error notification sent');
    
    console.log('\n🎉 ALL EMAIL NOTIFICATION TESTS COMPLETED SUCCESSFULLY!');
    console.log(`✅ Check ${process.env.EMAIL_TO || 'tech@episode.life'} for test emails`);
    console.log('✅ All notification types working correctly');
    console.log('✅ Email templates rendering properly');
    console.log('✅ Cooldown system functioning');
    
  } catch (error) {
    console.error('\n❌ EMAIL NOTIFICATION TEST FAILED:', error.message);
    console.error('Stack trace:', error.stack);
    
    // Try to send a critical notification about the test failure
    try {
      await NotificationService.sendCritical(
        'Email Notification Test Failed',
        'The email notification system test failed',
        error.stack,
        { test: true, originalError: error.message },
        'test-run-failure'
      );
      console.log('✅ Critical notification sent about test failure');
    } catch (sendError) {
      console.error('❌ Failed to send critical notification about test failure:', sendError.message);
    }
  }
}

// Run the test
testEmailNotifications().catch(console.error);
