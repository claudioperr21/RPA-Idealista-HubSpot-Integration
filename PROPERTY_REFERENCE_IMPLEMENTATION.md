# Property Reference Implementation Summary

## Overview

This document summarizes the implementation of property reference-based mapping for Idealista leads, allowing proper assignment of Unit Type and Community properties based on Idealista reference numbers.

## Changes Implemented

### 1. **Created Property Reference Lookup Tables** (`src/config/propertyReferenceLookup.js`)

**Purpose:** Map Idealista reference numbers to property details

**Data Sources:**
- `BCN Idealista References - Sheet1.csv` - Barcelona properties
- `Mardid Carabanchel Idealista Link with Unit Type - Sheet1.csv` - Madrid properties

**Functions:**
- `getBcnPropertyDetails(propertyReference)` - Returns `{ community, unitType }`
- `getMadridPropertyDetails(propertyReference)` - Returns `{ unitType }`
- `getPropertyDetails(propertyReference, city)` - Generic lookup for any city

**Example:**
```javascript
const details = getBcnPropertyDetails("108283866");
// Returns: { community: "La Pedrera", unitType: "Private Apartment" }
```

### 2. **Updated Lead Parser** (`src/ingest/parseLeadFile.js`)

**Changes:**
- Now captures `propertyReference`, `propertyCode`, and `propertyId` from the Idealista FTP data
- These fields are at the property level in the JSON structure
- Maintains backward compatibility with `customerReference` parsing as fallback

**New Lead Object Fields:**
```javascript
{
  propertyReference: "108283866",  // NEW
  propertyCode: "BCN-PED-001",     // NEW
  propertyId: 108283866,           // NEW
  communityPreference: "La Pedrera", // Fallback from customerReference
  bcn_unit_type_preferred: "Private Apartment" // Fallback
}
```

### 3. **Updated Mapping Logic** (`src/config/mapping.js`)

**Contact Properties (Barcelona):**
- ✅ Kept: `bcn__lead_source` = "Marketplace"
- ✅ Kept: `platform_level_2__marketplaces___bcn_boutique_` = "Idealista"
- ✅ Kept: `building_of_interest__barcelona_` = "Barcelona Boutique"
- ❌ **REMOVED**: `bcn__fecha_de_contacto__manual_` - No longer auto-set (left blank)
- ❌ **REMOVED**: `bcn__community_preference` - Moved to deal level
- ❌ **REMOVED**: `bcn__unit_type_preferred` - Moved to deal level

**Deal Properties (Barcelona):**
- ✅ **NEW**: `bcn__community_preference` - Set from property reference lookup
- ✅ **NEW**: `bcn__unit_type_preferred` - Set from property reference lookup
- ❌ **REMOVED**: `closedate` - No longer auto-set (left blank)

**Deal Properties (Madrid):**
- ✅ **NEW**: `carabanchel__unit_type` - Set from property reference lookup
- ❌ **REMOVED**: `closedate` - No longer auto-set (left blank)

**Lookup Logic:**
```javascript
// 1. Try to get details from property reference lookup table
const propertyDetails = getPropertyDetails(lead.propertyReference, route.city);

// 2. If found, use lookup data
if (propertyDetails) {
  dealProps[BCN.COMMUNITY_PREF] = propertyDetails.community;
  dealProps[BCN.UNIT_TYPE_PREF] = propertyDetails.unitType;
}

// 3. Otherwise, fall back to parsed customerReference
else {
  dealProps[BCN.COMMUNITY_PREF] = lead.communityPreference;
  dealProps[BCN.UNIT_TYPE_PREF] = lead.bcn_unit_type_preferred;
}
```

### 4. **Updated Test Files**

Updated the following test JSON files to include property-level fields:
- `data/inbox/sample-lead.json` - Madrid example with reference "107249364"
- `data/inbox/sample-barcelona-lead.json` - Barcelona example with reference "108283866"
- `data/inbox/barcelona-test.json` - Reference "109231706" (Monumental)
- `data/inbox/barcelona-gracia-test.json` - Reference "107812520" (Gracia)
- `data/inbox/madrid-test.json` - Reference "107249364" (Studio Standard)

**New Structure:**
```json
{
  "customerCode": "ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e",
  "customerReference": "Barcelona La Pedrera Property",
  "customerProperties": [
    {
      "propertyId": 108283866,
      "propertyCode": "BCN-PED-001",
      "propertyReference": "108283866",
      "propertyOperation": "rent",
      "propertyLeads": [...]
    }
  ]
}
```

## Key Requirements Met

### ✅ Barcelona
- [x] Community Preference set on **DEAL** (not contact)
- [x] Unit Type Preferred set on **DEAL** (not contact)
- [x] Values sourced from property reference lookup
- [x] `bcn__fecha_de_contacto__manual_` left blank (not auto-set)

### ✅ Madrid
- [x] Unit Type set on **DEAL** based on property reference
- [x] `closedate` left blank (not auto-set)

## Property Reference Mappings

### Barcelona Properties
| Reference | Community | Unit Type |
|-----------|-----------|-----------|
| 108283866 | La Pedrera | Private Apartment |
| 107812520 | Gracia | Private Apartment |
| 107590408 | Poblenou | Private Apartment |
| 108892933 | Poblenou | Private Apartment |
| 109556763 | Sant Antoni | Coliving Room |
| 109231706 | Monumental | Coliving Room |

### Madrid Properties (Carabanchel)
| Reference | Unit Type |
|-----------|-----------|
| 107249364 | Studio Standard |
| 107249437 | Studio Comfort |
| 107249284 | Studio Standard with a Terrace |
| 107249471 | Rooftop Studio |
| 107249633 | 2 Bedroom (1 Double + 1 Single) |
| 107249697 | 2 Bedroom with Terrace |
| 107249663 | 2 Bedroom Rooftop |

## Important Notes

### Madrid Unit Type Property Name

⚠️ **ACTION REQUIRED:** The Madrid Unit Type property is currently set as `carabanchel__unit_type` in the code. You need to **verify the actual property name in HubSpot** and update it in `src/config/mapping.js` line 82:

```javascript
// Line 82 in src/config/mapping.js
dealProps['carabanchel__unit_type'] = propertyDetails.unitType;
```

Replace `'carabanchel__unit_type'` with the correct internal property name from HubSpot.

### Duplicate Reference Number

⚠️ **NOTICE:** Reference `107249633` appears twice in the Madrid CSV with different unit types:
- 2 Bedroom (1 Double + 1 Single)
- 2 Bedroom (2 Double)

Currently mapped to the first occurrence. Please clarify which is correct or if there should be two separate references.

### Backward Compatibility

The system maintains backward compatibility:
- If `propertyReference` is NOT present in the FTP data, it falls back to parsing `customerReference` text
- Existing test files without property-level fields will still work (using fallback logic)

### Real FTP Data Verification

⚠️ **ACTION REQUIRED:** Verify that the actual Idealista FTP feed includes these fields:
- `propertyReference` (at the property level)
- `propertyCode` (at the property level)
- `propertyId` (at the property level)

If the real FTP data doesn't include these fields, you'll need to:
1. Contact Idealista to request them, OR
2. Rely on the fallback `customerReference` parsing (less reliable)

## Testing

To test the implementation:

```bash
# Test with a Barcelona lead
node test-complete-bcn-integration.js

# Test with a Madrid lead
node test-complete-integration.js
```

The tests should now:
1. Parse property reference from the JSON
2. Look up community/unit type from the reference number
3. Set these properties on the **DEAL** (not contact)
4. Leave date fields blank

## Migration Notes

### Existing Contacts
Existing contacts in HubSpot will:
- Keep their existing `bcn__fecha_de_contacto__manual_` values
- Keep their existing `bcn__community_preference` values (on contact)

### New Leads
New leads will:
- Have `bcn__fecha_de_contacto__manual_` left blank on contact
- Have `bcn__community_preference` and `bcn__unit_type_preferred` set on DEAL
- Have `closedate` left blank on deal

This means you may have data in different places for old vs. new leads. Consider:
1. Running a data migration in HubSpot to move old contact properties to deals
2. Or documenting this difference for your team

## Files Modified

1. ✅ `src/config/propertyReferenceLookup.js` - NEW
2. ✅ `src/config/mapping.js` - Updated
3. ✅ `src/ingest/parseLeadFile.js` - Updated
4. ✅ `data/inbox/sample-lead.json` - Updated
5. ✅ `data/inbox/sample-barcelona-lead.json` - Updated
6. ✅ `data/inbox/barcelona-test.json` - Updated
7. ✅ `data/inbox/barcelona-gracia-test.json` - Updated
8. ✅ `data/inbox/madrid-test.json` - Updated

## Next Steps

1. **Verify Madrid property name** - Update `carabanchel__unit_type` to the correct HubSpot internal name
2. **Verify FTP data structure** - Check if real Idealista data includes `propertyReference`
3. **Add more properties** - Update lookup tables as new properties are added to Idealista
4. **Test thoroughly** - Run integration tests to ensure everything works as expected
5. **Consider data migration** - For existing HubSpot data if needed

