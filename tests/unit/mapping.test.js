const mapping = require('../../src/config/mapping');

describe('Lead Mapping', () => {
  beforeEach(() => {
    // Reset environment variables
    delete process.env.DEAL_BADGE_SOURCES;
  });

  describe('contact mapping', () => {
    it('should map Madrid lead to contact correctly', () => {
      const lead = {
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phoneFull: '+34612345678',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        source: 'Idealista'
      };

      const route = {
        city: 'MAD',
        pipelineId: 'madrid-pipeline',
        stageId: 'madrid-stage',
        ownerId: 'jaime-id'
      };

      const result = mapping.contact({ lead, route });

      expect(result.properties).toEqual({
        email: 'john.doe@example.com',
        firstname: 'John',
        lastname: 'Doe',
        phone: '+34612345678',
        rpa_mark_as_marketing: 'true',
        lead_origin___high_level_: 'ILS & Marketplaces',
        ya_estaba_en_el_crm_: 'No',
        entry_point: 'Idealista-MAD'
      });
    });

    it('should map Barcelona lead to contact with BCN-specific properties', () => {
      const lead = {
        email: 'jane.smith@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        phoneFull: '+34698765432',
        leadDateISO: '2024-01-15T14:20:00.000Z',
        source: 'Idealista'
      };

      const route = {
        city: 'BCN',
        pipelineId: 'bcn-pipeline',
        stageId: 'bcn-stage',
        ownerId: 'gaby-id'
      };

      const result = mapping.contact({ lead, route });

      expect(result.properties).toEqual({
        email: 'jane.smith@example.com',
        firstname: 'Jane',
        lastname: 'Smith',
        phone: '+34698765432',
        rpa_mark_as_marketing: 'true',
        lead_origin___high_level_: 'ILS & Marketplaces',
        ya_estaba_en_el_crm_: 'No',
        entry_point: 'Idealista-BCN',
        'bcn__lead_source': 'Marketplace',
        'bcn_marketplace_level_2': 'Idealista',
        'bcn__fecha_de_contacto__manual_': '2024-01-15T10:30:00.000Z'
      });
    });

    it('should handle missing optional lead fields', () => {
      const lead = {
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        leadDateISO: '2024-01-15T10:30:00.000Z'
        // Missing phoneFull
      };

      const route = {
        city: 'MAD',
        pipelineId: 'madrid-pipeline',
        stageId: 'madrid-stage',
        ownerId: 'jaime-id'
      };

      const result = mapping.contact({ lead, route });

      expect(result.properties.phone).toBeUndefined();
      expect(result.properties.email).toBe('test@example.com');
      expect(result.properties.firstname).toBe('Test');
      expect(result.properties.lastname).toBe('User');
    });
  });

  describe('deal mapping', () => {
    it('should map Madrid lead to deal with Idealista badge', () => {
      const lead = {
        fullName: 'John Doe',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        source: 'Idealista',
        amount: '250000'
      };

      const route = {
        city: 'MAD',
        pipelineId: 'madrid-pipeline',
        stageId: 'madrid-stage',
        ownerId: 'jaime-id'
      };

      const result = mapping.deal({ lead, route });

      expect(result.properties).toEqual({
        dealname: 'Idealista – John Doe',
        pipeline: 'madrid-pipeline',
        dealstage: 'madrid-stage',
        hubspot_owner_id: 'jaime-id',
        closedate: '2024-01-15T10:30:00.000Z',
        hs_deal_stage_probability: '0.1',
        amount: '250000',
        entry_point: 'Idealista-MAD',
        deal_source: 'Idealista'
      });
    });

    it('should map Barcelona lead to deal with Idealista badge', () => {
      const lead = {
        fullName: 'Jane Smith',
        leadDateISO: '2024-01-15T14:20:00.000Z',
        source: 'Idealista',
        amount: '300000'
      };

      const route = {
        city: 'BCN',
        pipelineId: 'bcn-pipeline',
        stageId: 'bcn-stage',
        ownerId: 'gaby-id'
      };

      const result = mapping.deal({ lead, route });

      expect(result.properties).toEqual({
        dealname: 'Idealista – Jane Smith',
        pipeline: 'bcn-pipeline',
        dealstage: 'bcn-stage',
        hubspot_owner_id: 'gaby-id',
        closedate: '2024-01-15T14:20:00.000Z',
        hs_deal_stage_probability: '0.1',
        amount: '300000',
        entry_point: 'Idealista-BCN',
        deal_source: 'Idealista'
      });
    });

    it('should map non-Idealista lead without badge', () => {
      const lead = {
        fullName: 'Other User',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        source: 'Other Source',
        amount: '200000'
      };

      const route = {
        city: 'MAD',
        pipelineId: 'madrid-pipeline',
        stageId: 'madrid-stage',
        ownerId: 'jaime-id'
      };

      const result = mapping.deal({ lead, route });

      expect(result.properties).toEqual({
        dealname: 'Enquiry – Other User',
        pipeline: 'madrid-pipeline',
        dealstage: 'madrid-stage',
        hubspot_owner_id: 'jaime-id',
        closedate: '2024-01-15T10:30:00.000Z',
        hs_deal_stage_probability: '0.1',
        amount: '200000',
        entry_point: 'Idealista-MAD'
        // No deal_source badge
      });
    });

    it('should handle missing amount field', () => {
      const lead = {
        fullName: 'John Doe',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        source: 'Idealista'
        // Missing amount
      };

      const route = {
        city: 'MAD',
        pipelineId: 'madrid-pipeline',
        stageId: 'madrid-stage',
        ownerId: 'jaime-id'
      };

      const result = mapping.deal({ lead, route });

      expect(result.properties.amount).toBeNull();
    });

    it('should infer Idealista source from entry_point text', () => {
      const lead = {
        fullName: 'John Doe',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        entry_point: 'This came from Idealista marketplace'
        // No explicit source
      };

      const route = {
        city: 'MAD',
        pipelineId: 'madrid-pipeline',
        stageId: 'madrid-stage',
        ownerId: 'jaime-id'
      };

      const result = mapping.deal({ lead, route });

      expect(result.properties.dealname).toBe('Idealista – John Doe');
      expect(result.properties.deal_source).toBe('Idealista');
    });

    it('should handle custom deal badge sources from environment', () => {
      process.env.DEAL_BADGE_SOURCES = 'Idealista,OtherMarketplace';

      const lead = {
        fullName: 'John Doe',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        source: 'OtherMarketplace'
      };

      const route = {
        city: 'MAD',
        pipelineId: 'madrid-pipeline',
        stageId: 'madrid-stage',
        ownerId: 'jaime-id'
      };

      const result = mapping.deal({ lead, route });

      expect(result.properties.dealname).toBe('Idealista – John Doe');
      expect(result.properties.deal_source).toBe('Idealista');
    });

    it('should handle case-insensitive source matching', () => {
      const lead = {
        fullName: 'John Doe',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        source: 'IDEALISTA'
      };

      const route = {
        city: 'MAD',
        pipelineId: 'madrid-pipeline',
        stageId: 'madrid-stage',
        ownerId: 'jaime-id'
      };

      const result = mapping.deal({ lead, route });

      expect(result.properties.dealname).toBe('Idealista – John Doe');
      expect(result.properties.deal_source).toBe('Idealista');
    });

    it('should handle whitespace in source names', () => {
      process.env.DEAL_BADGE_SOURCES = 'Idealista, OtherMarketplace ';

      const lead = {
        fullName: 'John Doe',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        source: ' OtherMarketplace '
      };

      const route = {
        city: 'MAD',
        pipelineId: 'madrid-pipeline',
        stageId: 'madrid-stage',
        ownerId: 'jaime-id'
      };

      const result = mapping.deal({ lead, route });

      expect(result.properties.dealname).toBe('Idealista – John Doe');
      expect(result.properties.deal_source).toBe('Idealista');
    });

    it('should handle empty source field', () => {
      const lead = {
        fullName: 'John Doe',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        source: ''
      };

      const route = {
        city: 'MAD',
        pipelineId: 'madrid-pipeline',
        stageId: 'madrid-stage',
        ownerId: 'jaime-id'
      };

      const result = mapping.deal({ lead, route });

      expect(result.properties.dealname).toBe('Enquiry – John Doe');
      expect(result.properties.deal_source).toBeUndefined();
    });

    it('should handle undefined source field', () => {
      const lead = {
        fullName: 'John Doe',
        leadDateISO: '2024-01-15T10:30:00.000Z'
        // No source field
      };

      const route = {
        city: 'MAD',
        pipelineId: 'madrid-pipeline',
        stageId: 'madrid-stage',
        ownerId: 'jaime-id'
      };

      const result = mapping.deal({ lead, route });

      expect(result.properties.dealname).toBe('Enquiry – John Doe');
      expect(result.properties.deal_source).toBeUndefined();
    });
  });
});
