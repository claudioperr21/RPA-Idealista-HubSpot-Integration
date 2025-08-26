// Set environment variables BEFORE requiring modules
process.env.ILC_MADRID = "ilc31ea33ed951f2d8ab58af499d415a180f4d3f958";
process.env.ILC_BARCELONA = "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e";
process.env.MADRID_PIPELINE_ID = "569310661";
process.env.MADRID_STAGE_FORM_SUBMITTED = "850626548";
process.env.BCN_PIPELINE_ID = "987654321";
process.env.BCN_STAGE_ENQUIRE = "123456789";
process.env.OWNER_JAIME_ID = "1845916920";
process.env.OWNER_GABY_ID = "987654321";

const routeLead = require('./src/services/routeLead');
const { parseFile } = require('./src/ingest/parseLeadFile');
const path = require('path');

console.log('🚀 DEMONSTRATION: Lead Routing Separation Between Madrid and Barcelona\n');

// Sample lead data
const madridLead = {
  "customerCode": "ilc31ea33ed951f2d8ab58af499d415a180f4d3f958",
  "customerProperties": [
    {
      "propertyLeads": [
        {
          "leadContactName": "Juan Pérez",
          "leadContactEmail": "juan.perez@example.com",
          "leadContactPhonePrefix": "+34",
          "leadContactPhone": "612345678",
          "leadDate": "2024-01-15T10:30:00Z",
          "leadMessage": "Me interesa esta propiedad en Carabanchel. ¿Puedo programar una visita?"
        }
      ]
    }
  ]
};

const barcelonaLead = {
  "customerCode": "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e",
  "customerProperties": [
    {
      "propertyLeads": [
        {
          "leadContactName": "María García",
          "leadContactEmail": "maria.garcia@example.com",
          "leadContactPhonePrefix": "+34",
          "leadContactPhone": "698765432",
          "leadDate": "2024-01-15T14:20:00Z",
          "leadMessage": "Estoy interesada en esta propiedad en Barcelona. ¿Tienen más información?"
        }
      ]
    }
  ]
};

console.log('📋 PROCESSING MADRID LEAD (Carabanchel):');
console.log('ILC Code:', madridLead.customerCode);
console.log('Contact:', madridLead.customerProperties[0].propertyLeads[0].leadContactName);
console.log('Location: Carabanchel, Madrid');

const madridRouting = routeLead(madridLead.customerCode);
console.log('\n📍 ROUTING RESULT:');
console.log('City:', madridRouting.city);
console.log('Pipeline ID:', madridRouting.pipelineId);
console.log('Stage ID:', madridRouting.stageId);
console.log('Owner ID:', madridRouting.ownerId);
console.log('→ This lead goes to MADRID pipeline/inbox\n');

console.log('📋 PROCESSING BARCELONA LEAD:');
console.log('ILC Code:', barcelonaLead.customerCode);
console.log('Contact:', barcelonaLead.customerProperties[0].propertyLeads[0].leadContactName);
console.log('Location: Barcelona');

const barcelonaRouting = routeLead(barcelonaLead.customerCode);
console.log('\n📍 ROUTING RESULT:');
console.log('City:', barcelonaRouting.city);
console.log('Pipeline ID:', barcelonaRouting.pipelineId);
console.log('Stage ID:', barcelonaRouting.stageId);
console.log('Owner ID:', barcelonaRouting.ownerId);
console.log('→ This lead goes to BARCELONA pipeline/inbox\n');

console.log('🎯 SEPARATION SUMMARY:');
console.log('✅ Madrid leads (ILC starting with "ilc31") → Madrid Pipeline (ID: 569310661)');
console.log('✅ Barcelona leads (ILC starting with "ilce2") → Barcelona Pipeline (ID: 987654321)');
console.log('✅ Different owners: Jaime (Madrid) vs Gaby (Barcelona)');
console.log('✅ Different stages: Form Submitted (Madrid) vs Enquire (Barcelona)');
console.log('\n💡 In HubSpot, these would appear as separate "inboxes" (pipelines)');
console.log('💡 Madrid deals would be in the Madrid pipeline');
console.log('💡 Barcelona deals would be in the Barcelona pipeline');
