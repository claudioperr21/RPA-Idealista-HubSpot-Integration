const { sendWarning, sendError, sendCritical } = require('../clients/emailClient');
const { logEvent } = require('../repo/runsRepo');
const log = require('../utils/logger');

// Notification thresholds and cooldowns
const NOTIFICATION_CONFIG = {
  // Minimum time between similar notifications (in minutes)
  cooldownMinutes: Number(process.env.NOTIFICATION_COOLDOWN_MINUTES || 30),
  
  // Error thresholds for different alert levels
  thresholds: {
    leadFailureRate: Number(process.env.LEAD_FAILURE_RATE_THRESHOLD || 50), // percentage
    consecutiveFailures: Number(process.env.CONSECUTIVE_FAILURES_THRESHOLD || 3),
    fileProcessingFailures: Number(process.env.FILE_FAILURES_THRESHOLD || 2)
  }
};

// In-memory storage for cooldown tracking
const notificationCooldowns = new Map();

// Check if notification is in cooldown
function isInCooldown(notificationKey) {
  const lastSent = notificationCooldowns.get(notificationKey);
  if (!lastSent) return false;
  
  const cooldownMs = NOTIFICATION_CONFIG.cooldownMinutes * 60 * 1000;
  return (Date.now() - lastSent) < cooldownMs;
}

// Mark notification as sent
function markNotificationSent(notificationKey) {
  notificationCooldowns.set(notificationKey, Date.now());
}

// Generate notification key for cooldown tracking
function getNotificationKey(type, title) {
  return `${type}:${title}`.toLowerCase().replace(/[^a-z0-9]/g, '_');
}

// Notification service functions
class NotificationService {
  
  // Send warning notification
  static async sendWarning(title, message, details = null, runId = null) {
    const key = getNotificationKey('warning', title);
    
    if (isInCooldown(key)) {
      log.info(`Warning notification in cooldown: ${title}`);
      return;
    }
    
    try {
      await sendWarning(title, message, details, runId);
      await logEvent(runId, 'warn', `Email warning sent: ${title}`, { message, details });
      markNotificationSent(key);
      log.info(`Warning notification sent: ${title}`);
    } catch (error) {
      log.error(`Failed to send warning notification: ${error.message}`);
    }
  }
  
  // Send error notification
  static async sendError(title, message, stack = null, details = null, runId = null) {
    const key = getNotificationKey('error', title);
    
    if (isInCooldown(key)) {
      log.info(`Error notification in cooldown: ${title}`);
      return;
    }
    
    try {
      await sendError(title, message, stack, details, runId);
      await logEvent(runId, 'error', `Email error sent: ${title}`, { message, stack, details });
      markNotificationSent(key);
      log.info(`Error notification sent: ${title}`);
    } catch (error) {
      log.error(`Failed to send error notification: ${error.message}`);
    }
  }
  
  // Send critical notification
  static async sendCritical(title, message, stack = null, details = null, runId = null) {
    const key = getNotificationKey('critical', title);
    
    // Critical notifications have shorter cooldown
    const criticalCooldown = 5 * 60 * 1000; // 5 minutes
    const lastSent = notificationCooldowns.get(key);
    if (lastSent && (Date.now() - lastSent) < criticalCooldown) {
      log.info(`Critical notification in cooldown: ${title}`);
      return;
    }
    
    try {
      await sendCritical(title, message, stack, details, runId);
      await logEvent(runId, 'error', `Email critical sent: ${title}`, { message, stack, details });
      markNotificationSent(key);
      log.info(`Critical notification sent: ${title}`);
    } catch (error) {
      log.error(`Failed to send critical notification: ${error.message}`);
    }
  }
  
  // Analyze run results and send appropriate notifications
  static async analyzeRunResults(runId, counters, errors = []) {
    const { leads_claimed, leads_failed, leads_skipped } = counters;
    const totalLeads = leads_claimed + leads_failed + leads_skipped;
    
    // Check lead failure rate
    if (totalLeads > 0) {
      const failureRate = (leads_failed / totalLeads) * 100;
      if (failureRate >= NOTIFICATION_CONFIG.thresholds.leadFailureRate) {
        await this.sendWarning(
          'High Lead Failure Rate',
          `${failureRate.toFixed(1)}% of leads failed to process (${leads_failed}/${totalLeads})`,
          { 
            failureRate: failureRate.toFixed(1),
            failed: leads_failed,
            total: totalLeads,
            errors: errors.slice(0, 5) // Show first 5 errors
          },
          runId
        );
      }
    }
    
    // Check for consecutive failures
    if (leads_failed >= NOTIFICATION_CONFIG.thresholds.consecutiveFailures) {
      await this.sendError(
        'Consecutive Lead Processing Failures',
        `${leads_failed} consecutive leads failed to process`,
        null,
        { 
          failed: leads_failed,
          errors: errors.slice(0, 10) // Show first 10 errors
        },
        runId
      );
    }
    
    // Check for file processing failures
    if (errors.length >= NOTIFICATION_CONFIG.thresholds.fileProcessingFailures) {
      await this.sendWarning(
        'Multiple File Processing Failures',
        `${errors.length} files failed to process during this run`,
        { 
          errorCount: errors.length,
          errors: errors.slice(0, 5) // Show first 5 errors
        },
        runId
      );
    }
  }
  
  // Handle system-level errors
  static async handleSystemError(error, context = {}, runId = null) {
    const errorMessage = error.message || 'Unknown system error';
    const errorStack = error.stack;
    
    // Determine error severity
    let isCritical = false;
    if (errorMessage.includes('FTP') || errorMessage.includes('connection')) {
      isCritical = true;
    }
    if (errorMessage.includes('HubSpot') && errorMessage.includes('401')) {
      isCritical = true; // Authentication errors are critical
    }
    if (errorMessage.includes('Supabase') && errorMessage.includes('connection')) {
      isCritical = true;
    }
    
    if (isCritical) {
      await this.sendCritical(
        'System Critical Error',
        errorMessage,
        errorStack,
        context,
        runId
      );
    } else {
      await this.sendError(
        'System Error',
        errorMessage,
        errorStack,
        context,
        runId
      );
    }
  }
  
  // Handle file processing errors
  static async handleFileError(filename, error, runId = null) {
    await this.sendError(
      'File Processing Error',
      `Failed to process file: ${filename}`,
      error.stack,
      { 
        filename,
        error: error.message
      },
      runId
    );
  }
  
  // Handle lead processing errors
  static async handleLeadError(email, error, runId = null, context = {}) {
    const isDuplicateError =
      error.message?.includes('duplicate') ||
      error.message?.includes('already exists') ||
      error.message?.includes('409') ||
      error.message?.includes('Conflict') ||
      error.response?.status === 409 ||
      error.isDuplicate === true ||
      error.name === 'DuplicateContactError';

    if (isDuplicateError) {
      log.info(`Duplicate lead error (no notification sent): ${email} - ${error.message}`);
      return;
    }

    const issue = error.response?.data?.message || error.message || 'Unknown error';
    const title = context.dealId
      ? `HubSpot deal ${context.dealId} for ${email} needs attention`
      : `HubSpot deal not created for ${email}`;
    const summary = context.dealId
      ? `The deal was created, but a later step failed. ${issue}`
      : `The lead was not created as a HubSpot deal. It will be retried on the next run. ${issue}`;
    await this.sendError(
      title,
      summary,
      error.stack,
      {
        email,
        issue,
        status: error.response?.status || null,
        ...context
      },
      runId
    );
  }
  
  // Handle connectivity issues
  static async handleConnectivityError(service, error, runId = null) {
    await this.sendCritical(
      `${service} Connectivity Error`,
      `Unable to connect to ${service}: ${error.message}`,
      error.stack,
      { 
        service,
        error: error.message
      },
      runId
    );
  }
  
  // Handle performance warnings
  static async handlePerformanceWarning(metric, value, threshold, runId = null) {
    await this.sendWarning(
      'Performance Warning',
      `${metric} exceeded threshold: ${value} > ${threshold}`,
      { 
        metric,
        value,
        threshold
      },
      runId
    );
  }
  
  // Send health check notification
  static async sendHealthCheck(status, details = null, runId = null) {
    if (status === 'healthy') {
      // Don't send emails for healthy status, just log
      await logEvent(runId, 'info', 'System health check: healthy', details);
      log.info('System health check: healthy');
    } else {
      await this.sendWarning(
        'System Health Check Failed',
        `System health check returned: ${status}`,
        details,
        runId
      );
    }
  }
}

module.exports = NotificationService;
