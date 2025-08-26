// BCN Value Mapping - Convert raw values to HubSpot dropdown values
module.exports = {
  unitTypeMapping: {
    'Coliving Room': 'CR', 'coliving room': 'CR', 'Private Apartment': 'FS', 'private apartment': 'FS', 'FS': 'FS', 'CR': 'CR'
  },
  colivingBudgetMapping: {
    '800-1000': '850€ - 1000€', '900-1100': '850€ - 1000€', '850-1000': '850€ - 1000€', '700-849': '700€ - 849€', '550-699': '550€ - 699€', '<550': '<550€ (rejected)', '>1000': '<1000€ (premium)', '600-800': '550€ - 699€'
  },
  apartmentTypeMapping: {
    'Studio': '1 bedroom', 'studio': '1 bedroom', '1 bedroom': '1 bedroom', '2 bedrooms': '2 bedrooms', '3 or more bedrooms': '3 or more bedrooms'
  },
  privateBudgetMapping: {
    '1200-1500': '1,300€ – 1,899€', '1300-1600': '1,300€ – 1,899€', '1300-1899': '1,300€ – 1,899€', '<1300': '<1,300€', '1900-2599': '1,900€ – 2,599€', '2600-3499': '2,600€ – 3,499€', '3500-4000': '3,500€ – 4,000€', '>4000': '>4000€', '1000-1200': '<1,300€'
  },
  // New mappings based on HubSpot dropdown options
  renewalStatusMapping: {
    'New': 'N/A', 'new': 'N/A', 'Renewed': 'Renewed', 'renewed': 'Renewed', 'Renewal': 'Renewed'
  },
  ageRangeMapping: {
    '25-30': '20-29 Years Old', '20-29': '20-29 Years Old', '30-39': '30-39 Years Old', '40-49': '40-49 Years Old', '50-59': '50-59 Years Old', '<20': '<20 Years Old', '>60': '+60 Years Old', '30-35': '30-39 Years Old'
  },
  brokersLevel2Mapping: {
    'Premium Broker': 'Others', 'premium broker': 'Others', 'Arantxa': 'Arantxa', 'Fincas Núñez': 'Fincas Núñez', 'Casamona': 'Casamona', 'Relocation Agencies': 'Relocation Agencies', 'Student Programs': 'Student Programs', 'Carlos': 'Others'
  },
  actualStatusBcnMapping: {
    'Active': 'I\'m currently working', 'active': 'I\'m currently working', 'Working': 'I\'m currently working', 'Studying': 'I\'m currently studying', 'Both': 'I\'m both working and studying', 'Neither': 'I\'m not working or studying', 'Student': 'I\'m currently studying'
  },
  languagePreferenceMapping: {
    'Spanish': 'Español', 'spanish': 'Español', 'English': 'English', 'english': 'English'
  },
  lengthOfStayMapping: {
    '4 months': '3 to 5 months', '3-5 months': '3 to 5 months', '3 to 5 months': '3 to 5 months', '<3 months': 'Less than 3 months', '6-11 months': '6 to 11 months', '6 to 11 months': '6 to 11 months', '>12 months': '+12 months', '+12 months': '+12 months', '12+ months': '+12 months'
  },
  
  // Mapping functions
  mapUnitType: function(rawValue) { if (!rawValue) return undefined; return this.unitTypeMapping[rawValue] || rawValue; },
  mapColivingBudget: function(rawValue) { if (!rawValue) return undefined; return this.colivingBudgetMapping[rawValue] || rawValue; },
  mapApartmentType: function(rawValue) { if (!rawValue) return undefined; return this.apartmentTypeMapping[rawValue] || rawValue; },
  mapPrivateBudget: function(rawValue) { if (!rawValue) return undefined; return this.privateBudgetMapping[rawValue] || rawValue; },
  mapRenewalStatus: function(rawValue) { if (!rawValue) return undefined; return this.renewalStatusMapping[rawValue] || rawValue; },
  mapAgeRange: function(rawValue) { if (!rawValue) return undefined; return this.ageRangeMapping[rawValue] || rawValue; },
  mapBrokersLevel2: function(rawValue) { if (!rawValue) return undefined; return this.brokersLevel2Mapping[rawValue] || rawValue; },
  mapActualStatusBcn: function(rawValue) { if (!rawValue) return undefined; return this.actualStatusBcnMapping[rawValue] || rawValue; },
  mapLanguagePreference: function(rawValue) { if (!rawValue) return undefined; return this.languagePreferenceMapping[rawValue] || rawValue; },
  mapLengthOfStay: function(rawValue) { if (!rawValue) return undefined; return this.lengthOfStayMapping[rawValue] || rawValue; }
};
