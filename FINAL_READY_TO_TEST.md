# 🎉 READY TO TEST - HubSpot Integration!

## ✅ **Property Names Corrected and Verified!**

All property names have been updated to match your HubSpot configuration:

### ✅ **Working Properties:**
- ✅ `rpa__mark_as_marketing` - EXISTS (corrected with double underscore)
- ✅ `bcn__lead_source` - EXISTS (with "Marketplace" option)
- ✅ `bcn__community_preference` - EXISTS (with all 10 community options)
- ✅ `bcn_marketplace_level_2` - EXISTS
- ✅ `bcn__fecha_de_contacto__manual_` - EXISTS
- ✅ `ya_estaba_en_el_crm_` - EXISTS
- ✅ `entry_point` - EXISTS
- ✅ `rpa_lead_origin_high_level` - EXISTS ⭐ NEW!

### ✅ **All Properties Ready!**
No missing properties - everything is configured and working!

## 📋 **Final .env Configuration**

Create a `.env` file with these exact values:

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

# ===== LEAD ORIGIN =====
LEAD_ORIGIN_PROP=rpa_lead_origin_high_level
LEAD_ORIGIN_VALUE="ILS & Marketplaces"
```

## 🧪 **Test Files Ready**

- `data/inbox/madrid-test.json` - Creates Madrid contact/deal
- `data/inbox/barcelona-test.json` - Creates Barcelona contact/deal with Sagrada Familia community
- `data/inbox/barcelona-gracia-test.json` - Creates Barcelona contact/deal with Gracia community

## 🚀 **Testing Steps**

1. **Create the .env file** with the configuration above
2. **Run preflight check**:
   ```bash
   npm run preflight
   ```
3. **Run the integration**:
   ```bash
   npm run once
   ```
4. **Check HubSpot** for real contacts and deals!

## 🎯 **Expected Results in HubSpot**

### Contacts Created:
- **Madrid**: Juan Pérez Martínez (entry_point: "Idealista-MAD", lead_origin: "ILS & Marketplaces")
- **Barcelona**: María García López (entry_point: "Idealista-BCN", community: "Sagrada Familia", lead_origin: "ILS & Marketplaces")
- **Barcelona**: Carlos Rodríguez Fernández (entry_point: "Idealista-BCN", community: "Gracia", lead_origin: "ILS & Marketplaces")

### Deals Created:
- **Madrid**: "Idealista – Juan Pérez Martínez" → Jaime's pipeline
- **Barcelona**: "Idealista – María García López" → Gaby's pipeline
- **Barcelona**: "Idealista – Carlos Rodríguez Fernández" → Gaby's pipeline

## 🎉 **Success Indicators**

You'll know it's working when you see:
- ✅ Preflight check passes without errors
- ✅ Contacts created in HubSpot with proper properties
- ✅ All contacts have `rpa_lead_origin_high_level` set to "ILS & Marketplaces"
- ✅ Deals created in respective pipelines with correct owners
- ✅ Barcelona contacts have community preferences set
- ✅ All deals have "Idealista" badge

## 🔧 **New Property Details**

The integration now sets the **Lead Origin (High Level)** property on all contacts:
- **Property Name**: `rpa_lead_origin_high_level`
- **Value**: "ILS & Marketplaces"
- **Purpose**: High-level source classification used for reporting
- **Scope**: Applied to ALL contacts (both Madrid and Barcelona)

---

**🎉 Everything is ready! You can now test the complete integration! 🚀**
