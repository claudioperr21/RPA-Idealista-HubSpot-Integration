# Rejected Deal Duplicate Creation Feature

## Overview

This feature prevents duplicate deal creation when a contact already has active deals in HubSpot, but allows new deals to be created when all existing deals are in "inactive" stages (Rejected, Disqualified, Repesca Leads A., or Lapsed).

## How It Works

### Logic Flow

1. **Lead Processing**: When a new lead comes in from Idealista:
   - Contact is created/updated in HubSpot
   - System checks for existing deals associated with the contact
   - System classifies each deal as either "active" or "inactive" based on its stage

2. **Decision Making**:
   - **If contact has active deals**: Skip deal creation and log the reason
   - **If contact has only inactive deals**: Create a new deal and log the inactive deals
   - **If contact has no deals**: Create a new deal

3. **Association**: New deals are automatically associated with the existing contact

### Inactive Stages

Deals in the following stages are considered "inactive":
- **Rejected / Disqualified**: Leads that were rejected or didn't qualify
- **Repesca Leads A.**: Leads that are being "fished back" / reconsidered
- **Lapsed**: Leads that have gone inactive/stale

## Configuration

### Step 1: Find Your Stage IDs

Run the utility script to discover stage IDs in your HubSpot pipelines:

```bash
node src/utils/fetchPipelineStages.js
```

This will display all stages for both Madrid and Barcelona pipelines and highlight the ones matching "rejected", "disqualified", "repesca", and "lapsed".

### Step 2: Update Environment Variables

Add the stage IDs to your `.env` file:

```env
# Madrid Pipeline Inactive Stage IDs (comma-separated)
MADRID_INACTIVE_STAGE_IDS=850453987,1492136125,1491607795

# Barcelona Pipeline Inactive Stage IDs (comma-separated)
BCN_INACTIVE_STAGE_IDS=720711126,720711127,720711128
```

**Note**: Replace the example IDs above with the actual stage IDs from your HubSpot account.

## Testing

### Automated Tests

Run the test script to verify configuration:

```bash
node test-rejected-deal-creation.js
```

This will:
- Check if inactive stage IDs are properly configured
- Test the stage classification logic
- Provide examples for manual testing

### Manual Testing

#### Test Case 1: Contact with Active Deal

1. Create a test contact in HubSpot
2. Create a deal for that contact in an active stage (e.g., "Form Submitted")
3. Process a new lead for that email address
4. **Expected**: No new deal is created, log shows "Skipping deal creation... has active deals"

#### Test Case 2: Contact with Rejected Deal

1. Find a contact with a deal in a rejected/lapsed stage
2. Process a new lead for that email address
3. **Expected**: A NEW deal is created, log shows "Contact has inactive deals... Creating new deal"

#### Test Case 3: New Contact

1. Process a lead with a new email address
2. **Expected**: New contact and new deal are both created

### Testing Specific Contacts

You can test a specific contact using the Node.js REPL:

```javascript
const { testSpecificContact } = require('./test-rejected-deal-creation');

// Test a Madrid contact
await testSpecificContact('12345678', '569310661');

// Test a Barcelona contact
await testSpecificContact('87654321', '425065937');
```

## Logging

The system logs detailed information about deal creation decisions:

### When Skipping Deal Creation:
```
Skipping deal creation for test@example.com: contact has 2 active deal(s). Active deal IDs: 123456, 789012
```

### When Creating Deal with Inactive Deals:
```
Contact 12345678 has 1 inactive deal(s). Creating new deal. Inactive deal IDs: 456789
```

### When Processing Normally:
```
Processed lead: contact 12345678 ↔ deal 789012 (MAD)
```

## Files Modified

- `src/config/pipelines.js`: Added `inactiveStageIds` configuration
- `src/clients/hubspotClient.js`: Added deal checking functions
- `src/services/processLead.js`: Added deal checking logic before creation
- `env.example`: Added inactive stage ID configuration examples
- `src/utils/fetchPipelineStages.js`: Utility to discover stage IDs

## API Functions

### `getExistingDealsForContact(contactId)`
Fetches all deals associated with a contact including their stage and pipeline.

### `isInactiveDealStage(stageId, pipelineId)`
Checks if a specific stage is in the inactive list for a pipeline.

### `checkContactHasActiveDeals(contactId, pipelineId)`
Comprehensive check that returns:
- `hasActiveDeals`: Boolean indicating if contact has any active deals
- `hasInactiveDeals`: Boolean indicating if contact has any inactive deals
- `dealCount`: Total number of deals
- `activeDeals`: Array of active deal objects
- `inactiveDeals`: Array of inactive deal objects

## Troubleshooting

### Issue: New deals are always being created

**Solution**: Check that your inactive stage IDs are correctly configured:
1. Run `node src/utils/fetchPipelineStages.js`
2. Verify the stage IDs match exactly (including case)
3. Check that the `.env` file is being loaded properly

### Issue: No new deals are being created for rejected leads

**Solution**: Verify the deal is actually in an inactive stage:
1. Check the deal's current stage in HubSpot
2. Confirm that stage ID is in your inactive list
3. Check the logs for the reason deals are being skipped

### Issue: fetchPipelineStages.js returns 401 Unauthorized

**Solution**: 
1. Verify `HUBSPOT_PRIVATE_APP_TOKEN` is set in your `.env` file
2. Check the token has `crm.pipelines.read` scope
3. Ensure the `.env` file is in the project root directory

## Support

For issues or questions:
1. Check the logs in your application
2. Run the test script: `node test-rejected-deal-creation.js`
3. Verify your environment variables are correctly set
4. Review this documentation for configuration steps

