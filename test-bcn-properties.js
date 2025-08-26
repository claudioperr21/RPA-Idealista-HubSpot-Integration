// Set environment variables first
process.env.HUBSPOT_PRIVATE_APP_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';
process.env.ILC_MADRID = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958';
process.env.ILC_BARCELONA = 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e';
process.env.OWNER_JAIME_ID = '1845916920';
process.env.OWNER_GABY_ID = '1852943042';
process.env.LEAD_ORIGIN_PROP = 'rpa_lead_origin_high_level';
process.env.LEAD_ORIGIN_VALUE = 'ILS & Marketplaces';
process.env.MADRID_PIPELINE_ID = '569310661';
process.env.MADRID_STAGE_FORM_SUBMITTED = '850626548';
process.env.BCN_PIPELINE_ID = '425065937';
process.env.BCN_STAGE_ENQUIRE = '652983765';

// Now load modules
const routeLead = require('./src/services/routeLead');
const { parseFile } = require('./src/ingest/parseLeadFile');
const { contact: contactMapping } = require('./src/config/mapping');
const path = require('path');

async function testBcnProperties() {
  console.log('🔍 Testing Barcelona Boutique Info properties parsing and mapping...\n');

  try {
    // Parse the Barcelona test file
    console.log('📋 Parsing Barcelona test file...');
    const bcnLeads = parseFile(path.join(__dirname, 'data/inbox/barcelona-owner-test.json'));
    const bcnLead = bcnLeads[0];
    
    console.log('✅ Parsed Lead Properties:');
    console.log(`  - Email: ${bcnLead.email}`);
    console.log(`  - Name: ${bcnLead.firstName} ${bcnLead.lastName}`);
    console.log(`  - Phone: ${bcnLead.phoneFull}`);
    console.log(`  - ILC: ${bcnLead.ilc}`);
    console.log(`  - Lead Date: ${bcnLead.leadDateISO}`);
    console.log(`  - Community Preference: ${bcnLead.communityPreference || 'None'}`);
    
    console.log('\n🔍 Barcelona Boutique Info Properties:');
    console.log(`  - Brokers Level 2: ${bcnLead.bcn_brokers_level_2 || 'None'}`);
    console.log(`  - Age Range: ${bcnLead.bcn_age_range || 'None'}`);
    console.log(`  - Desired Check-in: ${bcnLead.bcn_desired_checkin || 'None'}`);
    console.log(`  - Desired Check-out: ${bcnLead.bcn_desired_checkout || 'None'}`);
    console.log(`  - Unit Type Preferred: ${bcnLead.bcn_unit_type_preferred || 'None'}`);
    console.log(`  - Coliving Room Budget: ${bcnLead.bcn_coliving_room_budget || 'None'}`);
    console.log(`  - Private Apartment Budget: ${bcnLead.bcn_private_apartment_budget || 'None'}`);
    console.log(`  - Desired Length of Stay: ${bcnLead.bcn_desired_length_of_stay || 'None'}`);
    console.log(`  - Additional Message: ${bcnLead.bcn_additional_message || 'None'}`);
    console.log(`  - Renewal Status: ${bcnLead.renewal_status || 'None'}`);
    console.log(`  - Birthday: ${bcnLead.birthday || 'None'}`);
    console.log(`  - Procedence: ${bcnLead.procedence || 'None'}`);
    console.log(`  - Actual Status BCN: ${bcnLead.actual_status_bcn || 'None'}`);
    console.log(`  - Language of Preference: ${bcnLead.language_of_preference || 'None'}`);

    // Route the lead
    console.log('\n📋 Routing lead...');
    const bcnRoute = routeLead(bcnLead.ilc);
    console.log(`  - City: ${bcnRoute.city}`);
    console.log(`  - Owner: ${bcnRoute.ownerId}`);
    console.log(`  - Pipeline: ${bcnRoute.pipelineId}`);
    console.log(`  - Stage: ${bcnRoute.stageId}`);

    // Map to contact properties
    console.log('\n📋 Mapping to contact properties...');
    const bcnContactProps = contactMapping({ lead: bcnLead, route: bcnRoute });
    
    console.log('✅ Contact Properties to be set:');
    const props = bcnContactProps.properties;
    
    // Core properties
    console.log('\n🔍 Core Properties:');
    console.log(`  - Email: ${props.email}`);
    console.log(`  - First Name: ${props.firstname}`);
    console.log(`  - Last Name: ${props.lastname}`);
    console.log(`  - Phone: ${props.phone}`);
    console.log(`  - Owner ID: ${props.hubspot_owner_id}`);
    console.log(`  - Marketing Flag: ${props.rpa__mark_as_marketing}`);
    console.log(`  - Lead Origin: ${props[process.env.LEAD_ORIGIN_PROP]}`);
    console.log(`  - Already in CRM: ${props.ya_estaba_en_el_crm_}`);
    console.log(`  - Entry Point: ${props.entry_point}`);

    // Barcelona-specific properties
    console.log('\n🔍 Barcelona Boutique Info Properties:');
    const BCN = require('./src/config/bcnContactProps');
    
    console.log(`  - Lead Source: ${props[BCN.LEAD_SOURCE] || 'Not set'}`);
    console.log(`  - Marketplace L2: ${props[BCN.MARKETPLACE_L2] || 'Not set'}`);
    console.log(`  - Contact Date: ${props[BCN.FECHA_CONTACTO] || 'Not set'}`);
    console.log(`  - Community Preference: ${props[BCN.COMMUNITY_PREF] || 'Not set'}`);
    console.log(`  - Brokers L2: ${props[BCN.BROKERS_L2] || 'Not set'}`);
    console.log(`  - Age Range: ${props[BCN.AGE_RANGE] || 'Not set'}`);
    console.log(`  - Desired Check-in: ${props[BCN.DESIRED_CHECKIN] || 'Not set'}`);
    console.log(`  - Desired Check-out: ${props[BCN.DESIRED_CHECKOUT] || 'Not set'}`);
    console.log(`  - Unit Type: ${props[BCN.UNIT_TYPE_PREF] || 'Not set'}`);
    console.log(`  - Coliving Budget: ${props[BCN.COLIVING_BUDGET] || 'Not set'}`);
    console.log(`  - Private Budget: ${props[BCN.PRIVATE_APT_BUDGET] || 'Not set'}`);
    console.log(`  - Length of Stay: ${props[BCN.LENGTH_OF_STAY] || 'Not set'}`);
    console.log(`  - Additional Message: ${props[BCN.ADDITIONAL_MSG_BCN] || 'Not set'}`);
    console.log(`  - Renewal Status: ${props[BCN.RENEWAL_STATUS] || 'Not set'}`);
    console.log(`  - Birthday: ${props[BCN.BIRTHDAY] || 'Not set'}`);
    console.log(`  - Procedence: ${props[BCN.PROCEDENCE] || 'Not set'}`);
    console.log(`  - Actual Status BCN: ${props[BCN.ACTUAL_STATUS_BCN] || 'Not set'}`);
    console.log(`  - Language Preference: ${props[BCN.LANGUAGE_PREF] || 'Not set'}`);

    // Count how many BCN properties are set
    const bcnPropsSet = Object.keys(props).filter(key => 
      key.startsWith('bcn__') || 
      key === 'platform_level_2__marketplaces___bcn_boutique_' ||
      key === 'platform_level_2__brokers___bcn_boutique_' ||
      key === 'age_range' ||
      key === 'desired_check_in_date' ||
      key === 'desired_check_out_date' ||
      key === 'desired_length_of_stay' ||
      key === 'additional_message_barcelona_' ||
      key === 'renewal_status' ||
      key === 'birthday' ||
      key === 'procedence' ||
      key === 'actual_status__bcn_' ||
      key === 'language_of_preference'
    );

    console.log(`\n📊 Summary: ${bcnPropsSet.length} Barcelona properties mapped out of 19 expected`);

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
  }
}

testBcnProperties();
