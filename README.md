# RPA Idealista → HubSpot Integration

Pulls lead files from Idealista FTP, routes BCN/MAD by ILC, upserts **contacts** (as Marketing via your workflow trigger) and creates **deals**, associates them, and logs failures to a dead-letter folder.

## Quick start
1) Copy `env.example` to `.env` and fill values.  
2) `npm i`  
3) Run preflight check: `npm run preflight`
4) Run once: `npm run once`  
5) Cron loop: `npm run schedule`

## Preflight
Before first run, ensure the following properties exist in HubSpot with the exact API names:

**Contact properties:**
1) rpa_mark_as_marketing (checkbox)
2) bcn__lead_source (dropdown; includes option "Marketplace")
3) bcn_marketplace_level_2 (dropdown; includes option "Idealista")
4) bcn__fecha_de_contacto__manual_ (date)

**Deal properties:**
5) deal_source (dropdown; includes option "Idealista" for yellow badge)

Run: `npm run preflight`

### Routing
- ILC Madrid → **Hubs B2C – Carabanchel** → Stage: **Form Submitted** → Owner: **Jaime Orna**  
- ILC Barcelona → **Boutique Barcelona (Spain)** → Stage: **Enquire** → Owner: **Gaby Noiran**

### HubSpot properties pushed
- `bcn__lead_source` = "Marketplace"
- `platform_level_2__marketplaces___bcn_boutique_` = "Idealista"
- `bcn__fecha_de_contacto__manual_` = YYYY-MM-DD
- Optional helpers: `entry_point`, `lead_origin___high_level_`, `ya_estaba_en_el_crm_`

**Scope control:** The yellow badge and the "Idealista – …" deal name prefix are applied **only** when a lead's `source` is in `DEAL_BADGE_SOURCES` (default: `Idealista`). Leads from other sources will keep a neutral name (`Enquiry – …`) and no badge.

> Use your single workflow trigger property (e.g., `rpa_mark_as_marketing=true`) to mark contacts as Marketing.

## ✅ HubSpot Workflow Status — RPA: Promote to Marketing (Idealista)

**Status:** ON (live)  
**Object:** Contact  
**Purpose:** Automatically convert Idealista-synced contacts from *Non-marketing* to *Marketing*.

### How it operates
1. **Trigger type:** *Record meets a set of filter conditions*  
2. **Enrollment filter:** `rpa_mark_as_marketing = true`
3. **Re-enrollment:** **Enabled** (enrolls again if the flag is flipped to true in the future)
4. **Actions:**
   - **Set marketing contact status → Set as marketing**
   - *(Optional, recommended)* `rpa_marketing_set_at` (Date) ← set to **Now**
   - *(Optional)* Clear flag: `rpa_mark_as_marketing = false` (keeps field tidy)

### Relation to the code
- The integration sets `rpa_mark_as_marketing: "true"` during **contact upsert** (`src/config/mapping.js`).
- The workflow reacts and promotes the contact to **Marketing**; no extra API scopes are needed.
- BCN analytics properties (if present in the portal) are set only for BCN-routed leads:
  - `bcn__lead_source = "Marketplace"`
  - `bcn_marketplace_level_2 = "Idealista"`
  - `bcn__fecha_de_contacto__manual_ = <YYYY-MM-DD>`

### Preflight guard
`npm run preflight` verifies these **Contact** properties exist:
1) `rpa_mark_as_marketing` (checkbox)  
2) `bcn__lead_source` (dropdown)  
3) `bcn_marketplace_level_2` (dropdown)  
4) `bcn__fecha_de_contacto__manual_` (date)

### Test it quickly
```bash
# Create/Upsert a test contact that should be promoted to Marketing
curl -s -X POST \
  -H "Authorization: Bearer $HUBSPOT_PRIVATE_APP_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"properties":{
        "email":"workflow.test+idealista@example.com",
        "firstname":"Workflow","lastname":"Test",
        "rpa_mark_as_marketing":"true",
        "bcn__lead_source":"Marketplace",
        "bcn_marketplace_level_2":"Idealista",
        "bcn__fecha_de_contacto__manual_":"2025-08-25"
      }}' \
  https://api.hubapi.com/crm/v3/objects/contacts
```

Then open the contact in HubSpot → confirm **Marketing contact = Marketing** and (if configured) the date stamp and cleared flag.

### Operability

* **Monitor:** HubSpot → Automation → Workflows → Enrollments & History
* **Pause/Resume:** Use the workflow's **Turn off/On** button (no code change needed)
* **Scope limiting (optional):** Add filter `entry_point contains "Idealista"` or (`bcn__lead_source = Marketplace` AND `bcn_marketplace_level_2 = Idealista`) if you only want Idealista leads to be auto-promoted.
