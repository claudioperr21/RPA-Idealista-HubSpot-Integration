// HubSpot Setup Validation Script
// This script helps you validate your HubSpot configuration

console.log('🔧 HubSpot Setup Validation\n');

console.log('📋 REQUIRED STEPS TO SEE REAL RESULTS IN HUBSPOT:\n');

console.log('1️⃣ CREATE HUBSPOT PRIVATE APP:');
console.log('   • Go to Settings → Account Setup → Integrations → Private Apps');
console.log('   • Create app: "RPA Idealista Integration"');
console.log('   • Select scopes: CRM Contacts (R/W), CRM Deals (R/W), CRM Properties (R)');
console.log('   • Copy the Private App Token (starts with pat-)\n');

console.log('2️⃣ CREATE REQUIRED CONTACT PROPERTIES:');
console.log('   • rpa_mark_as_marketing (checkbox)');
console.log('   • lead_origin___high_level_ (text)');
console.log('   • ya_estaba_en_el_crm_ (text)');
console.log('   • entry_point (text)');
console.log('   • bcn__lead_source (dropdown with "Marketplace")');
console.log('   • bcn_marketplace_level_2 (dropdown with "Idealista")');
console.log('   • bcn__fecha_de_contacto__manual_ (date)');
console.log('   • bcn__community_preference (dropdown with 10 community options)\n');

console.log('3️⃣ CREATE REQUIRED DEAL PROPERTY:');
console.log('   • deal_source (dropdown with "Idealista")\n');

console.log('4️⃣ GET IDs FROM HUBSPOT:');
console.log('   • Owner IDs for Jaime and Gaby');
console.log('   • Pipeline IDs for Madrid and Barcelona');
console.log('   • Stage IDs for each pipeline\n');

console.log('5️⃣ CONFIGURE .env FILE:');
console.log('   • Copy env.example to .env');
console.log('   • Fill in all the HubSpot credentials and IDs\n');

console.log('6️⃣ TEST THE SETUP:');
console.log('   • Run: npm run preflight');
console.log('   • If successful, run: npm run once');
console.log('   • Check HubSpot for real contacts and deals!\n');

console.log('📁 TEST FILES READY:');
console.log('   • data/inbox/madrid-test.json');
console.log('   • data/inbox/barcelona-test.json');
console.log('   • data/inbox/barcelona-gracia-test.json\n');

console.log('🎯 WHAT YOU\'LL SEE IN HUBSPOT:');
console.log('   • Madrid contact: Juan Pérez Martínez (entry_point: "Idealista-MAD")');
console.log('   • Madrid deal: "Idealista – Juan Pérez Martínez" (Jaime\'s pipeline)');
console.log('   • Barcelona contact: María García López (entry_point: "Idealista-BCN")');
console.log('   • Barcelona contact: bcn__community_preference = "Sagrada Familia"');
console.log('   • Barcelona deal: "Idealista – María García López" (Gaby\'s pipeline)');
console.log('   • Barcelona contact: Carlos Rodríguez Fernández');
console.log('   • Barcelona contact: bcn__community_preference = "Gracia"\n');

console.log('📖 DETAILED GUIDE:');
console.log('   • See HUBSPOT_SETUP_GUIDE.md for step-by-step instructions\n');

console.log('🚀 QUICK START:');
console.log('   1. Follow the guide above');
console.log('   2. Create .env file with your HubSpot credentials');
console.log('   3. Run: npm run preflight');
console.log('   4. Run: npm run once');
console.log('   5. Check HubSpot for real results!\n');

console.log('💡 TIP: Start with just one test file to verify everything works!');
