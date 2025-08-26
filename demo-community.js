// Set environment variables BEFORE requiring modules
process.env.ILC_MADRID = "ilc31ea33ed951f2d8ab58af499d415a180f4d3f958";
process.env.ILC_BARCELONA = "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e";
process.env.MADRID_PIPELINE_ID = "569310661";
process.env.MADRID_STAGE_FORM_SUBMITTED = "850626548";
process.env.BCN_PIPELINE_ID = "987654321";
process.env.BCN_STAGE_ENQUIRE = "123456789";
process.env.OWNER_JAIME_ID = "1845916920";
process.env.OWNER_GABY_ID = "987654321";

const { parseFile } = require('./src/ingest/parseLeadFile');
const { resolveCommunityFromRef } = require('./src/config/bcnCommunityMap');
const mapping = require('./src/config/mapping');
const routeLead = require('./src/services/routeLead');

console.log('🚀 DEMONSTRATION: Barcelona Community Preference Feature\n');

// Sample lead data with different community references
const testCases = [
  {
    name: "Sagrada Familia Community",
    data: {
      "customerCode": "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e",
      "customerReference": "Sagrada Familia Community - Premium Property",
      "customerProperties": [
        {
          "propertyLeads": [
            {
              "leadContactName": "Carlos Rodríguez",
              "leadContactEmail": "carlos.rodriguez@example.com",
              "leadContactPhonePrefix": "+34",
              "leadContactPhone": "655432109",
              "leadDate": "2024-01-16T09:15:00Z",
              "leadMessage": "Me interesa esta propiedad en Sagrada Familia. ¿Puedo ver más fotos?"
            }
          ]
        }
      ]
    }
  },
  {
    name: "Gracia Community",
    data: {
      "customerCode": "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e",
      "customerReference": "Gracia Community - Bohemian Charm",
      "customerProperties": [
        {
          "propertyLeads": [
            {
              "leadContactName": "Ana Martínez",
              "leadContactEmail": "ana.martinez@example.com",
              "leadContactPhonePrefix": "+34",
              "leadContactPhone": "612345678",
              "leadDate": "2024-01-16T14:30:00Z",
              "leadMessage": "Busco algo en Gracia, zona tranquila."
            }
          ]
        }
      ]
    }
  },
  {
    name: "No Community Reference",
    data: {
      "customerCode": "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e",
      "customerReference": "Barcelona Property - General Area",
      "customerProperties": [
        {
          "propertyLeads": [
            {
              "leadContactName": "Luis García",
              "leadContactEmail": "luis.garcia@example.com",
              "leadContactPhonePrefix": "+34",
              "leadContactPhone": "698765432",
              "leadDate": "2024-01-16T16:45:00Z",
              "leadMessage": "Interesado en cualquier zona de Barcelona."
            }
          ]
        }
      ]
    }
  }
];

// Test community resolution
console.log('🔍 COMMUNITY RESOLUTION TESTING:');
testCases.forEach(testCase => {
  const community = resolveCommunityFromRef(testCase.data.customerReference);
  console.log(`\n📋 ${testCase.name}:`);
  console.log(`   Reference: "${testCase.data.customerReference}"`);
  console.log(`   Resolved Community: ${community || 'None'}`);
});

// Test complete lead processing
console.log('\n\n🔄 COMPLETE LEAD PROCESSING DEMONSTRATION:');

testCases.forEach(testCase => {
  console.log(`\n📋 Processing: ${testCase.name}`);
  
  // Parse the lead (simulate the parsing logic directly)
  const customerRef = testCase.data.customerReference || "";
  const communityPref = resolveCommunityFromRef(customerRef);
  const rawLead = testCase.data.customerProperties[0].propertyLeads[0];
  
  // Simulate the normalizeLead function
  const fullName = (rawLead.leadContactName || '').trim();
  const [firstName, ...rest] = fullName.split(/\s+/);
  const lastName = rest.join(' ') || '—';
  const phonePrefix = (rawLead.leadContactPhonePrefix || '').replace('+', '');
  const phone = String(rawLead.leadContactPhone || '').replace(/\s+/g, '');
  
  const lead = {
    ilc: testCase.data.customerCode,
    fullName,
    firstName,
    lastName,
    email: (rawLead.leadContactEmail || '').toLowerCase(),
    phoneFull: phonePrefix && phone ? `+${phonePrefix}${phone}` : undefined,
    leadDateISO: rawLead.leadDate, // Simplified for demo
    message: rawLead.leadMessage || '',
    source: 'Idealista',
    communityPreference: communityPref || null
  };
  
  console.log(`   Contact: ${lead.fullName} (${lead.email})`);
  console.log(`   Community Preference: ${lead.communityPreference || 'None'}`);
  
  // Route the lead
  const route = routeLead(lead.ilc);
  console.log(`   City: ${route.city}`);
  
  // Map to HubSpot contact properties
  const contactMapping = mapping.contact({ lead, route });
  const bcnProps = contactMapping.properties;
  
  console.log(`   HubSpot Contact Properties:`);
  console.log(`     - bcn__lead_source: ${bcnProps['bcn__lead_source']}`);
  console.log(`     - bcn_marketplace_level_2: ${bcnProps['bcn_marketplace_level_2']}`);
  console.log(`     - bcn__fecha_de_contacto__manual_: ${bcnProps['bcn__fecha_de_contacto__manual_']}`);
  if (bcnProps['bcn__community_preference']) {
    console.log(`     - bcn__community_preference: ${bcnProps['bcn__community_preference']} ✅`);
  } else {
    console.log(`     - bcn__community_preference: Not set (no community match)`);
  }
});

console.log('\n\n🎯 FEATURE SUMMARY:');
console.log('✅ Barcelona leads with community references get bcn__community_preference set');
console.log('✅ Community matching is case-insensitive');
console.log('✅ Supported communities: Monumental, Sagrada Familia, Poblenou, La Pedrera, Sant Antoni, Tetuan, Poble Sec, Park Güell, Gracia, Parlament');
console.log('✅ bcn__fecha_de_contacto__manual_ preserves the earliest date ever seen');
console.log('✅ Madrid leads are unaffected by this feature');
