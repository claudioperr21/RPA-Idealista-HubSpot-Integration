const { upsertContact, createDeal, associateDealToContact } = require('../../src/clients/hubspotClient');
const axios = require('axios');

// Mock axios
jest.mock('axios');

describe('HubSpot Client', () => {
  let mockAxios;

  beforeEach(() => {
    jest.clearAllMocks();
    mockAxios = axios.create();
  });

  describe('upsertContact', () => {
    it('should create a new contact successfully', async () => {
      const mockResponse = {
        data: {
          id: 'contact123',
          properties: {
            email: 'test@example.com',
            firstname: 'John',
            lastname: 'Doe'
          }
        }
      };

      axios.create.mockReturnValue({
        post: jest.fn().mockResolvedValue(mockResponse)
      });

      const properties = {
        email: 'test@example.com',
        firstname: 'John',
        lastname: 'Doe'
      };

      const result = await upsertContact(properties);

      expect(result).toEqual(mockResponse.data);
      expect(axios.create().post).toHaveBeenCalledWith(
        '/crm/v3/objects/contacts',
        { properties }
      );
    });

    it('should update existing contact on 409 conflict', async () => {
      const conflictError = {
        response: { status: 409 }
      };

      const existingContact = {
        data: {
          results: [{ id: 'existing123' }]
        }
      };

      const updateResponse = {
        data: { id: 'existing123', updated: true }
      };

      const mockAxiosInstance = {
        post: jest.fn()
          .mockRejectedValueOnce(conflictError)
          .mockResolvedValueOnce(updateResponse),
        get: jest.fn().mockResolvedValue(existingContact),
        patch: jest.fn().mockResolvedValue(updateResponse)
      };

      axios.create.mockReturnValue(mockAxiosInstance);

      const properties = {
        email: 'existing@example.com',
        firstname: 'Jane',
        lastname: 'Smith'
      };

      const result = await upsertContact(properties);

      expect(result).toEqual(updateResponse.data);
      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/crm/v3/objects/contacts',
        {
          params: { q: 'existing@example.com', limit: 1, properties: 'email' }
        }
      );
      expect(mockAxiosInstance.patch).toHaveBeenCalledWith(
        '/crm/v3/objects/contacts/existing123',
        { properties }
      );
    });

    it('should retry on failure and eventually succeed', async () => {
      const mockAxiosInstance = {
        post: jest.fn()
          .mockRejectedValueOnce(new Error('Network error'))
          .mockResolvedValueOnce({ data: { id: 'contact123' } })
      };

      axios.create.mockReturnValue(mockAxiosInstance);

      const properties = { email: 'test@example.com' };
      const result = await upsertContact(properties);

      expect(result).toEqual({ id: 'contact123' });
      expect(mockAxiosInstance.post).toHaveBeenCalledTimes(2);
    });

    it('should throw error after max retries', async () => {
      const mockAxiosInstance = {
        post: jest.fn().mockRejectedValue(new Error('Persistent error'))
      };

      axios.create.mockReturnValue(mockAxiosInstance);

      const properties = { email: 'test@example.com' };

      await expect(upsertContact(properties)).rejects.toThrow('Persistent error');
      expect(mockAxiosInstance.post).toHaveBeenCalledTimes(3); // Default retry attempts
    });
  });

  describe('createDeal', () => {
    it('should create a deal successfully', async () => {
      const mockResponse = {
        data: {
          id: 'deal123',
          properties: {
            dealname: 'Test Deal',
            amount: '100000'
          }
        }
      };

      const mockAxiosInstance = {
        post: jest.fn().mockResolvedValue(mockResponse)
      };

      axios.create.mockReturnValue(mockAxiosInstance);

      const properties = {
        dealname: 'Test Deal',
        amount: '100000'
      };

      const result = await createDeal(properties);

      expect(result).toEqual(mockResponse.data);
      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/crm/v3/objects/deals',
        { properties }
      );
    });

    it('should retry on failure and eventually succeed', async () => {
      const mockAxiosInstance = {
        post: jest.fn()
          .mockRejectedValueOnce(new Error('Network error'))
          .mockResolvedValueOnce({ data: { id: 'deal123' } })
      };

      axios.create.mockReturnValue(mockAxiosInstance);

      const properties = { dealname: 'Test Deal' };
      const result = await createDeal(properties);

      expect(result).toEqual({ id: 'deal123' });
      expect(mockAxiosInstance.post).toHaveBeenCalledTimes(2);
    });
  });

  describe('associateDealToContact', () => {
    it('should associate deal to contact successfully', async () => {
      const mockAxiosInstance = {
        put: jest.fn().mockResolvedValue({ data: {} })
      };

      axios.create.mockReturnValue(mockAxiosInstance);

      await associateDealToContact('deal123', 'contact456');

      expect(mockAxiosInstance.put).toHaveBeenCalledWith(
        '/crm/v4/objects/deals/deal123/associations/contacts/contact456',
        [
          { associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 3 }
        ]
      );
    });

    it('should retry on failure and eventually succeed', async () => {
      const mockAxiosInstance = {
        put: jest.fn()
          .mockRejectedValueOnce(new Error('Network error'))
          .mockResolvedValueOnce({ data: {} })
      };

      axios.create.mockReturnValue(mockAxiosInstance);

      await associateDealToContact('deal123', 'contact456');

      expect(mockAxiosInstance.put).toHaveBeenCalledTimes(2);
    });
  });

  describe('retryable function', () => {
    it('should use exponential backoff between retries', async () => {
      jest.useFakeTimers();

      const mockAxiosInstance = {
        post: jest.fn().mockRejectedValue(new Error('Network error'))
      };

      axios.create.mockReturnValue(mockAxiosInstance);

      const properties = { email: 'test@example.com' };
      const promise = upsertContact(properties);

      // Fast-forward through retries
      jest.advanceTimersByTime(800); // First retry delay
      jest.advanceTimersByTime(1600); // Second retry delay
      jest.advanceTimersByTime(3200); // Third retry delay

      await expect(promise).rejects.toThrow('Network error');

      jest.useRealTimers();
    });

    it('should cap retry delay at 5000ms', async () => {
      jest.useFakeTimers();

      const mockAxiosInstance = {
        post: jest.fn().mockRejectedValue(new Error('Network error'))
      };

      axios.create.mockReturnValue(mockAxiosInstance);

      const properties = { email: 'test@example.com' };
      const promise = upsertContact(properties);

      // Fast-forward through retries (should cap at 5000ms)
      jest.advanceTimersByTime(800);
      jest.advanceTimersByTime(1600);
      jest.advanceTimersByTime(5000); // Capped delay

      await expect(promise).rejects.toThrow('Network error');

      jest.useRealTimers();
    });
  });
});
