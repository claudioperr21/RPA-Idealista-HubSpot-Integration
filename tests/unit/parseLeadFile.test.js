const { parseFile } = require('../../src/ingest/parseLeadFile');
const fs = require('fs');
const path = require('path');

// Mock fs
jest.mock('fs');

describe('Lead File Parser', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('parseFile', () => {
    it('should parse a valid lead file correctly', () => {
      const mockFileContent = JSON.stringify({
        customerCode: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        customerProperties: [
          {
            propertyLeads: [
              {
                leadContactName: 'John Doe',
                leadContactEmail: 'john.doe@example.com',
                leadContactPhonePrefix: '+34',
                leadContactPhone: '612345678',
                leadDate: '2024-01-15T10:30:00Z',
                leadMessage: 'I\'m interested in this property.'
              }
            ]
          }
        ]
      });

      fs.readFileSync.mockReturnValue(mockFileContent);

      const filepath = './tests/data/sample-lead.json';
      const result = parseFile(filepath);

      expect(fs.readFileSync).toHaveBeenCalledWith(filepath, 'utf8');
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        ilc: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        fullName: 'John Doe',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phoneFull: '+34612345678',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        message: 'I\'m interested in this property.',
        source: 'Idealista'
      });
    });

    it('should handle multiple leads in a single file', () => {
      const mockFileContent = JSON.stringify({
        customerCode: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        customerProperties: [
          {
            propertyLeads: [
              {
                leadContactName: 'John Doe',
                leadContactEmail: 'john.doe@example.com',
                leadContactPhonePrefix: '+34',
                leadContactPhone: '612345678',
                leadDate: '2024-01-15T10:30:00Z',
                leadMessage: 'First lead'
              },
              {
                leadContactName: 'Jane Smith',
                leadContactEmail: 'jane.smith@example.com',
                leadContactPhonePrefix: '+34',
                leadContactPhone: '698765432',
                leadDate: '2024-01-15T14:20:00Z',
                leadMessage: 'Second lead'
              }
            ]
          }
        ]
      });

      fs.readFileSync.mockReturnValue(mockFileContent);

      const filepath = './tests/data/multiple-leads.json';
      const result = parseFile(filepath);

      expect(result).toHaveLength(2);
      expect(result[0].firstName).toBe('John');
      expect(result[0].lastName).toBe('Doe');
      expect(result[1].firstName).toBe('Jane');
      expect(result[1].lastName).toBe('Smith');
    });

    it('should handle multiple customer properties', () => {
      const mockFileContent = JSON.stringify({
        customerCode: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        customerProperties: [
          {
            propertyLeads: [
              {
                leadContactName: 'John Doe',
                leadContactEmail: 'john.doe@example.com',
                leadContactPhonePrefix: '+34',
                leadContactPhone: '612345678',
                leadDate: '2024-01-15T10:30:00Z',
                leadMessage: 'Property 1 lead'
              }
            ]
          },
          {
            propertyLeads: [
              {
                leadContactName: 'Jane Smith',
                leadContactEmail: 'jane.smith@example.com',
                leadContactPhonePrefix: '+34',
                leadContactPhone: '698765432',
                leadDate: '2024-01-15T14:20:00Z',
                leadMessage: 'Property 2 lead'
              }
            ]
          }
        ]
      });

      fs.readFileSync.mockReturnValue(mockFileContent);

      const filepath = './tests/data/multiple-properties.json';
      const result = parseFile(filepath);

      expect(result).toHaveLength(2);
      expect(result[0].message).toBe('Property 1 lead');
      expect(result[1].message).toBe('Property 2 lead');
    });

    it('should handle missing optional fields', () => {
      const mockFileContent = JSON.stringify({
        customerCode: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        customerProperties: [
          {
            propertyLeads: [
              {
                leadContactName: 'John Doe',
                leadContactEmail: 'john.doe@example.com',
                leadDate: '2024-01-15T10:30:00Z'
                // Missing phone and message
              }
            ]
          }
        ]
      });

      fs.readFileSync.mockReturnValue(mockFileContent);

      const filepath = './tests/data/minimal-lead.json';
      const result = parseFile(filepath);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        ilc: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        fullName: 'John Doe',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phoneFull: undefined,
        leadDateISO: '2024-01-15T10:30:00.000Z',
        message: '',
        source: 'Idealista'
      });
    });

    it('should handle single name correctly', () => {
      const mockFileContent = JSON.stringify({
        customerCode: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        customerProperties: [
          {
            propertyLeads: [
              {
                leadContactName: 'John',
                leadContactEmail: 'john@example.com',
                leadDate: '2024-01-15T10:30:00Z'
              }
            ]
          }
        ]
      });

      fs.readFileSync.mockReturnValue(mockFileContent);

      const filepath = './tests/data/single-name.json';
      const result = parseFile(filepath);

      expect(result[0].firstName).toBe('John');
      expect(result[0].lastName).toBe('—');
    });

    it('should handle empty name correctly', () => {
      const mockFileContent = JSON.stringify({
        customerCode: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        customerProperties: [
          {
            propertyLeads: [
              {
                leadContactName: '',
                leadContactEmail: 'test@example.com',
                leadDate: '2024-01-15T10:30:00Z'
              }
            ]
          }
        ]
      });

      fs.readFileSync.mockReturnValue(mockFileContent);

      const filepath = './tests/data/empty-name.json';
      const result = parseFile(filepath);

      expect(result[0].firstName).toBe('');
      expect(result[0].lastName).toBe('—');
    });

    it('should normalize phone numbers correctly', () => {
      const mockFileContent = JSON.stringify({
        customerCode: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        customerProperties: [
          {
            propertyLeads: [
              {
                leadContactName: 'John Doe',
                leadContactEmail: 'john@example.com',
                leadContactPhonePrefix: '+34',
                leadContactPhone: '612 345 678',
                leadDate: '2024-01-15T10:30:00Z'
              }
            ]
          }
        ]
      });

      fs.readFileSync.mockReturnValue(mockFileContent);

      const filepath = './tests/data/phone-normalization.json';
      const result = parseFile(filepath);

      expect(result[0].phoneFull).toBe('+34612345678');
    });

    it('should handle phone prefix without plus sign', () => {
      const mockFileContent = JSON.stringify({
        customerCode: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        customerProperties: [
          {
            propertyLeads: [
              {
                leadContactName: 'John Doe',
                leadContactEmail: 'john@example.com',
                leadContactPhonePrefix: '34',
                leadContactPhone: '612345678',
                leadDate: '2024-01-15T10:30:00Z'
              }
            ]
          }
        ]
      });

      fs.readFileSync.mockReturnValue(mockFileContent);

      const filepath = './tests/data/phone-prefix-no-plus.json';
      const result = parseFile(filepath);

      expect(result[0].phoneFull).toBe('+34612345678');
    });

    it('should handle missing phone prefix or number', () => {
      const mockFileContent = JSON.stringify({
        customerCode: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        customerProperties: [
          {
            propertyLeads: [
              {
                leadContactName: 'John Doe',
                leadContactEmail: 'john@example.com',
                leadContactPhonePrefix: '',
                leadContactPhone: '612345678',
                leadDate: '2024-01-15T10:30:00Z'
              }
            ]
          }
        ]
      });

      fs.readFileSync.mockReturnValue(mockFileContent);

      const filepath = './tests/data/missing-phone-prefix.json';
      const result = parseFile(filepath);

      expect(result[0].phoneFull).toBeUndefined();
    });

    it('should convert email to lowercase', () => {
      const mockFileContent = JSON.stringify({
        customerCode: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        customerProperties: [
          {
            propertyLeads: [
              {
                leadContactName: 'John Doe',
                leadContactEmail: 'JOHN.DOE@EXAMPLE.COM',
                leadDate: '2024-01-15T10:30:00Z'
              }
            ]
          }
        ]
      });

      fs.readFileSync.mockReturnValue(mockFileContent);

      const filepath = './tests/data/uppercase-email.json';
      const result = parseFile(filepath);

      expect(result[0].email).toBe('john.doe@example.com');
    });

    it('should handle empty customer properties', () => {
      const mockFileContent = JSON.stringify({
        customerCode: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        customerProperties: []
      });

      fs.readFileSync.mockReturnValue(mockFileContent);

      const filepath = './tests/data/empty-properties.json';
      const result = parseFile(filepath);

      expect(result).toHaveLength(0);
    });

    it('should handle customer properties without leads', () => {
      const mockFileContent = JSON.stringify({
        customerCode: 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958',
        customerProperties: [
          {
            propertyLeads: []
          }
        ]
      });

      fs.readFileSync.mockReturnValue(mockFileContent);

      const filepath = './tests/data/no-leads.json';
      const result = parseFile(filepath);

      expect(result).toHaveLength(0);
    });

    it('should throw error for invalid JSON', () => {
      fs.readFileSync.mockReturnValue('invalid json content');

      const filepath = './tests/data/invalid.json';

      expect(() => parseFile(filepath)).toThrow();
    });
  });
});
