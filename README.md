# RPA Idealista → HubSpot Integration

Automated lead processing from Idealista FTP feeds to HubSpot CRM with intelligent routing to Madrid and Barcelona pipelines.

## Features

- **FTP Integration**: Monitors Idealista FTP for new lead files
- **Intelligent Routing**: Routes leads to Madrid or Barcelona based on ILC codes
- **HubSpot Integration**: Creates contacts and deals with proper associations
- **Community Mapping**: Parses community preferences from REF. CLIENTE for Barcelona leads
- **Earliest Date Preservation**: Maintains the earliest contact date for BCN leads
- **Owner Assignment**: Automatically assigns Jaime (Madrid) or Gaby (Barcelona) as contact/deal owners

## Setup

### Environment Variables

Create a `.env` file with:

```env
# FTP Configuration
FTP_HOST=your-ftp-host
FTP_USER=your-ftp-username
FTP_PASS=your-ftp-password
FTP_INBOX_PATH=/inbox

# HubSpot Configuration
HUBSPOT_PRIVATE_APP_TOKEN=your-hubspot-token

# ILC Codes (Customer codes from Idealista)
ILC_MADRID=ilc31ea33ed951f2d8ab58af499d415a180f4d3f958
ILC_BARCELONA=ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e

# HubSpot Owners
OWNER_JAIME_ID=1845916920
OWNER_GABY_ID=1852943042

# HubSpot Pipelines
MADRID_PIPELINE_ID=569310661
MADRID_STAGE_FORM_SUBMITTED=850626548
BCN_PIPELINE_ID=569310661
BCN_STAGE_ENQUIRE=850626548

# Contact property for high-level lead origin (single-line text)
LEAD_ORIGIN_PROP=rpa_lead_origin_high_level
LEAD_ORIGIN_VALUE="ILS & Marketplaces"

# Optional: Enforce BCN optional properties validation
ENFORCE_BCN_OPTIONALS=false
```

### HubSpot Properties

The integration requires these **Contact** properties in HubSpot:

- `rpa__mark_as_marketing` (Checkbox) - Marketing trigger flag
- `rpa_lead_origin_high_level` (Single-line text) - Lead origin classification
- `ya_estaba_en_el_crm_` (Dropdown) - Already in CRM status
- `entry_point` (Dropdown) - Lead entry point (Idealista, Idealista-BCN, etc.)

**Deal** properties:
- `dealname` (Single-line text)
- `amount` (Number)
- `hubspot_owner_id` (Number)
- `pipeline` (Number)
- `dealstage` (Number)

## Usage

### Development

```bash
npm install
npm run preflight  # Verify HubSpot properties
npm run once       # Process one batch of files
```

### Production (Render Cron)

The live job is Render cron `crn-dch9moflot8c73admbhg`. Each run executes one pass and exits:

```bash
npm run once
```

Schedule: `*/30 * * * *` UTC. Alerts go to `tech@episode.life`.

### Production (Fly.io)

```bash
flyctl deploy
```

## HubSpot Properties Pushed

### Core Properties (All Leads)
- **Email, First Name, Last Name, Phone** - Basic contact info
- **Marketing Flag** - `rpa__mark_as_marketing` = "true"
- **Lead Origin** - `rpa_lead_origin_high_level` = "ILS & Marketplaces"
- **Already in CRM** - `ya_estaba_en_el_crm_` = "No"
- **Entry Point** - `entry_point` = "Idealista" (MAD) or "Idealista-BCN" (BCN)
- **Contact Owner** - `hubspot_owner_id` = Jaime (MAD) or Gaby (BCN)

### Deal Properties
- **Deal Name** - `dealname` = "Idealista – [Contact Name]"
- **Owner** - `hubspot_owner_id` = Jaime (MAD) or Gaby (BCN)
- **Pipeline** - Routes to Madrid or Barcelona pipeline
- **Stage** - Sets appropriate stage for each pipeline

## Owner & Deal creation policy

- **Barcelona** → Contact owner **Gaby Noiran** and **Deal owner** **Gaby** in the pipeline **Boutique Barcelona (Spain)**, stage **Enquire**.  
- **Madrid** → Contact owner **Jaime Orna** and **Deal owner** **Jaime** in **Hubs B2C – Carabanchel**, stage **Form Submitted**.

> Fix applied: previously some Madrid leads were assigned to **Gaby** and **no Barcelona deals** were created (contacts only). The code now enforces owners by routing and always creates a deal for BCN. Additionally, Barcelona leads now correctly route to the **Boutique Barcelona (Spain)** pipeline instead of the Madrid pipeline.

## Barcelona Boutique Info (Contact properties)

When a lead is routed to **Barcelona**, the integration populates these **Contact** properties:

- **[BCN] Fecha de contacto (manual)** — `bcn__fecha_de_contacto__manual_` *(earliest date kept)*
- **[BCN] Lead Source** — `bcn__lead_source` = `Marketplace`
- **[BCN] Marketplace Level 2** — `platform_level_2__marketplaces___bcn_boutique_` = `Idealista`
- **[BCN] Brokers Level 2** — `platform_level_2__brokers___bcn_boutique_`
- **[BCN] Community Preference** — `bcn__community_preference` (e.g., Monumental, Sagrada Familia, Poblenou, La Pedrera, Sant Antoni, Tetuan, Poble Sec, Park Güell, Gracia, Parlament)
- **Age Range** — `age_range`
- **Desired Check-in Date** — `desired_check_in_date`
- **Desired Check-out Date** — `desired_check_out_date`
- **[BCN] Unit Type Preferred** — `bcn__unit_type_preferred`
- **[BCN] Coliving Room Budget** — `bcn__coliving_room_budget`
- **[BCN] Private Apartment Budget** — `bcn__private_apartment_budget`
- **Desired Length of Stay** — `desired_length_of_stay`
- **Additional message [Barcelona]** — `additional_message_barcelona_`
- **Renewal status** — `renewal_status`
- **Birthday** — `birthday`
- **Procedence** — `procedence`
- **Actual status (BCN)** — `actual_status__bcn_`
- **Language of preference** — `language_of_preference`

**Contact owner** is set automatically via `hubspot_owner_id`:
- **BCN → Gaby Noiran** (`OWNER_GABY_ID`)
- **MAD → Jaime Orna** (`OWNER_JAIME_ID`)

**Card visibility hook:** The integration sets Contact property `${BUILDING_OF_INTEREST_BCN_PROP}` to **"${BUILDING_OF_INTEREST_BCN_VALUE}"** for **Barcelona** leads only (ILC_BARCELONA = ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e).  
Use this in Record customization → Conditional logic to show the *Barcelona Boutique Info* card.  
It is **never** set on Madrid, preventing accidental display there.

## Testing

### Preflight Check

```bash
npm run preflight
```

This validates that all required HubSpot properties exist and have the correct options.

### Manual Testing

Create test files in `data/inbox/` and run:

```bash
npm run once
```

## Architecture

- **FTP Client**: Monitors for new lead files
- **Lead Parser**: Extracts and normalizes lead data
- **Router**: Routes leads to Madrid or Barcelona based on ILC codes
- **HubSpot Client**: Creates/updates contacts and deals
- **Deduplication**: Prevents duplicate processing via `.ledger.json`

## Error Handling

- **FTP Errors**: Retries with exponential backoff
- **HubSpot API Errors**: Retries with exponential backoff
- **Missing Properties**: Preflight check prevents runtime errors
- **Duplicate Leads**: Automatically skipped via deduplication store

## Monitoring

The application logs all operations with timestamps and error details. Check logs for:

- FTP connection status
- Files processed
- HubSpot API calls
- Errors and retries

## Supabase persistence

We persist idempotency keys, file audit, and per-run metrics in Supabase.

- URL: `https://yckxylhahftcyuflyvwn.supabase.co`
- Env: `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`)
- Schema: `docs/sql/supabase_schema.sql`
- Deal audit: `docs/sql/hubspot_audit.sql` (`hubspot_batches`, `hubspot_deals`)

### Idempotency
`sha256(email|leadDateISO|ilc)` → stored in `leads.hash`. If a duplicate arrives, we skip processing.

### Audit
- `files` tracks FTP files and status (`pending|processed|deadletter`)
- `runs` and `run_events` provide health visibility

> Rotate the `service_role` key periodically and whenever it has been shared externally. Never expose it to browsers.

## Email Notifications

The system sends automated email notifications to `tech@episode.life` for warnings and errors.

### Notification Types

- **⚠️ Warnings**: High failure rates, performance issues, health check failures
- **🚨 Errors**: Lead processing failures, file processing errors, system errors
- **💥 Critical**: Connectivity issues, authentication failures, unhandled errors

### Configuration

Set these environment variables:

```env
# Enable email notifications
EMAIL_ENABLED=true

# Email provider (gmail or smtp)
EMAIL_PROVIDER=gmail

# Gmail configuration
EMAIL_USER=tech@episode.life
EMAIL_TO=tech@episode.life
EMAIL_APP_PASSWORD=your-gmail-app-password

# From address
EMAIL_FROM=tech@episode.life

# Notification thresholds
NOTIFICATION_COOLDOWN_MINUTES=30
LEAD_FAILURE_RATE_THRESHOLD=50
CONSECUTIVE_FAILURES_THRESHOLD=3
FILE_FAILURES_THRESHOLD=2
```

### Testing

Run the email notification test:

```bash
node test-email-notifications.js
```

### Features

- **Cooldown System**: Prevents notification spam (30-minute cooldown for warnings/errors, 5-minute for critical)
- **Smart Filtering**: Ignores duplicate lead errors, focuses on actionable issues
- **Rich Templates**: HTML emails with detailed error information and stack traces
- **Run Context**: Includes run IDs and metrics for debugging
- **Automatic Analysis**: Analyzes run results and sends appropriate notifications
