const axios = require('axios');

const HUBSPOT_TOKEN = 'pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186';

const hub = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
  timeout: 15000
});

async function checkHubspotProperties() {
  console.log('🔍 Checking HubSpot Barcelona Boutique Info properties...\n');

  try {
    // Get all contact properties to see what's available
    console.log('📋 Fetching all contact properties...');
    const propertiesResponse = await hub.get('/crm/v3/properties/contacts');
    
    const allProperties = propertiesResponse.data.results;
    console.log(`✅ Found ${allProperties.length} total contact properties`);

    // Look for Barcelona-specific properties
    const bcnProperties = allProperties.filter(prop => 
      prop.name.startsWith('bcn__') || 
      prop.name.includes('bcn') ||
      prop.name.includes('boutique') ||
      prop.name === 'platform_level_2__marketplaces___bcn_boutique_' ||
      prop.name === 'platform_level_2__brokers___bcn_boutique_' ||
      prop.name === 'age_range' ||
      prop.name === 'desired_check_in_date' ||
      prop.name === 'desired_check_out_date' ||
      prop.name === 'desired_length_of_stay' ||
      prop.name === 'additional_message_barcelona_' ||
      prop.name === 'renewal_status' ||
      prop.name === 'birthday' ||
      prop.name === 'procedence' ||
      prop.name === 'actual_status__bcn_' ||
      prop.name === 'language_of_preference'
    );

    console.log(`\n🔍 Found ${bcnProperties.length} Barcelona-related properties:`);
    
    bcnProperties.forEach(prop => {
      console.log(`  - ${prop.name} (${prop.label})`);
      console.log(`    Type: ${prop.type}, Group: ${prop.groupName}, Hidden: ${prop.hidden}`);
      if (prop.options && prop.options.length > 0) {
        console.log(`    Options: ${prop.options.length} available`);
      }
    });

    // Check specific properties we're trying to set
    const specificProps = [
      'bcn__lead_source',
      'platform_level_2__marketplaces___bcn_boutique_',
      'bcn__fecha_de_contacto__manual_',
      'bcn__community_preference',
      'platform_level_2__brokers___bcn_boutique_',
      'age_range',
      'desired_check_in_date',
      'desired_check_out_date',
      'bcn__unit_type_preferred',
      'bcn__coliving_room_budget',
      'bcn__private_apartment_budget',
      'desired_length_of_stay',
      'additional_message_barcelona_',
      'renewal_status',
      'birthday',
      'procedence',
      'actual_status__bcn_',
      'language_of_preference'
    ];

    console.log('\n🔍 Checking specific properties we\'re trying to set:');
    
    for (const propName of specificProps) {
      const prop = allProperties.find(p => p.name === propName);
      if (prop) {
        console.log(`  ✅ ${propName} (${prop.label}) - Type: ${prop.type}, Hidden: ${prop.hidden}, Group: ${prop.groupName}`);
      } else {
        console.log(`  ❌ ${propName} - NOT FOUND`);
      }
    }

    // Check if there's a specific group for Barcelona Boutique Info
    const groups = [...new Set(allProperties.map(p => p.groupName))];
    console.log('\n🔍 Available property groups:');
    groups.forEach(group => {
      if (group && group.toLowerCase().includes('bcn') || group.toLowerCase().includes('boutique')) {
        console.log(`  🎯 ${group} (Barcelona-related)`);
      }
    });

    // Check the contact we created to see what properties are actually set
    console.log('\n📋 Checking contact properties for María López Sánchez...');
    const contactResponse = await hub.get('/crm/v3/objects/contacts/419032060123', {
      params: {
        properties: specificProps.join(',')
      }
    });

    const contactProps = contactResponse.data.properties;
    console.log('\n✅ Properties actually set on the contact:');
    
    for (const propName of specificProps) {
      const value = contactProps[propName];
      if (value) {
        console.log(`  ✅ ${propName}: ${value}`);
      } else {
        console.log(`  ❌ ${propName}: Not set`);
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response?.data) {
      console.error('HubSpot error details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

checkHubspotProperties();
