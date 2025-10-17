require('dotenv').config();
const { parseFile } = require('./src/ingest/parseLeadFile');
const map = require('./src/config/mapping');
const routeLead = require('./src/services/routeLead');
const fs = require('fs');

console.log('🧪 Testing Lead Message Integration\n');
console.log('=' .repeat(60));

// Test 1: Barcelona lead with message
console.log('\n📍 TEST 1: Barcelona Lead with Message');
console.log('-'.repeat(60));

const bcnTestData = {
  "customerCode": "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e",
  "customerReference": "partnerReference",
  "customerProperties": [
    {
      "propertyId": 111,
      "propertyCode": "315386-999",
      "propertyReference": "AF-123",
      "propertyOperation": "sale",
      "propertyLeads": [
        {
          "leadType": "normal",
          "leadContactName": "Maria Barcelona Test",
          "leadContactEmail": "maria.bcn.test@example.com",
          "leadContactPhonePrefix": "34",
          "leadContactPhone": "666777888",
          "leadDate": "2025/10/17 14:30:00",
          "leadMessage": "Hola, me gustaría visitar el piso y obtener más información sobre disponibilidad."
        }
      ]
    }
  ]
};

const bcnTestFile = './data/inbox/test-bcn-message.json';
fs.writeFileSync(bcnTestFile, JSON.stringify(bcnTestData, null, 2));

const bcnLeads = parseFile(bcnTestFile);
const bcnLead = bcnLeads[0];

console.log(`✓ Lead Name: ${bcnLead.fullName}`);
console.log(`✓ Email: ${bcnLead.email}`);
console.log(`✓ Message (parsed): "${bcnLead.message}"`);

const bcnRoute = routeLead(bcnLead.ilc);
const bcnContactPayload = map.contact({ lead: bcnLead, route: bcnRoute });

console.log(`✓ City: ${bcnRoute.city}`);
console.log(`✓ Entry Point: ${bcnContactPayload.properties.entry_point}`);

// Check if message is in payload
const bcnMessageProps = Object.keys(bcnContactPayload.properties).filter(key => 
  key.includes('message') || key.includes('additional')
);

if (bcnMessageProps.length > 0) {
  console.log('\n✅ SUCCESS: Message field found in Barcelona contact payload');
  bcnMessageProps.forEach(prop => {
    console.log(`   Property: ${prop}`);
    console.log(`   Value: "${bcnContactPayload.properties[prop]}"`);
  });
} else {
  console.log('\n❌ FAILED: No message field found in Barcelona contact payload');
}

fs.unlinkSync(bcnTestFile);

// Test 2: Madrid lead with message
console.log('\n📍 TEST 2: Madrid Lead with Message');
console.log('-'.repeat(60));

const madTestData = {
  "customerCode": "ilc31ea33ed951f2d8ab58af499d415a180f4d3f958",
  "customerReference": "partnerReference",
  "customerProperties": [
    {
      "propertyId": 222,
      "propertyCode": "415386-888",
      "propertyReference": "MAD-456",
      "propertyOperation": "rent",
      "propertyLeads": [
        {
          "leadType": "normal",
          "leadContactName": "Carlos Madrid Test",
          "leadContactEmail": "carlos.mad.test@example.com",
          "leadContactPhonePrefix": "34",
          "leadContactPhone": "655444333",
          "leadDate": "2025/10/17 15:00:00",
          "leadMessage": "I would like to schedule a viewing and discuss rental terms."
        }
      ]
    }
  ]
};

const madTestFile = './data/inbox/test-mad-message.json';
fs.writeFileSync(madTestFile, JSON.stringify(madTestData, null, 2));

const madLeads = parseFile(madTestFile);
const madLead = madLeads[0];

console.log(`✓ Lead Name: ${madLead.fullName}`);
console.log(`✓ Email: ${madLead.email}`);
console.log(`✓ Message (parsed): "${madLead.message}"`);

const madRoute = routeLead(madLead.ilc);
const madContactPayload = map.contact({ lead: madLead, route: madRoute });

console.log(`✓ City: ${madRoute.city}`);
console.log(`✓ Entry Point: ${madContactPayload.properties.entry_point}`);

// Check if message is in payload
const madMessageProps = Object.keys(madContactPayload.properties).filter(key => 
  key.includes('message') || key.includes('additional')
);

if (madMessageProps.length > 0) {
  console.log('\n✅ SUCCESS: Message field found in Madrid contact payload');
  madMessageProps.forEach(prop => {
    console.log(`   Property: ${prop}`);
    console.log(`   Value: "${madContactPayload.properties[prop]}"`);
  });
} else {
  console.log('\n❌ FAILED: No message field found in Madrid contact payload');
}

fs.unlinkSync(madTestFile);

// Test 3: Lead without message
console.log('\n📍 TEST 3: Lead Without Message (should not set property)');
console.log('-'.repeat(60));

const noMsgTestData = {
  "customerCode": "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e",
  "customerReference": "partnerReference",
  "customerProperties": [
    {
      "propertyId": 333,
      "propertyCode": "515386-777",
      "propertyReference": "BCN-789",
      "propertyOperation": "sale",
      "propertyLeads": [
        {
          "leadType": "normal",
          "leadContactName": "Pedro No Message",
          "leadContactEmail": "pedro.nomsg@example.com",
          "leadContactPhonePrefix": "34",
          "leadContactPhone": "644555666",
          "leadDate": "2025/10/17 16:00:00"
          // No leadMessage field
        }
      ]
    }
  ]
};

const noMsgTestFile = './data/inbox/test-no-message.json';
fs.writeFileSync(noMsgTestFile, JSON.stringify(noMsgTestData, null, 2));

const noMsgLeads = parseFile(noMsgTestFile);
const noMsgLead = noMsgLeads[0];

console.log(`✓ Lead Name: ${noMsgLead.fullName}`);
console.log(`✓ Email: ${noMsgLead.email}`);
console.log(`✓ Message (parsed): "${noMsgLead.message}"`);

const noMsgRoute = routeLead(noMsgLead.ilc);
const noMsgContactPayload = map.contact({ lead: noMsgLead, route: noMsgRoute });

// Check if message is in payload
const noMsgMessageProps = Object.keys(noMsgContactPayload.properties).filter(key => 
  key.includes('message') || key.includes('additional')
);

if (noMsgMessageProps.length === 0) {
  console.log('\n✅ SUCCESS: No message property set (as expected)');
} else {
  console.log('\n⚠️  WARNING: Message property set even though lead had no message');
  noMsgMessageProps.forEach(prop => {
    console.log(`   Property: ${prop}`);
    console.log(`   Value: "${noMsgContactPayload.properties[prop]}"`);
  });
}

fs.unlinkSync(noMsgTestFile);

// Final Summary
console.log('\n' + '='.repeat(60));
console.log('📊 SUMMARY');
console.log('='.repeat(60));
console.log('\n✅ Implementation Details:');
console.log('   - Message stored on: Contact (not Deal)');
console.log('   - Property name: additional_message_barcelona_');
console.log('   - Works for: Both Madrid and Barcelona leads');
console.log('   - Behavior: Only sets property if message exists and is not empty');
console.log('\n💡 Next Steps:');
console.log('   1. Verify property "additional_message_barcelona_" exists in HubSpot');
console.log('   2. Test with real FTP file in staging/development environment');
console.log('   3. Check HubSpot contact records to confirm message appears');
console.log('   4. Deploy to production when ready');
console.log('\n✓ Test complete!\n');

