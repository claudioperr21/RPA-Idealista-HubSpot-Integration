# RPA Idealista → HubSpot Integration

Pulls lead files from Idealista FTP, routes BCN/MAD by ILC, upserts **contacts** (as Marketing via your workflow trigger) and creates **deals**, associates them, and logs failures to a dead-letter folder.

## Quick start
1) Copy `env.example` to `.env` and fill values.  
2) `npm i`  
3) Run preflight check: `npm run preflight`
4) Run once: `npm run once`  
5) Cron loop: `npm run schedule`

## Preflight
Before first run, ensure the following **Contact** properties exist in HubSpot with the exact API names:
1) rpa_mark_as_marketing (checkbox)
2) bcn__lead_source (dropdown; includes option "Marketplace")
3) bcn_marketplace_level_2 (dropdown; includes option "Idealista")
4) bcn__fecha_de_contacto__manual_ (date)

Run: `npm run preflight`

### Routing
- ILC Madrid → **Hubs B2C – Carabanchel** → Stage: **Form Submitted** → Owner: **Jaime Orna**  
- ILC Barcelona → **Boutique Barcelona (Spain)** → Stage: **Enquire** → Owner: **Gaby Noiran**

### HubSpot properties pushed
- `bcn__lead_source` = "Marketplace"
- `platform_level_2__marketplaces___bcn_boutique_` = "Idealista"
- `bcn__fecha_de_contacto__manual_` = YYYY-MM-DD
- Optional helpers: `entry_point`, `lead_origin___high_level_`, `ya_estaba_en_el_crm_`

> Use your single workflow trigger property (e.g., `rpa_mark_as_marketing=true`) to mark contacts as Marketing.
