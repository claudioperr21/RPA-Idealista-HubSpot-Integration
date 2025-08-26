// Jest setup file for RPA Idealista HubSpot Integration tests

// Load environment variables for testing
require('dotenv').config({ path: '.env.test' });

// Global test timeout
jest.setTimeout(30000);

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Mock fs operations for tests
const fs = require('fs');
const originalMkdirSync = fs.mkdirSync;
const originalWriteFileSync = fs.writeFileSync;
const originalReadFileSync = fs.readFileSync;
const originalExistsSync = fs.existsSync;
const originalRenameSync = fs.renameSync;

// Create test data directory if it doesn't exist
const testDataDir = './tests/data';
if (!fs.existsSync(testDataDir)) {
  fs.mkdirSync(testDataDir, { recursive: true });
}

// Setup test environment variables if not present
process.env.FTP_HOST = process.env.FTP_HOST || 'test-ftp-host';
process.env.FTP_USER = process.env.FTP_USER || 'test-user';
process.env.FTP_PASSWORD = process.env.FTP_PASSWORD || 'test-password';
process.env.FTP_REMOTE_DIR = process.env.FTP_REMOTE_DIR || '/test';
process.env.HUBSPOT_PRIVATE_APP_TOKEN = process.env.HUBSPOT_PRIVATE_APP_TOKEN || 'test-token';
process.env.ILC_MADRID = process.env.ILC_MADRID || 'test-madrid-ilc';
process.env.ILC_BARCELONA = process.env.ILC_BARCELONA || 'test-barcelona-ilc';
process.env.OWNER_JAIME_ID = process.env.OWNER_JAIME_ID || 'test-jaime-id';
process.env.OWNER_GABY_ID = process.env.OWNER_GABY_ID || 'test-gaby-id';
process.env.MADRID_PIPELINE_ID = process.env.MADRID_PIPELINE_ID || 'test-madrid-pipeline';
process.env.MADRID_STAGE_FORM_SUBMITTED = process.env.MADRID_STAGE_FORM_SUBMITTED || 'test-madrid-stage';
process.env.BCN_PIPELINE_ID = process.env.BCN_PIPELINE_ID || 'test-bcn-pipeline';
process.env.BCN_STAGE_ENQUIRE = process.env.BCN_STAGE_ENQUIRE || 'test-bcn-stage';
process.env.RETRY_ATTEMPTS = process.env.RETRY_ATTEMPTS || '3';
process.env.CONCURRENCY = process.env.CONCURRENCY || '3';
process.env.DEAL_BADGE_PROP = process.env.DEAL_BADGE_PROP || 'deal_source';
process.env.DEAL_BADGE_LABEL = process.env.DEAL_BADGE_LABEL || 'Idealista';

// Cleanup function to restore original fs methods
global.restoreFsMocks = () => {
  fs.mkdirSync = originalMkdirSync;
  fs.writeFileSync = originalWriteFileSync;
  fs.readFileSync = originalReadFileSync;
  fs.existsSync = originalExistsSync;
  fs.renameSync = originalRenameSync;
};

// Cleanup after each test
afterEach(() => {
  jest.clearAllMocks();
  global.restoreFsMocks();
});
