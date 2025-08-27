require('dotenv/config');
const ftp = require('basic-ftp');
const log = require('./src/utils/logger');

async function testLeadsDirectory() {
  console.log('🔍 **Testing FTP Leads Directory**\n');
  
  const client = new ftp.Client();
  client.ftp.verbose = true;
  
  try {
    console.log('📡 **Connecting to FTP...**');
    
    await client.access({
      host: process.env.FTP_HOST || 'ftp1.idealista.com',
      user: process.env.FTP_USER || 'nodeliving',
      password: process.env.FTP_PASSWORD || 'kliWruj3',
      secure: false
    });
    
    console.log('✅ **FTP Connection Successful!**');
    
    // Navigate to leads directory
    console.log('\n📁 **Navigating to /leads directory...**');
    await client.cd('/leads');
    
    const currentDir = await client.pwd();
    console.log(`📍 Current directory: ${currentDir}`);
    
    // List contents of leads directory
    console.log('\n📁 **Listing /leads Directory...**');
    const list = await client.list();
    
    if (list.length === 0) {
      console.log('📂 /leads directory is empty');
    } else {
      console.log(`📂 Found ${list.length} items in /leads:`);
      list.forEach((item, index) => {
        const type = item.isDirectory ? '📁' : '📄';
        const size = item.isFile ? `(${item.size} bytes)` : '';
        const date = new Date(item.modifiedAt).toLocaleString();
        console.log(`  ${index + 1}. ${type} ${item.name} ${size} - ${date}`);
      });
    }
    
    // Look for lead files specifically
    console.log('\n🔍 **Searching for Lead Files in /leads...**');
    const leadFiles = list.filter(f => f.isFile && /\.(json|txt|csv)$/i.test(f.name));
    
    if (leadFiles.length === 0) {
      console.log('📄 No lead files found in /leads directory');
    } else {
      console.log(`📄 Found ${leadFiles.length} lead files in /leads:`);
      leadFiles.forEach((file, index) => {
        const date = new Date(file.modifiedAt).toLocaleString();
        console.log(`  ${index + 1}. 📄 ${file.name} (${file.size} bytes) - ${date}`);
      });
    }
    
    // Check for any subdirectories
    console.log('\n📁 **Checking for Subdirectories...**');
    const directories = list.filter(f => f.isDirectory);
    
    if (directories.length === 0) {
      console.log('📁 No subdirectories found');
    } else {
      console.log(`📁 Found ${directories.length} subdirectories:`);
      directories.forEach((dir, index) => {
        const date = new Date(dir.modifiedAt).toLocaleString();
        console.log(`  ${index + 1}. 📁 ${dir.name} - ${date}`);
      });
    }
    
    console.log('\n🎉 **Leads Directory Test Complete!**');
    console.log('✅ Connection: SUCCESS');
    console.log('✅ Directory Navigation: SUCCESS');
    console.log('✅ Directory Listing: SUCCESS');
    console.log(`✅ Lead Files Found: ${leadFiles.length}`);
    console.log(`✅ Subdirectories Found: ${directories.length}`);
    
  } catch (error) {
    console.error('\n❌ **FTP Leads Directory Test Failed!**');
    console.error(`Error: ${error.message}`);
    console.error(`Code: ${error.code || 'Unknown'}`);
    
    if (error.code === 550) {
      console.error('📁 Directory not found or access denied');
    }
    
  } finally {
    client.close();
  }
}

// Run the test
testLeadsDirectory().then(() => {
  console.log('\n🔍 **Leads Directory Test Complete**');
  process.exit(0);
}).catch((error) => {
  console.error('❌ Test failed:', error);
  process.exit(1);
});
