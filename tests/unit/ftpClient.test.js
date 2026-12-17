const { pullNewFiles } = require('../../src/clients/ftpClient');
const ftp = require('basic-ftp');

// Mock basic-ftp
jest.mock('basic-ftp');

describe('FTP Client', () => {
  let mockClient;
  let mockList;
  let mockDownloadTo;

  beforeEach(() => {
    delete process.env.FTP_TIMEOUT_MS;
    delete process.env.FTP_MAX_ATTEMPTS;
    delete process.env.FTP_RETRY_DELAY_MS;
    // Reset mocks
    jest.clearAllMocks();
    
    // Setup mock client
    mockList = jest.fn();
    mockDownloadTo = jest.fn();
    
    mockClient = {
      ftp: { verbose: false },
      access: jest.fn(),
      cd: jest.fn(),
      list: mockList,
      downloadTo: mockDownloadTo,
      close: jest.fn()
    };
    
    ftp.Client.mockImplementation(() => mockClient);
  });

  describe('pullNewFiles', () => {
    it('should download valid files from FTP', async () => {
      // Mock FTP file list
      const mockFiles = [
        { name: 'leads1.json', isFile: true },
        { name: 'leads2.txt', isFile: true },
        { name: 'leads3.csv', isFile: true },
        { name: 'folder', isFile: false },
        { name: 'leads4.pdf', isFile: true } // Should be filtered out
      ];
      
      mockList.mockResolvedValue(mockFiles);
      mockDownloadTo.mockImplementation((dest, filename) => {
        return Promise.resolve();
      });

      const localInbox = './tests/data/inbox';
      const result = await pullNewFiles(localInbox);

      expect(ftp.Client).toHaveBeenCalledWith(120000);

      // Verify FTP connection
      expect(mockClient.access).toHaveBeenCalledWith({
        host: process.env.FTP_HOST,
        user: process.env.FTP_USER,
        password: process.env.FTP_PASSWORD,
        secure: false
      });

      // Verify directory change
      expect(mockClient.cd).toHaveBeenCalledWith(process.env.FTP_REMOTE_DIR || '/leads');

      // Verify file listing
      expect(mockList).toHaveBeenCalled();

      // Verify downloads (only json, txt, csv files)
      expect(mockDownloadTo).toHaveBeenCalledTimes(3);
      expect(mockDownloadTo).toHaveBeenCalledWith(
        expect.stringContaining('leads1.json'),
        'leads1.json'
      );
      expect(mockDownloadTo).toHaveBeenCalledWith(
        expect.stringContaining('leads2.txt'),
        'leads2.txt'
      );
      expect(mockDownloadTo).toHaveBeenCalledWith(
        expect.stringContaining('leads3.csv'),
        'leads3.csv'
      );

      // Verify returned paths
      expect(result).toHaveLength(3);
      expect(result[0]).toContain('leads1.json');
      expect(result[1]).toContain('leads2.txt');
      expect(result[2]).toContain('leads3.csv');

      // Verify client cleanup
      expect(mockClient.close).toHaveBeenCalled();
    });

    it('should return empty array when no files found', async () => {
      mockList.mockResolvedValue([]);

      const localInbox = './tests/data/inbox';
      const result = await pullNewFiles(localInbox);

      expect(result).toEqual([]);
      expect(mockDownloadTo).not.toHaveBeenCalled();
      expect(mockClient.close).toHaveBeenCalled();
    });

    it('should filter out non-file items and unsupported extensions', async () => {
      const mockFiles = [
        { name: 'leads1.json', isFile: true },
        { name: 'leads2.pdf', isFile: true }, // Should be filtered
        { name: 'leads3.doc', isFile: true }, // Should be filtered
        { name: 'folder', isFile: false }, // Should be filtered
        { name: 'leads4.txt', isFile: true }
      ];
      
      mockList.mockResolvedValue(mockFiles);
      mockDownloadTo.mockResolvedValue();

      const localInbox = './tests/data/inbox';
      const result = await pullNewFiles(localInbox);

      expect(mockDownloadTo).toHaveBeenCalledTimes(2);
      expect(result).toHaveLength(2);
    });

    it('should handle FTP connection errors', async () => {
      const connectionError = new Error('FTP connection failed');
      mockClient.access.mockRejectedValue(connectionError);

      const localInbox = './tests/data/inbox';
      
      await expect(pullNewFiles(localInbox)).rejects.toThrow('FTP connection failed');
      expect(mockClient.close).toHaveBeenCalled();
    });

    it('should handle file download errors', async () => {
      const mockFiles = [
        { name: 'leads1.json', isFile: true }
      ];
      
      mockList.mockResolvedValue(mockFiles);
      mockDownloadTo.mockRejectedValue(new Error('Download failed'));

      const localInbox = './tests/data/inbox';
      
      await expect(pullNewFiles(localInbox)).rejects.toThrow('Download failed');
      expect(mockClient.close).toHaveBeenCalled();
    });

    it('retries a stalled data socket and then downloads', async () => {
      process.env.FTP_RETRY_DELAY_MS = '0';
      process.env.FTP_MAX_ATTEMPTS = '3';
      mockList
        .mockRejectedValueOnce(new Error('Timeout (data socket)'))
        .mockResolvedValue([{ name: 'leads1.json', isFile: true }]);
      mockDownloadTo.mockResolvedValue();

      const result = await pullNewFiles('./tests/data/inbox');

      expect(mockClient.access).toHaveBeenCalledTimes(2);
      expect(mockClient.close).toHaveBeenCalledTimes(2);
      expect(result).toHaveLength(1);
    });

    it('does not retry a login failure', async () => {
      process.env.FTP_MAX_ATTEMPTS = '3';
      mockClient.access.mockRejectedValue(new Error('530 Login incorrect'));

      await expect(pullNewFiles('./tests/data/inbox')).rejects.toThrow('530 Login incorrect');
      expect(mockClient.access).toHaveBeenCalledTimes(1);
    });

    it('gives up after repeated control socket timeouts', async () => {
      process.env.FTP_RETRY_DELAY_MS = '0';
      process.env.FTP_MAX_ATTEMPTS = '3';
      mockClient.access.mockRejectedValue(new Error('Timeout (control socket)'));

      await expect(pullNewFiles('./tests/data/inbox')).rejects.toThrow('Timeout (control socket)');
      expect(mockClient.access).toHaveBeenCalledTimes(3);
    });

    it('should use custom remote directory when specified', async () => {
      process.env.FTP_REMOTE_DIR = '/custom/leads';
      
      mockList.mockResolvedValue([]);
      
      const localInbox = './tests/data/inbox';
      await pullNewFiles(localInbox);

      expect(mockClient.cd).toHaveBeenCalledWith('/custom/leads');
    });
  });
});
