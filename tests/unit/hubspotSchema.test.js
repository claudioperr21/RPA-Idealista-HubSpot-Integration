const { ensureContactProps, ensureDealProps, REQUIRED_CONTACT_PROPS } = require('../../src/utils/hubspotSchema');
const axios = require('axios');

// Mock axios
jest.mock('axios');

describe('HubSpot Schema Validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('ensureContactProps', () => {
    it('should pass when all required contact properties exist', async () => {
      const mockResponses = REQUIRED_CONTACT_PROPS.map(prop => ({
        data: { name: prop, exists: true }
      }));

      axios.get.mockResolvedValueOnce(mockResponses[0])
        .mockResolvedValueOnce(mockResponses[1])
        .mockResolvedValueOnce(mockResponses[2])
        .mockResolvedValueOnce(mockResponses[3]);

      const result = await ensureContactProps();

      expect(axios.get).toHaveBeenCalledTimes(4);
      expect(axios.get).toHaveBeenCalledWith(
        'https://api.hubapi.com/crm/v3/properties/contacts/rpa_mark_as_marketing',
        expect.objectContaining({
          headers: { Authorization: 'Bearer test-token' },
          timeout: 15000
        })
      );
      expect(result).toHaveLength(4);
      expect(result.every(r => r.exists)).toBe(true);
    });

    it('should throw error when contact properties are missing', async () => {
      const mockResponses = [
        { data: { name: 'rpa_mark_as_marketing', exists: true } },
        { data: { name: 'bcn__lead_source', exists: false, status: 404 } },
        { data: { name: 'bcn_marketplace_level_2', exists: true } },
        { data: { name: 'bcn__fecha_de_contacto__manual_', exists: false, status: 404 } }
      ];

      axios.get.mockResolvedValueOnce(mockResponses[0])
        .mockResolvedValueOnce(mockResponses[1])
        .mockResolvedValueOnce(mockResponses[2])
        .mockResolvedValueOnce(mockResponses[3]);

      await expect(ensureContactProps()).rejects.toThrow(
        'Missing required HubSpot contact properties:\n• bcn__lead_source (HTTP 404)\n• bcn__fecha_de_contacto__manual_ (HTTP 404)'
      );
    });

    it('should handle network errors gracefully', async () => {
      axios.get.mockRejectedValueOnce(new Error('Network error'));

      await expect(ensureContactProps()).rejects.toThrow(
        'Missing required HubSpot contact properties:\n• rpa_mark_as_marketing (Network error)'
      );
    });

    it('should handle timeout errors', async () => {
      const timeoutError = new Error('Request timeout');
      timeoutError.code = 'ECONNABORTED';
      
      axios.get.mockRejectedValueOnce(timeoutError);

      await expect(ensureContactProps()).rejects.toThrow(
        'Missing required HubSpot contact properties:\n• rpa_mark_as_marketing (Request timeout)'
      );
    });

    it('should use correct API endpoints for each property', async () => {
      axios.get.mockResolvedValue({ data: { name: 'test', exists: true } });

      await ensureContactProps();

      expect(axios.get).toHaveBeenCalledWith(
        'https://api.hubapi.com/crm/v3/properties/contacts/rpa_mark_as_marketing',
        expect.any(Object)
      );
      expect(axios.get).toHaveBeenCalledWith(
        'https://api.hubapi.com/crm/v3/properties/contacts/bcn__lead_source',
        expect.any(Object)
      );
      expect(axios.get).toHaveBeenCalledWith(
        'https://api.hubapi.com/crm/v3/properties/contacts/bcn_marketplace_level_2',
        expect.any(Object)
      );
      expect(axios.get).toHaveBeenCalledWith(
        'https://api.hubapi.com/crm/v3/properties/contacts/bcn__fecha_de_contacto__manual_',
        expect.any(Object)
      );
    });

    it('should use environment token for authorization', async () => {
      process.env.HUBSPOT_PRIVATE_APP_TOKEN = 'custom-token';
      
      axios.get.mockResolvedValue({ data: { name: 'test', exists: true } });

      await ensureContactProps();

      expect(axios.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: { Authorization: 'Bearer custom-token' }
        })
      );
    });
  });

  describe('ensureDealProps', () => {
    beforeEach(() => {
      // Reset environment variables
      delete process.env.DEAL_BADGE_PROP;
      delete process.env.DEAL_BADGE_LABEL;
    });

    it('should pass when deal property exists with Idealista option', async () => {
      const mockResponse = {
        data: {
          name: 'deal_source',
          options: [
            { value: 'Idealista', label: 'Idealista' },
            { value: 'Other', label: 'Other Source' }
          ]
        }
      };

      axios.get.mockResolvedValue(mockResponse);

      const result = await ensureDealProps();

      expect(axios.get).toHaveBeenCalledWith(
        'https://api.hubapi.com/crm/v3/properties/deals/deal_source',
        expect.objectContaining({
          headers: { Authorization: 'Bearer test-token' },
          timeout: 15000
        })
      );
      expect(result).toBe(true);
    });

    it('should pass when deal property uses internalValue for Idealista option', async () => {
      const mockResponse = {
        data: {
          name: 'deal_source',
          options: [
            { internalValue: 'Idealista', label: 'Idealista' },
            { internalValue: 'Other', label: 'Other Source' }
          ]
        }
      };

      axios.get.mockResolvedValue(mockResponse);

      const result = await ensureDealProps();

      expect(result).toBe(true);
    });

    it('should pass when deal property uses label for Idealista option', async () => {
      const mockResponse = {
        data: {
          name: 'deal_source',
          options: [
            { label: 'Idealista' },
            { label: 'Other Source' }
          ]
        }
      };

      axios.get.mockResolvedValue(mockResponse);

      const result = await ensureDealProps();

      expect(result).toBe(true);
    });

    it('should throw error when deal property is missing', async () => {
      const error = new Error('Property not found');
      error.response = { status: 404 };
      
      axios.get.mockRejectedValue(error);

      await expect(ensureDealProps()).rejects.toThrow(
        'Missing required HubSpot deal property: deal_source (HTTP 404)'
      );
    });

    it('should throw error when deal property exists but lacks Idealista option', async () => {
      const mockResponse = {
        data: {
          name: 'deal_source',
          options: [
            { value: 'Other', label: 'Other Source' },
            { value: 'Website', label: 'Website' }
          ]
        }
      };

      axios.get.mockResolvedValue(mockResponse);

      await expect(ensureDealProps()).rejects.toThrow(
        'Deal property "deal_source" is missing the option "Idealista". Add it in HubSpot (Deals → Properties → deal_source).'
      );
    });

    it('should handle deal property with no options array', async () => {
      const mockResponse = {
        data: {
          name: 'deal_source'
          // No options array
        }
      };

      axios.get.mockResolvedValue(mockResponse);

      await expect(ensureDealProps()).rejects.toThrow(
        'Deal property "deal_source" is missing the option "Idealista". Add it in HubSpot (Deals → Properties → deal_source).'
      );
    });

    it('should handle custom deal badge property from environment', async () => {
      process.env.DEAL_BADGE_PROP = 'custom_deal_source';
      process.env.DEAL_BADGE_LABEL = 'CustomIdealista';

      const mockResponse = {
        data: {
          name: 'custom_deal_source',
          options: [
            { value: 'CustomIdealista', label: 'Custom Idealista' }
          ]
        }
      };

      axios.get.mockResolvedValue(mockResponse);

      const result = await ensureDealProps();

      expect(axios.get).toHaveBeenCalledWith(
        'https://api.hubapi.com/crm/v3/properties/deals/custom_deal_source',
        expect.any(Object)
      );
      expect(result).toBe(true);
    });

    it('should handle network errors for deal property', async () => {
      axios.get.mockRejectedValue(new Error('Network error'));

      await expect(ensureDealProps()).rejects.toThrow(
        'Missing required HubSpot deal property: deal_source (Network error)'
      );
    });

    it('should handle timeout errors for deal property', async () => {
      const timeoutError = new Error('Request timeout');
      timeoutError.code = 'ECONNABORTED';
      
      axios.get.mockRejectedValue(timeoutError);

      await expect(ensureDealProps()).rejects.toThrow(
        'Missing required HubSpot deal property: deal_source (Request timeout)'
      );
    });

    it('should use correct API endpoint for deal property', async () => {
      const mockResponse = {
        data: {
          name: 'deal_source',
          options: [{ value: 'Idealista', label: 'Idealista' }]
        }
      };

      axios.get.mockResolvedValue(mockResponse);

      await ensureDealProps();

      expect(axios.get).toHaveBeenCalledWith(
        'https://api.hubapi.com/crm/v3/properties/deals/deal_source',
        expect.objectContaining({
          headers: { Authorization: 'Bearer test-token' },
          timeout: 15000
        })
      );
    });

    it('should handle case-sensitive option matching', async () => {
      const mockResponse = {
        data: {
          name: 'deal_source',
          options: [
            { value: 'IDEALISTA', label: 'IDEALISTA' }, // Different case
            { value: 'Other', label: 'Other Source' }
          ]
        }
      };

      axios.get.mockResolvedValue(mockResponse);

      await expect(ensureDealProps()).rejects.toThrow(
        'Deal property "deal_source" is missing the option "Idealista". Add it in HubSpot (Deals → Properties → deal_source).'
      );
    });
  });

  describe('REQUIRED_CONTACT_PROPS', () => {
    it('should contain the correct required contact properties', () => {
      expect(REQUIRED_CONTACT_PROPS).toEqual([
        'rpa_mark_as_marketing',
        'bcn__lead_source',
        'bcn_marketplace_level_2',
        'bcn__fecha_de_contacto__manual_'
      ]);
    });
  });
});
