const { processLead } = require('../../src/services/processLead');
const routeLead = require('../../src/services/routeLead');
const mapping = require('../../src/config/mapping');
const hub = require('../../src/clients/hubspotClient');
const { seen } = require('../../src/ingest/dedupeStore');

// Mock dependencies
jest.mock('../../src/services/routeLead');
jest.mock('../../src/config/mapping');
jest.mock('../../src/clients/hubspotClient');
jest.mock('../../src/ingest/dedupeStore');

describe('Lead Processing Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('processLead', () => {
    it('should process a new lead successfully', async () => {
      const lead = {
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phoneFull: '+34612345678',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        source: 'Idealista'
      };

      const route = {
        city: 'MAD',
        pipelineId: 'madrid-pipeline',
        stageId: 'madrid-stage',
        ownerId: 'jaime-id'
      };

      const contactPayload = {
        properties: {
          email: 'john.doe@example.com',
          firstname: 'John',
          lastname: 'Doe'
        }
      };

      const dealPayload = {
        properties: {
          dealname: 'Idealista – John Doe',
          pipeline: 'madrid-pipeline'
        }
      };

      const mockContact = { id: 'contact123' };
      const mockDeal = { id: 'deal456' };

      // Setup mocks
      routeLead.mockReturnValue(route);
      seen.mockReturnValue(false);
      mapping.contact.mockReturnValue(contactPayload);
      mapping.deal.mockReturnValue(dealPayload);
      hub.upsertContact.mockResolvedValue(mockContact);
      hub.createDeal.mockResolvedValue(mockDeal);
      hub.associateDealToContact.mockResolvedValue();

      const result = await processLead(lead);

      // Verify routing
      expect(routeLead).toHaveBeenCalledWith(lead.ilc);

      // Verify deduplication
      expect(seen).toHaveBeenCalledWith(lead);

      // Verify mapping
      expect(mapping.contact).toHaveBeenCalledWith({ lead, route });
      expect(mapping.deal).toHaveBeenCalledWith({ lead, route });

      // Verify HubSpot operations
      expect(hub.upsertContact).toHaveBeenCalledWith(contactPayload.properties);
      expect(hub.createDeal).toHaveBeenCalledWith(dealPayload.properties);
      expect(hub.associateDealToContact).toHaveBeenCalledWith('contact123', 'deal456');

      // Verify result
      expect(result).toEqual({
        contactId: 'contact123',
        dealId: 'deal456',
        route: 'MAD'
      });
    });

    it('should skip duplicate leads', async () => {
      const lead = {
        email: 'duplicate@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc'
      };

      // Mock as duplicate
      seen.mockReturnValue(true);

      const result = await processLead(lead);

      expect(seen).toHaveBeenCalledWith(lead);
      expect(result).toEqual({ skipped: true });

      // Verify no HubSpot operations were performed
      expect(hub.upsertContact).not.toHaveBeenCalled();
      expect(hub.createDeal).not.toHaveBeenCalled();
      expect(hub.associateDealToContact).not.toHaveBeenCalled();
    });

    it('should handle contact upsert with objectId', async () => {
      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc'
      };

      const route = { city: 'MAD' };
      const mockContact = { objectId: 'contact123' };
      const mockDeal = { objectId: 'deal456' };

      routeLead.mockReturnValue(route);
      seen.mockReturnValue(false);
      mapping.contact.mockReturnValue({ properties: {} });
      mapping.deal.mockReturnValue({ properties: {} });
      hub.upsertContact.mockResolvedValue(mockContact);
      hub.createDeal.mockResolvedValue(mockDeal);
      hub.associateDealToContact.mockResolvedValue();

      const result = await processLead(lead);

      expect(hub.associateDealToContact).toHaveBeenCalledWith('contact123', 'deal456');
      expect(result).toEqual({
        contactId: 'contact123',
        dealId: 'deal456',
        route: 'MAD'
      });
    });

    it('should handle deal creation with objectId', async () => {
      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc'
      };

      const route = { city: 'MAD' };
      const mockContact = { id: 'contact123' };
      const mockDeal = { objectId: 'deal456' };

      routeLead.mockReturnValue(route);
      seen.mockReturnValue(false);
      mapping.contact.mockReturnValue({ properties: {} });
      mapping.deal.mockReturnValue({ properties: {} });
      hub.upsertContact.mockResolvedValue(mockContact);
      hub.createDeal.mockResolvedValue(mockDeal);
      hub.associateDealToContact.mockResolvedValue();

      const result = await processLead(lead);

      expect(hub.associateDealToContact).toHaveBeenCalledWith('contact123', 'deal456');
      expect(result).toEqual({
        contactId: 'contact123',
        dealId: 'deal456',
        route: 'MAD'
      });
    });

    it('should handle Barcelona leads correctly', async () => {
      const lead = {
        email: 'jane.smith@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e'
      };

      const route = {
        city: 'BCN',
        pipelineId: 'bcn-pipeline',
        stageId: 'bcn-stage',
        ownerId: 'gaby-id'
      };

      routeLead.mockReturnValue(route);
      seen.mockReturnValue(false);
      mapping.contact.mockReturnValue({ properties: {} });
      mapping.deal.mockReturnValue({ properties: {} });
      hub.upsertContact.mockResolvedValue({ id: 'contact123' });
      hub.createDeal.mockResolvedValue({ id: 'deal456' });
      hub.associateDealToContact.mockResolvedValue();

      const result = await processLead(lead);

      expect(routeLead).toHaveBeenCalledWith('ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e');
      expect(result.route).toBe('BCN');
    });

    it('should handle contact upsert errors', async () => {
      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc'
      };

      const route = { city: 'MAD' };

      routeLead.mockReturnValue(route);
      seen.mockReturnValue(false);
      mapping.contact.mockReturnValue({ properties: {} });
      hub.upsertContact.mockRejectedValue(new Error('Contact creation failed'));

      await expect(processLead(lead)).rejects.toThrow('Contact creation failed');

      expect(hub.createDeal).not.toHaveBeenCalled();
      expect(hub.associateDealToContact).not.toHaveBeenCalled();
    });

    it('should handle deal creation errors', async () => {
      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc'
      };

      const route = { city: 'MAD' };

      routeLead.mockReturnValue(route);
      seen.mockReturnValue(false);
      mapping.contact.mockReturnValue({ properties: {} });
      mapping.deal.mockReturnValue({ properties: {} });
      hub.upsertContact.mockResolvedValue({ id: 'contact123' });
      hub.createDeal.mockRejectedValue(new Error('Deal creation failed'));

      await expect(processLead(lead)).rejects.toThrow('Deal creation failed');

      expect(hub.associateDealToContact).not.toHaveBeenCalled();
    });

    it('should handle association errors', async () => {
      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc'
      };

      const route = { city: 'MAD' };

      routeLead.mockReturnValue(route);
      seen.mockReturnValue(false);
      mapping.contact.mockReturnValue({ properties: {} });
      mapping.deal.mockReturnValue({ properties: {} });
      hub.upsertContact.mockResolvedValue({ id: 'contact123' });
      hub.createDeal.mockResolvedValue({ id: 'deal456' });
      hub.associateDealToContact.mockRejectedValue(new Error('Association failed'));

      await expect(processLead(lead)).rejects.toThrow('Association failed');
    });

    it('should handle routing errors', async () => {
      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'invalid-ilc'
      };

      routeLead.mockImplementation(() => {
        throw new Error('Unknown ILC code: invalid-ilc');
      });

      await expect(processLead(lead)).rejects.toThrow('Unknown ILC code: invalid-ilc');

      expect(seen).not.toHaveBeenCalled();
      expect(hub.upsertContact).not.toHaveBeenCalled();
    });

    it('should handle missing lead properties gracefully', async () => {
      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc'
        // Missing firstName, lastName, phoneFull
      };

      const route = { city: 'MAD' };

      routeLead.mockReturnValue(route);
      seen.mockReturnValue(false);
      mapping.contact.mockReturnValue({ properties: {} });
      mapping.deal.mockReturnValue({ properties: {} });
      hub.upsertContact.mockResolvedValue({ id: 'contact123' });
      hub.createDeal.mockResolvedValue({ id: 'deal456' });
      hub.associateDealToContact.mockResolvedValue();

      const result = await processLead(lead);

      expect(result).toEqual({
        contactId: 'contact123',
        dealId: 'deal456',
        route: 'MAD'
      });
    });

    it('should handle both id and objectId in response', async () => {
      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc'
      };

      const route = { city: 'MAD' };
      const mockContact = { id: 'contact123', objectId: 'contact456' };
      const mockDeal = { id: 'deal789', objectId: 'deal012' };

      routeLead.mockReturnValue(route);
      seen.mockReturnValue(false);
      mapping.contact.mockReturnValue({ properties: {} });
      mapping.deal.mockReturnValue({ properties: {} });
      hub.upsertContact.mockResolvedValue(mockContact);
      hub.createDeal.mockResolvedValue(mockDeal);
      hub.associateDealToContact.mockResolvedValue();

      const result = await processLead(lead);

      // Should prefer 'id' over 'objectId'
      expect(hub.associateDealToContact).toHaveBeenCalledWith('contact123', 'deal789');
      expect(result).toEqual({
        contactId: 'contact123',
        dealId: 'deal789',
        route: 'MAD'
      });
    });
  });
});
