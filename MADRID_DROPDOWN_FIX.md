# Madrid Unit Type Dropdown Fix

## Issue Summary

**Error:** 400 Bad Request when creating Madrid deals  
**Cause:** Unit type values in lookup table didn't match HubSpot dropdown options  
**File:** `ilc31ea33ed951f2d8ab58af499d415a180f4d3f958_20251015_174700.json`

## Root Cause

The values from your CSV file didn't match the exact dropdown options configured in HubSpot.

### Mismatched Values:

| Property ID | CSV Value (Wrong) | HubSpot Dropdown (Correct) |
|-------------|-------------------|----------------------------|
| 107249633 | ❌ "2 Bedroom (1 Double + 1 Single)" | ✅ "2-bed Apartment" |
| 107249697 | ❌ "2 Bedroom with Terrace" | ✅ "2-bed with Terrace" |
| 107249663 | ❌ "2 Bedroom Rooftop" | ✅ "2-bed Rooftop" |
| 107249284 | ❌ "Studio Standard with a Terrace" | ✅ "Studio Standard with Terrace" |
| 107249471 | ❌ "Rooftop Studio" | ✅ "Studio Rooftop" |

## HubSpot Allowed Options

The `unit_type__carabanchel_` property in HubSpot only accepts these exact values:

1. ✅ "Studio Comfort"
2. ✅ "Studio Standard"
3. ✅ "Studio Standard with Terrace"
4. ✅ "Studio Rooftop"
5. ✅ "2-bed Apartment"
6. ✅ "2-bed with Terrace"
7. ✅ "2-bed Rooftop"

## Fix Applied

Updated `src/config/propertyReferenceLookup.js` with correct HubSpot values:

```javascript
const MADRID_PROPERTY_MAP = {
  "107249364": { unitType: "Studio Standard" },
  "107249437": { unitType: "Studio Comfort" },
  "107249284": { unitType: "Studio Standard with Terrace" },  // Fixed
  "107249471": { unitType: "Studio Rooftop" },                // Fixed
  "107249633": { unitType: "2-bed Apartment" },               // Fixed
  "107249697": { unitType: "2-bed with Terrace" },            // Fixed
  "107249663": { unitType: "2-bed Rooftop" }                  // Fixed
};
```

## Deployment Instructions

The code has been updated and pushed to GitHub. To deploy:

```bash
fly deploy
```

Or if you prefer to deploy manually from the Fly.io dashboard, the latest commit is ready.

## Testing

All tests pass with the new values:

```
✅ Test 8: Real FTP File from Idealista
  - Property ID: 107249633
  - Unit Type: "2-bed Apartment" ✅
```

## Commits

- `de02757` - fix: Update Madrid unit type values to match HubSpot dropdown options
- `e295e66` - test: Update test assertions for corrected Madrid dropdown values

## Next Steps

1. **Deploy to Production:**
   ```bash
   fly deploy
   ```

2. **Verify:** Once deployed, the failed file should process successfully on the next run

3. **Monitor:** Check HubSpot to confirm Madrid deals are being created with correct unit types

## Important Note

If you add new properties to Idealista in the future, make sure the unit type values you add to `src/config/propertyReferenceLookup.js` **exactly match** the dropdown options in HubSpot.

To check HubSpot dropdown options:
1. Go to HubSpot → Settings → Properties → Deal Properties
2. Find "Unit Type [CARABANCHEL]" property
3. Check the "Options" section for exact values
4. Use those exact values (case-sensitive) in your lookup table

