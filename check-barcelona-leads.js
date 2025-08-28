require('dotenv/config');

console.log('🔍 CHECKING BARCELONA LEADS STATUS\n');

// Barcelona ILC code from configuration
const BCN_ILC = 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e';
const MAD_ILC = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958';

console.log('📊 ILC Codes:');
console.log(`  Barcelona: ${BCN_ILC}`);
console.log(`  Madrid: ${MAD_ILC}`);

console.log('\n📁 Checking local test files...');

const fs = require('fs');
const path = require('path');

// Check inbox directory for Barcelona files
const inboxPath = path.join(__dirname, 'data', 'inbox');
const processedPath = path.join(__dirname, 'data', 'processed');

try {
  const inboxFiles = fs.readdirSync(inboxPath);
  const processedFiles = fs.existsSync(processedPath) ? fs.readdirSync(processedPath) : [];
  
  console.log('\n📂 Local Files:');
  console.log(`  Inbox: ${inboxFiles.length} files`);
  console.log(`  Processed: ${processedFiles.length} files`);
  
  // Count Barcelona vs Madrid files by checking content
  let bcnFiles = 0;
  let madFiles = 0;
  let otherFiles = 0;
  
  inboxFiles.forEach(file => {
    try {
      const filePath = path.join(inboxPath, file);
      const content = fs.readFileSync(filePath, 'utf8');
      const data = JSON.parse(content);
      
      if (data.customerCode === BCN_ILC) {
        bcnFiles++;
        console.log(`    📄 Barcelona: ${file}`);
      } else if (data.customerCode === MAD_ILC) {
        madFiles++;
        console.log(`    📄 Madrid: ${file}`);
      } else {
        otherFiles++;
        console.log(`    📄 Other: ${file} (customerCode: ${data.customerCode})`);
      }
    } catch (error) {
      console.log(`    ❌ Error reading ${file}: ${error.message}`);
    }
  });
  
  console.log(`\n📊 File Summary:`);
  console.log(`  Barcelona files in inbox: ${bcnFiles}`);
  console.log(`  Madrid files in inbox: ${madFiles}`);
  console.log(`  Other files in inbox: ${otherFiles}`);
  console.log(`  Processed files: ${processedFiles.length}`);
  
  if (bcnFiles === 0) {
    console.log('\n⚠️  NO BARCELONA FILES FOUND IN INBOX');
    console.log('   This could mean:');
    console.log('   - No Barcelona leads have been received from Idealista');
    console.log('   - Barcelona files were already processed');
    console.log('   - Barcelona files are in the processed directory');
  } else {
    console.log(`\n✅ Found ${bcnFiles} Barcelona files in inbox`);
    console.log('   These are test files and would be processed if the system runs locally');
  }
  
  if (processedFiles.length === 0) {
    console.log('\n⚠️  NO PROCESSED FILES FOUND');
    console.log('   This could mean:');
    console.log('   - The system has not processed any files yet');
    console.log('   - Files are processed in production, not locally');
    console.log('   - The processed directory is not being used');
  }
  
} catch (error) {
  console.error('❌ Error reading directories:', error.message);
}

console.log('\n🔍 Production Status:');
console.log('   To check production Barcelona leads, you would need to:');
console.log('   1. Check Fly.io logs for Barcelona ILC processing');
console.log('   2. Query Supabase for Barcelona leads (route = "BCN")');
console.log('   3. Check HubSpot for Barcelona contacts/deals');

console.log('\n📋 Next Steps:');
console.log('   1. Check if Barcelona leads are being sent from Idealista');
console.log('   2. Verify Barcelona ILC code is correct in production');
console.log('   3. Check if Barcelona pipeline/stage IDs are configured');
console.log('   4. Review recent production logs for Barcelona processing');

console.log('\n✅ Barcelona leads check complete!');
