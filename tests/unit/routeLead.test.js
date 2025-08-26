const routeLead = require('../../src/services/routeLead');

describe('Lead Router', () => {
  beforeEach(() => {
    // Reset environment variables to test defaults
    process.env.ILC_MADRID = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958';
    process.env.ILC_BARCELONA = 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e';
    process.env.OWNER_JAIME_ID = '1845916920';
    process.env.OWNER_GABY_ID = 'test-gaby-id';
    process.env.MADRID_PIPELINE_ID = '569310661';
    process.env.MADRID_STAGE_FORM_SUBMITTED = '850626548';
    process.env.BCN_PIPELINE_ID = 'test-bcn-pipeline';
    process.env.BCN_STAGE_ENQUIRE = 'test-bcn-stage';
  });

  describe('routeLead', () => {
    it('should route Madrid ILC correctly', () => {
      const madridIlc = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f958';
      const result = routeLead(madridIlc);

      expect(result).toEqual({
        city: 'MAD',
        pipelineId: '569310661',
        stageId: '850626548',
        ownerId: '1845916920'
      });
    });

    it('should route Barcelona ILC correctly', () => {
      const barcelonaIlc = 'ilce2bfd81590ca7c529a2e82de1bd6278b84d3919e';
      const result = routeLead(barcelonaIlc);

      expect(result).toEqual({
        city: 'BCN',
        pipelineId: 'test-bcn-pipeline',
        stageId: 'test-bcn-stage',
        ownerId: 'test-gaby-id'
      });
    });

    it('should throw error for unknown ILC', () => {
      const unknownIlc = 'unknown-ilc-code';

      expect(() => routeLead(unknownIlc)).toThrow('Unknown ILC code: unknown-ilc-code');
    });

    it('should throw error for empty ILC', () => {
      expect(() => routeLead('')).toThrow('Unknown ILC code: ');
    });

    it('should throw error for null ILC', () => {
      expect(() => routeLead(null)).toThrow('Unknown ILC code: null');
    });

    it('should throw error for undefined ILC', () => {
      expect(() => routeLead(undefined)).toThrow('Unknown ILC code: undefined');
    });

    it('should handle case-sensitive ILC matching', () => {
      const madridIlcUpper = 'ILC31EA33ED951F2D8AB58AF499D415A180F4D3F958';
      
      expect(() => routeLead(madridIlcUpper)).toThrow('Unknown ILC code: ILC31EA33ED951F2D8AB58AF499D415A180F4D3F958');
    });

    it('should handle partial ILC matches', () => {
      const partialMadridIlc = 'ilc31ea33ed951f2d8ab58af499d415a180f4d3f95';
      
      expect(() => routeLead(partialMadridIlc)).toThrow('Unknown ILC code: ilc31ea33ed951f2d8ab58af499d415a180f4d3f95');
    });

    it('should work with different environment variable values', () => {
      // Set different test values
      process.env.ILC_MADRID = 'test-madrid-ilc';
      process.env.ILC_BARCELONA = 'test-barcelona-ilc';
      process.env.OWNER_JAIME_ID = 'test-jaime-id';
      process.env.OWNER_GABY_ID = 'test-gaby-id';
      process.env.MADRID_PIPELINE_ID = 'test-madrid-pipeline';
      process.env.MADRID_STAGE_FORM_SUBMITTED = 'test-madrid-stage';
      process.env.BCN_PIPELINE_ID = 'test-bcn-pipeline';
      process.env.BCN_STAGE_ENQUIRE = 'test-bcn-stage';

      // Test Madrid routing with new values
      const madridResult = routeLead('test-madrid-ilc');
      expect(madridResult).toEqual({
        city: 'MAD',
        pipelineId: 'test-madrid-pipeline',
        stageId: 'test-madrid-stage',
        ownerId: 'test-jaime-id'
      });

      // Test Barcelona routing with new values
      const barcelonaResult = routeLead('test-barcelona-ilc');
      expect(barcelonaResult).toEqual({
        city: 'BCN',
        pipelineId: 'test-bcn-pipeline',
        stageId: 'test-bcn-stage',
        ownerId: 'test-gaby-id'
      });
    });

    it('should handle missing environment variables gracefully', () => {
      // Clear environment variables
      delete process.env.ILC_MADRID;
      delete process.env.ILC_BARCELONA;
      delete process.env.OWNER_JAIME_ID;
      delete process.env.OWNER_GABY_ID;
      delete process.env.MADRID_PIPELINE_ID;
      delete process.env.MADRID_STAGE_FORM_SUBMITTED;
      delete process.env.BCN_PIPELINE_ID;
      delete process.env.BCN_STAGE_ENQUIRE;

      // Should still throw for unknown ILC
      expect(() => routeLead('any-ilc')).toThrow('Unknown ILC code: any-ilc');
    });
  });
});
