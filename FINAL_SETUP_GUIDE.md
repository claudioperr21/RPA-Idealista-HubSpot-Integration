# 🎯 Final Setup Guide - Ready to Test!

## ✅ **HubSpot Connection Verified!**

Your HubSpot account is perfectly configured for the RPA Idealista integration. Here's everything you need:

## 📋 **Complete .env Configuration**

Create a `.env` file in your project root with these exact values:

```env
# ===== FTP =====
FTP_HOST=ftp1.idealista.com
FTP_USER=nodeliving
FTP_PASSWORD=kliWruj3
FTP_REMOTE_DIR=/leads

# ===== ROUTING (ILC codes) =====
ILC_MADRID=ilc31ea33ed951f2d8ab58af499d415a180f4d3f958
ILC_BARCELONA=ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e

# ===== HUBSPOT =====
HUBSPOT_PRIVATE_APP_TOKEN=pat-eu1-8a96957f-c9c3-4921-8278-f48b78dd2186
HUBSPOT_CLIENT_SECRET=90c25674-7386-47b7-9a13-e71528358cde

# Owners (VERIFIED)
OWNER_JAIME_ID=1845916920
OWNER_GABY_ID=1852943042

# Pipelines (VERIFIED)
MADRID_PIPELINE_ID=569310661
MADRID_STAGE_FORM_SUBMITTED=850626548
BCN_PIPELINE_ID=425065937
BCN_STAGE_ENQUIRE=720711125

# ===== RUNTIME =====
RETRY_ATTEMPTS=3
POLL_INTERVAL_MIN=30
CONCURRENCY=3

# ===== DEAL BADGE =====
DEAL_BADGE_PROP=deal_source
DEAL_BADGE_SOURCES=Idealista
DEAL_BADGE_LABEL=Idealista
```

## 🔧 **Manual Steps Required**

### 1. Create Missing Contact Properties

Go to **HubSpot Settings** → **Properties** → **Contact properties** and create:

#### `rpa__mark_as_marketing` ⭐ UPDATED NAME
- **Field Type**: Checkbox
- **Group**: Contact information
- **Label**: RPA Mark as Marketing
- **Internal Name**: `rpa__mark_as_marketing` (note the double underscore)
- **Description**: Internal flag set by Idealista → HubSpot integration to promote contact to Marketing via workflow

#### `lead_origin___high_level_`
- **Field Type**: Single-line text
- **Group**: Contact information
- **Label**: Lead Origin (High Level)
- **Internal Name**: `lead_origin___high_level_`

## ✅ **Already Configured (No Action Needed)**

- ✅ `ya_estaba_en_el_crm_` - EXISTS
- ✅ `entry_point` - EXISTS
- ✅ `bcn__lead_source` - EXISTS (Used by RPA to tag Barcelona marketplace leads with "Marketplace")
- ✅ `bcn_marketplace_level_2` - EXISTS
- ✅ `bcn__fecha_de_contacto__manual_` - EXISTS
- ✅ `bcn__community_preference` - EXISTS ⭐
- ✅ `deal_source` - EXISTS (with "Idealista" option)
- ✅ **Jaime Orna** (ID: 1845916920) - Active
- ✅ **Gaby Noiran** (ID: 1852943042) - Active
- ✅ **Madrid Pipeline**: "Hubs B2C - Carabanchel" (ID: 569310661)
- ✅ **Barcelona Pipeline**: "Boutique Barcelona (Spain)" (ID: 425065937)

## 🧪 **Test Files Ready**

The following test files are ready in `data/inbox/`:
- `madrid-test.json` - Creates Madrid contact/deal
- `barcelona-test.json` - Creates Barcelona contact/deal with Sagrada Familia community
- `barcelona-gracia-test.json` - Creates Barcelona contact/deal with Gracia community

## 🚀 **Testing Steps**

1. **Create the missing properties** in HubSpot (2 properties)
2. **Create the .env file** with the configuration above
3. **Run preflight check**:
   ```bash
   npm run preflight
   ```
4. **Run the integration**:
   ```bash
   npm run once
   ```
5. **Check HubSpot** for real contacts and deals!

## 🎯 **Expected Results in HubSpot**

### Contacts Created:
- **Madrid**: Juan Pérez Martínez (entry_point: "Idealista-MAD")
- **Barcelona**: María García López (entry_point: "Idealista-BCN", community: "Sagrada Familia")
- **Barcelona**: Carlos Rodríguez Fernández (entry_point: "Idealista-BCN", community: "Gracia")

### Deals Created:
- **Madrid**: "Idealista – Juan Pérez Martínez" → Jaime's pipeline
- **Barcelona**: "Idealista – María García López" → Gaby's pipeline
- **Barcelona**: "Idealista – Carlos Rodríguez Fernández" → Gaby's pipeline

## 🔍 **Troubleshooting**

If you encounter issues:

1. **"Missing required HubSpot contact properties"**
   - Make sure you created the 2 missing properties manually
   - Check that internal names match exactly (note `rpa__mark_as_marketing` has double underscore)

2. **"Pipeline not found"**
   - The pipeline IDs are verified and correct
   - Ensure you have access to both pipelines

3. **"Owner not found"**
   - The owner IDs are verified and correct
   - Both Jaime and Gaby are active users

## 🎉 **Success Indicators**

You'll know it's working when you see:
- ✅ Preflight check passes without errors
- ✅ Contacts created in HubSpot with proper properties
- ✅ Deals created in respective pipelines with correct owners
- ✅ Barcelona contacts have community preferences set
- ✅ All deals have "Idealista" badge

## 📞 **Need Help?**

If you encounter any issues:
1. Check the application logs
2. Verify all properties exist in HubSpot
3. Ensure the .env file has the correct values
4. Test with a single file first

---

**Ready to see real contacts and deals in HubSpot! 🚀**
