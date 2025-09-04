const { processLead } = require('./src/services/processLead');
const NotificationService = require('./src/services/notificationService');

// Mock the HubSpot client to simulate 409 errors
jest.mock('./src/clients/hubspotClient', () => ({
  upsertContact: jest.fn(),
  createDeal: jest.fn(),
  associateDealToContact: jest.fn()
}));

// Mock the dedupe store
jest.mock('./src/ingest/dedupeStore', () => ({
  seen: jest.fn(() => false)
}));

// Mock the route lead service
jest.mock('./src/services/routeLead', () => jest.fn(() => ({ city: 'Barcelona' })));

// Mock the mapping
jest.mock('./src/config/mapping', () => ({
  contact: jest.fn(() => ({ properties: { email: 'test@example.com' } })),
  deal: jest.fn(() => ({ properties: {} }))
}));

describe('Duplicate Error Handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should handle 409 errors gracefully and return skipped result', async () => {
    const mockHub = require('./src/clients/hubspotClient');
    
    // Mock a 409 error
    const error409 = new Error('Request failed with status code 409');
    error409.response = { status: 409 };
    
    mockHub.upsertContact.mockRejectedValue(error409);
    
    const lead = {
      email: 'test@example.com',
      leadDateISO: '2025-01-01T00:00:00.000Z',
      ilc: 'test'
    };
    
    const result = await processLead(lead);
    
    expect(result.skipped).toBe(true);
    expect(result.reason).toBe('duplicate_contact');
    expect(result.error).toContain('409');
  });

  test('should not send notifications for duplicate errors', async () => {
    const mockHub = require('./src/clients/hubspotClient');
    
    // Mock a 409 error
    const error409 = new Error('Request failed with status code 409');
    error409.response = { status: 409 };
    
    mockHub.upsertContact.mockRejectedValue(error409);
    
    const lead = {
      email: 'test@example.com',
      leadDateISO: '2025-01-01T00:00:00.000Z',
      ilc: 'test'
    };
    
    // Spy on notification service
    const spy = jest.spyOn(NotificationService, 'handleLeadError');
    
    try {
      await processLead(lead);
    } catch (error) {
      // Should not reach here for 409 errors
    }
    
    // Verify no notification was sent
    expect(spy).not.toHaveBeenCalled();
  });
});

console.log('Test script created successfully!');
console.log('Run with: npm test test-duplicate-error-handling.js');
