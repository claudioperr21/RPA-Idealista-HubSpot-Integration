# HubSpot Setup Guide for RPA Idealista Integration

## 🎯 Goal: See Real Contacts and Deals in HubSpot

This guide will help you configure HubSpot to see the actual Madrid and Barcelona leads with all the new features (community preferences, earliest date preservation, etc.).

## 📋 Prerequisites

1. **HubSpot Account** with admin access
2. **Private App Token** with CRM permissions
3. **Pipeline IDs** for Madrid and Barcelona
4. **Owner IDs** for Jaime and Gaby

## 🔧 Step 1: Create HubSpot Private App

1. Go to **Settings** → **Account Setup** → **Integrations** → **Private Apps**
2. Click **Create private app**
3. Name it: `RPA Idealista Integration`
4. Select scopes:
   - **CRM** → **Contacts** (Read & Write)
   - **CRM** → **Deals** (Read & Write)
   - **CRM** → **Properties** (Read)
5. Click **Create app**
6. Copy the **Private App Token** (starts with `pat-`)

## 🏗️ Step 2: Create Required Contact Properties

### 2.1 Basic Properties (if not exists)

Go to **Settings** → **Properties** → **Contact properties** and create:

#### `rpa_mark_as_marketing`
- **Field Type**: Checkbox
- **Group**: Contact information
- **Label**: RPA Mark as Marketing
- **Internal Name**: `rpa_mark_as_marketing`

#### `lead_origin___high_level_`
- **Field Type**: Single-line text
- **Group**: Contact information  
- **Label**: Lead Origin (High Level)
- **Internal Name**: `lead_origin___high_level_`

#### `ya_estaba_en_el_crm_`
- **Field Type**: Single-line text
- **Group**: Contact information
- **Label**: Ya estaba en el CRM
- **Internal Name**: `ya_estaba_en_el_crm_`

#### `entry_point`
- **Field Type**: Single-line text
- **Group**: Contact information
- **Label**: Entry Point
- **Internal Name**: `entry_point`

### 2.2 Barcelona-Specific Properties

#### `bcn__lead_source`
- **Field Type**: Dropdown
- **Group**: Contact information
- **Label**: [BCN] Lead Source
- **Internal Name**: `bcn__lead_source`
- **Options**: Add "Marketplace"

#### `bcn_marketplace_level_2`
- **Field Type**: Dropdown
- **Group**: Contact information
- **Label**: [BCN] Marketplace Level 2
- **Internal Name**: `bcn_marketplace_level_2`
- **Options**: Add "Idealista"

#### `bcn__fecha_de_contacto__manual_`
- **Field Type**: Date
- **Group**: Contact information
- **Label**: [BCN] Fecha de contacto (manual)
- **Internal Name**: `bcn__fecha_de_contacto__manual_`

#### `bcn__community_preference` ⭐ NEW
- **Field Type**: Dropdown
- **Group**: Contact information
- **Label**: [BCN] Community Preference
- **Internal Name**: `bcn__community_preference`
- **Options**: Add all these values:
  - Monumental
  - Sagrada Familia
  - Poblenou
  - La Pedrera
  - Sant Antoni
  - Tetuan
  - Poble Sec
  - Park Güell
  - Gracia
  - Parlament

## 💼 Step 3: Create Required Deal Properties

### 3.1 Deal Source Property

Go to **Settings** → **Properties** → **Deal properties** and create:

#### `deal_source`
- **Field Type**: Dropdown
- **Group**: Deal information
- **Label**: Deal Source
- **Internal Name**: `deal_source`
- **Options**: Add "Idealista"

## 👥 Step 4: Get Owner IDs

1. Go to **Settings** → **Account Setup** → **Users & Teams**
2. Find **Jaime** and **Gaby**
3. Click on each user and copy their **User ID** from the URL
   - URL format: `https://app.hubspot.com/users/1234567/...`
   - The number `1234567` is the User ID

## 🚀 Step 5: Get Pipeline IDs

### 5.1 Madrid Pipeline
1. Go to **Sales** → **Deals** → **Pipelines**
2. Find your **Madrid pipeline** (or create one)
3. Copy the **Pipeline ID** from the URL
   - URL format: `https://app.hubspot.com/pipelines/1234567/...`
   - The number `1234567` is the Pipeline ID

### 5.2 Barcelona Pipeline
1. Create a new pipeline for Barcelona (if not exists)
2. Copy the **Pipeline ID** from the URL

### 5.3 Get Stage IDs
1. Click on each pipeline
2. Find the stages:
   - **Madrid**: "Form Submitted" stage
   - **Barcelona**: "Enquire" stage
3. Copy the **Stage ID** from the URL
   - URL format: `https://app.hubspot.com/pipelines/1234567/stages/9876543/...`
   - The number `9876543` is the Stage ID

## ⚙️ Step 6: Configure Environment Variables

Create a `.env` file in your project root:

```env
# ===== FTP =====
FTP_HOST=ftp1.idealista.com
FTP_USER=nodeliving
FTP_PASSWORD=your_ftp_password
FTP_REMOTE_DIR=/leads

# ===== ROUTING (ILC codes) =====
ILC_MADRID=ilc31ea33ed951f2d8ab58af499d415a180f4d3f958
ILC_BARCELONA=ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e

# ===== HUBSPOT =====
HUBSPOT_PRIVATE_APP_TOKEN=pat-your-token-here
# Owners
OWNER_JAIME_ID=1845916920
OWNER_GABY_ID=your-gaby-user-id
# Pipelines
MADRID_PIPELINE_ID=569310661
MADRID_STAGE_FORM_SUBMITTED=850626548
BCN_PIPELINE_ID=your-bcn-pipeline-id
BCN_STAGE_ENQUIRE=your-bcn-stage-id

# ===== RUNTIME =====
RETRY_ATTEMPTS=3
POLL_INTERVAL_MIN=30
CONCURRENCY=3

# ===== DEAL BADGE =====
DEAL_BADGE_PROP=deal_source
DEAL_BADGE_SOURCES=Idealista
DEAL_BADGE_LABEL=Idealista
```

## 🧪 Step 7: Test the Setup

1. **Run preflight check**:
   ```bash
   npm run preflight
   ```
   This should pass without errors.

2. **Create test files** in `data/inbox/`:
   - `madrid-test.json` (Madrid lead)
   - `barcelona-test.json` (Barcelona lead with community)

3. **Run the application**:
   ```bash
   npm run once
   ```

## 📊 Step 8: Verify in HubSpot

After running the application, you should see:

### Contacts
- **Madrid contacts**: `entry_point = "Idealista-MAD"`
- **Barcelona contacts**: `entry_point = "Idealista-BCN"`
- **Barcelona contacts with community**: `bcn__community_preference` populated

### Deals
- **Madrid deals**: In Madrid pipeline, owned by Jaime
- **Barcelona deals**: In Barcelona pipeline, owned by Gaby
- **All deals**: Have "Idealista" badge and are associated with contacts

## 🔍 Troubleshooting

### Common Issues:

1. **"Missing required HubSpot contact properties"**
   - Make sure all contact properties are created with exact internal names
   - Check that dropdown options match exactly

2. **"Pipeline not found"**
   - Verify pipeline IDs are correct
   - Ensure you have access to the pipelines

3. **"Owner not found"**
   - Verify owner IDs are correct
   - Ensure users exist and are active

4. **"Permission denied"**
   - Check that your private app token has the right permissions
   - Ensure the token is not expired

## 📞 Need Help?

If you encounter issues:
1. Check the application logs: `fly logs`
2. Verify all properties exist in HubSpot
3. Test with a single lead file first
4. Ensure all environment variables are set correctly

## 🎉 Success!

Once configured, you'll see:
- ✅ Real contacts created in HubSpot
- ✅ Real deals in respective pipelines
- ✅ Community preferences for Barcelona leads
- ✅ Earliest date preservation working
- ✅ Proper ownership and associations
