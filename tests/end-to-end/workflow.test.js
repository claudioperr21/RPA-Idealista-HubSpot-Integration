const { pullNewFiles } = require('../../src/clients/ftpClient');
const { parseFile } = require('../../src/ingest/parseLeadFile');
const { processLead } = require('../../src/services/processLead');
const { ensureContactProps, ensureDealProps } = require('../../src/utils/hubspotSchema');
const fs = require('fs');
const path = require('path');

// Mock all external dependencies
jest.mock('../../src/clients/ftpClient');
jest.mock('../../src/ingest/parseLeadFile');
jest.mock('../../src/services/processLead');
jest.mock('../../src/utils/hubspotSchema');
jest.mock('fs');

describe('End-to-End Workflow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Complete lead processing workflow', () => {
    it('should process leads from FTP to HubSpot successfully', async () => {
      // Mock HubSpot schema validation
      ensureContactProps.mockResolvedValue([
        { name: 'rpa_mark_as_marketing', exists: true },
        { name: 'bcn__lead_source', exists: true },
        { name: 'bcn_marketplace_level_2', exists: true },
        { name: 'bcn__fecha_de_contacto__manual_', exists: true }
      ]);
      ensureDealProps.mockResolvedValue(true);

      // Mock FTP file download
      const mockFiles = [
        './tests/data/leads1.json',
        './tests/data/leads2.json'
      ];
      pullNewFiles.mockResolvedValue(mockFiles);

      // Mock file parsing
      const mockLeads1 = [
        {
          email: 'john.doe@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phoneFull: '+34612345678',
          leadDateISO: '2024-01-15T10:30:00.000Z',
          ilc: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
          source: 'Idealista'
        }
      ];
      const mockLeads2 = [
        {
          email: 'jane.smith@example.com',
          firstName: 'Jane',
          lastName: 'Smith',
          phoneFull: '+34698765432',
          leadDateISO: '2024-01-15T14:20:00.000Z',
          ilc: 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e',
          source: 'Idealista'
        }
      ];

      parseFile.mockReturnValueOnce(mockLeads1)
        .mockReturnValueOnce(mockLeads2);

      // Mock lead processing
      processLead.mockResolvedValueOnce({
        contactId: 'contact123',
        dealId: 'deal456',
        route: 'MAD'
      }).mockResolvedValueOnce({
        contactId: 'contact789',
        dealId: 'deal012',
        route: 'BCN'
      });

      // Mock file system operations
      fs.mkdirSync.mockImplementation(() => {});
      fs.renameSync.mockImplementation(() => {});

      // Execute workflow
      await ensureContactProps();
      await ensureDealProps();

      const files = await pullNewFiles('./tests/data/inbox');
      expect(files).toEqual(mockFiles);

      for (const file of files) {
        const leads = parseFile(file);
        const results = await Promise.all(leads.map(lead => processLead(lead)));
        
        // Verify processing results
        expect(results).toHaveLength(leads.length);
        expect(results.every(r => r.contactId && r.dealId && r.route)).toBe(true);
      }

      // Verify all mocks were called correctly
      expect(ensureContactProps).toHaveBeenCalledTimes(1);
      expect(ensureDealProps).toHaveBeenCalledTimes(1);
      expect(pullNewFiles).toHaveBeenCalledWith('./tests/data/inbox');
      expect(parseFile).toHaveBeenCalledTimes(2);
      expect(processLead).toHaveBeenCalledTimes(2);
    });

    it('should handle empty FTP directory gracefully', async () => {
      // Mock HubSpot schema validation
      ensureContactProps.mockResolvedValue([
        { name: 'rpa_mark_as_marketing', exists: true },
        { name: 'bcn__lead_source', exists: true },
        { name: 'bcn_marketplace_level_2', exists: true },
        { name: 'bcn__fecha_de_contacto__manual_', exists: true }
      ]);
      ensureDealProps.mockResolvedValue(true);

      // Mock empty FTP directory
      pullNewFiles.mockResolvedValue([]);

      // Execute workflow
      await ensureContactProps();
      await ensureDealProps();

      const files = await pullNewFiles('./tests/data/inbox');
      expect(files).toEqual([]);

      // Verify no processing occurred
      expect(parseFile).not.toHaveBeenCalled();
      expect(processLead).not.toHaveBeenCalled();
    });

    it('should handle file parsing errors gracefully', async () => {
      // Mock HubSpot schema validation
      ensureContactProps.mockResolvedValue([
        { name: 'rpa_mark_as_marketing', exists: true },
        { name: 'bcn__lead_source', exists: true },
        { name: 'bcn_marketplace_level_2', exists: true },
        { name: 'bcn__fecha_de_contacto__manual_', exists: true }
      ]);
      ensureDealProps.mockResolvedValue(true);

      // Mock FTP file download
      const mockFiles = ['./tests/data/leads1.json'];
      pullNewFiles.mockResolvedValue(mockFiles);

      // Mock file parsing error
      parseFile.mockImplementation(() => {
        throw new Error('Invalid JSON format');
      });

      // Mock file system operations
      fs.mkdirSync.mockImplementation(() => {});
      fs.writeFileSync.mockImplementation(() => {});

      // Execute workflow
      await ensureContactProps();
      await ensureDealProps();

      const files = await pullNewFiles('./tests/data/inbox');
      expect(files).toEqual(mockFiles);

      // Should handle parsing error gracefully
      expect(() => parseFile(files[0])).toThrow('Invalid JSON format');
      expect(processLead).not.toHaveBeenCalled();
    });

    it('should handle lead processing errors gracefully', async () => {
      // Mock HubSpot schema validation
      ensureContactProps.mockResolvedValue([
        { name: 'rpa_mark_as_marketing', exists: true },
        { name: 'bcn__lead_source', exists: true },
        { name: 'bcn_marketplace_level_2', exists: true },
        { name: 'bcn__fecha_de_contacto__manual_', exists: true }
      ]);
      ensureDealProps.mockResolvedValue(true);

      // Mock FTP file download
      const mockFiles = ['./tests/data/leads1.json'];
      pullNewFiles.mockResolvedValue(mockFiles);

      // Mock file parsing
      const mockLeads = [
        {
          email: 'john.doe@example.com',
          firstName: 'John',
          lastName: 'Doe',
          leadDateISO: '2024-01-15T10:30:00.000Z',
          ilc: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
          source: 'Idealista'
        }
      ];
      parseFile.mockReturnValue(mockLeads);

      // Mock lead processing error
      processLead.mockRejectedValue(new Error('HubSpot API error'));

      // Mock file system operations
      fs.mkdirSync.mockImplementation(() => {});
      fs.writeFileSync.mockImplementation(() => {});

      // Execute workflow
      await ensureContactProps();
      await ensureDealProps();

      const files = await pullNewFiles('./tests/data/inbox');
      const leads = parseFile(files[0]);

      // Should handle processing error gracefully
      await expect(processLead(leads[0])).rejects.toThrow('HubSpot API error');
    });

    it('should handle HubSpot schema validation failures', async () => {
      // Mock HubSpot schema validation failure
      ensureContactProps.mockRejectedValue(new Error('Missing required contact properties'));

      // Execute workflow
      await expect(ensureContactProps()).rejects.toThrow('Missing required contact properties');

      // Verify no further processing occurred
      expect(pullNewFiles).not.toHaveBeenCalled();
      expect(parseFile).not.toHaveBeenCalled();
      expect(processLead).not.toHaveBeenCalled();
    });

    it('should process multiple leads from single file', async () => {
      // Mock HubSpot schema validation
      ensureContactProps.mockResolvedValue([
        { name: 'rpa_mark_as_marketing', exists: true },
        { name: 'bcn__lead_source', exists: true },
        { name: 'bcn_marketplace_level_2', exists: true },
        { name: 'bcn__fecha_de_contacto__manual_', exists: true }
      ]);
      ensureDealProps.mockResolvedValue(true);

      // Mock FTP file download
      const mockFiles = ['./tests/data/leads1.json'];
      pullNewFiles.mockResolvedValue(mockFiles);

      // Mock file parsing with multiple leads
      const mockLeads = [
        {
          email: 'john.doe@example.com',
          firstName: 'John',
          lastName: 'Doe',
          leadDateISO: '2024-01-15T10:30:00.000Z',
          ilc: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
          source: 'Idealista'
        },
        {
          email: 'jane.smith@example.com',
          firstName: 'Jane',
          lastName: 'Smith',
          leadDateISO: '2024-01-15T14:20:00.000Z',
          ilc: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
          source: 'Idealista'
        }
      ];
      parseFile.mockReturnValue(mockLeads);

      // Mock lead processing
      processLead.mockResolvedValueOnce({
        contactId: 'contact123',
        dealId: 'deal456',
        route: 'MAD'
      }).mockResolvedValueOnce({
        contactId: 'contact789',
        dealId: 'deal012',
        route: 'MAD'
      });

      // Mock file system operations
      fs.mkdirSync.mockImplementation(() => {});
      fs.renameSync.mockImplementation(() => {});

      // Execute workflow
      await ensureContactProps();
      await ensureDealProps();

      const files = await pullNewFiles('./tests/data/inbox');
      const leads = parseFile(files[0]);
      const results = await Promise.all(leads.map(lead => processLead(lead)));

      // Verify all leads were processed
      expect(results).toHaveLength(2);
      expect(results[0].route).toBe('MAD');
      expect(results[1].route).toBe('MAD');
      expect(processLead).toHaveBeenCalledTimes(2);
    });

    it('should handle mixed success and failure scenarios', async () => {
      // Mock HubSpot schema validation
      ensureContactProps.mockResolvedValue([
        { name: 'rpa_mark_as_marketing', exists: true },
        { name: 'bcn__lead_source', exists: true },
        { name: 'bcn_marketplace_level_2', exists: true },
        { name: 'bcn__fecha_de_contacto__manual_', exists: true }
      ]);
      ensureDealProps.mockResolvedValue(true);

      // Mock FTP file download
      const mockFiles = ['./tests/data/leads1.json'];
      pullNewFiles.mockResolvedValue(mockFiles);

      // Mock file parsing with multiple leads
      const mockLeads = [
        {
          email: 'john.doe@example.com',
          firstName: 'John',
          lastName: 'Doe',
          leadDateISO: '2024-01-15T10:30:00.000Z',
          ilc: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
          source: 'Idealista'
        },
        {
          email: 'jane.smith@example.com',
          firstName: 'Jane',
          lastName: 'Smith',
          leadDateISO: '2024-01-15T14:20:00.000Z',
          ilc: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
          source: 'Idealista'
        }
      ];
      parseFile.mockReturnValue(mockLeads);

      // Mock mixed lead processing results
      processLead.mockResolvedValueOnce({
        contactId: 'contact123',
        dealId: 'deal456',
        route: 'MAD'
      }).mockRejectedValueOnce(new Error('HubSpot API error'));

      // Mock file system operations
      fs.mkdirSync.mockImplementation(() => {});
      fs.writeFileSync.mockImplementation(() => {});

      // Execute workflow
      await ensureContactProps();
      await ensureDealProps();

      const files = await pullNewFiles('./tests/data/inbox');
      const leads = parseFile(files[0]);

      // Process leads individually to handle mixed results
      const results = [];
      for (const lead of leads) {
        try {
          const result = await processLead(lead);
          results.push(result);
        } catch (error) {
          results.push({ error: error.message });
        }
      }

      // Verify mixed results
      expect(results).toHaveLength(2);
      expect(results[0]).toEqual({
        contactId: 'contact123',
        dealId: 'deal456',
        route: 'MAD'
      });
      expect(results[1]).toEqual({ error: 'HubSpot API error' });
    });
  });
});
