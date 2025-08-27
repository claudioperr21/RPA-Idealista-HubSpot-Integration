require('dotenv/config');
const ftp = require('basic-ftp');
const log = require('./src/utils/logger');

async function testFtpConnection() {
  console.log('🔍 **Testing FTP Connection to Idealista**\n');
  
  const client = new ftp.Client();
  client.ftp.verbose = true; // Enable verbose logging for debugging
  
  try {
    console.log('📡 **Attempting FTP Connection...**');
    console.log(`Host: ${process.env.FTP_HOST || 'ftp1.idealista.com'}`);
    console.log(`User: ${process.env.FTP_USER || 'nodeliving'}`);
    console.log(`Password: ${process.env.FTP_PASSWORD ? '***SET***' : 'NOT SET'}`);
    console.log(`Remote Dir: ${process.env.FTP_REMOTE_DIR || '/'}`);
    console.log('');
    
    // Test connection
    await client.access({
      host: process.env.FTP_HOST || 'ftp1.idealista.com',
      user: process.env.FTP_USER || 'nodeliving',
      password: process.env.FTP_PASSWORD || 'kliWruj3',
      secure: false
    });
    
    console.log('✅ **FTP Connection Successful!**');
    
    // List current directory
    console.log('\n📁 **Listing Remote Directory...**');
    const list = await client.list();
    
    if (list.length === 0) {
      console.log('📂 Directory is empty');
    } else {
      console.log(`📂 Found ${list.length} items:`);
      list.forEach((item, index) => {
        const type = item.isDirectory ? '📁' : '📄';
        const size = item.isFile ? `(${item.size} bytes)` : '';
        console.log(`  ${index + 1}. ${type} ${item.name} ${size}`);
      });
    }
    
    // Look for lead files specifically
    console.log('\n🔍 **Searching for Lead Files...**');
    const leadFiles = list.filter(f => f.isFile && /\.(json|txt|csv)$/i.test(f.name));
    
    if (leadFiles.length === 0) {
      console.log('📄 No lead files found (JSON, TXT, or CSV)');
    } else {
      console.log(`📄 Found ${leadFiles.length} lead files:`);
      leadFiles.forEach((file, index) => {
        console.log(`  ${index + 1}. 📄 ${file.name} (${file.size} bytes)`);
      });
    }
    
    // Test directory navigation
    console.log('\n🧭 **Testing Directory Navigation...**');
    const currentDir = await client.pwd();
    console.log(`📍 Current directory: ${currentDir}`);
    
    console.log('\n🎉 **FTP Connection Test Complete!**');
    console.log('✅ Connection: SUCCESS');
    console.log('✅ Authentication: SUCCESS');
    console.log('✅ Directory Listing: SUCCESS');
    console.log(`✅ Lead Files Found: ${leadFiles.length}`);
    
  } catch (error) {
    console.error('\n❌ **FTP Connection Failed!**');
    console.error(`Error: ${error.message}`);
    console.error(`Code: ${error.code || 'Unknown'}`);
    
    if (error.code === 530) {
      console.error('🔐 Authentication failed - check username/password');
    } else if (error.code === 421) {
      console.error('🌐 Connection refused - check host/port');
    } else if (error.code === 550) {
      console.error('📁 Directory access denied - check permissions');
    }
    
    console.log('\n💡 **Troubleshooting Tips:**');
    console.log('1. Verify FTP_HOST is correct: ftp1.idealista.com');
    console.log('2. Verify FTP_USER is correct: nodeliving');
    console.log('3. Verify FTP_PASSWORD is correct: kliWruj3');
    console.log('4. Check if FTP server is accessible from your network');
    
  } finally {
    client.close();
  }
}

// Run the test
testFtpConnection().then(() => {
  console.log('\n🔍 **FTP Test Complete**');
  process.exit(0);
}).catch((error) => {
  console.error('❌ Test failed:', error);
  process.exit(1);
});
