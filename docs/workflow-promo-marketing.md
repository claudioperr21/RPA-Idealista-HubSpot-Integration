# RPA – Promote to Marketing (Idealista)

**Status:** ON  
**Last updated:** 2025-08-25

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

### Changelog
- 2025-08-25: Workflow created and enabled. Re-enrollment ON. Action: Set as marketing. Optional actions documented.
