const { createTransport } = require('nodemailer');
const log = require('../utils/logger');

// Email configuration
const EMAIL_CONFIG = {
  from: process.env.EMAIL_FROM || 'tech@episode.life',
  to: process.env.EMAIL_TO || 'tech@episode.life',
  subject: {
    warning: '⚠️ RPA System Warning',
    error: '🚨 RPA System Error',
    critical: '💥 RPA System Critical Error'
  }
};

// Create transporter
let transporter;
function getTransporter() {
  if (!transporter) {
    const emailProvider = process.env.EMAIL_PROVIDER || 'gmail';
    
         if (emailProvider === 'gmail') {
       transporter = createTransport({
         service: 'gmail',
         auth: {
           user: process.env.EMAIL_USER,
           pass: (process.env.EMAIL_APP_PASSWORD || '').replace(/\s+/g, '')
         }
       });
     } else if (emailProvider === 'smtp') {
       transporter = createTransport({
         host: process.env.SMTP_HOST,
         port: process.env.SMTP_PORT || 587,
         secure: process.env.SMTP_SECURE === 'true',
         auth: {
           user: process.env.SMTP_USER,
           pass: process.env.SMTP_PASSWORD
         }
       });
    } else {
      throw new Error(`Unsupported email provider: ${emailProvider}`);
    }
  }
  return transporter;
}

// Email templates
const emailTemplates = {
  warning: (data) => ({
    subject: `${EMAIL_CONFIG.subject.warning} - ${data.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
          <h2 style="color: #856404; margin: 0;">⚠️ RPA System Warning</h2>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px;">
          <h3 style="color: #495057; margin-top: 0;">${data.title}</h3>
          <p style="color: #6c757d; margin-bottom: 15px;"><strong>Time:</strong> ${new Date().toISOString()}</p>
          
          <div style="background-color: white; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107;">
            <p style="margin: 0; color: #495057;"><strong>Message:</strong> ${data.message}</p>
          </div>
          
          ${data.details ? `
            <div style="margin-top: 15px;">
              <h4 style="color: #495057;">Details:</h4>
              <pre style="background-color: #f8f9fa; padding: 10px; border-radius: 3px; overflow-x: auto; font-size: 12px;">${JSON.stringify(data.details, null, 2)}</pre>
            </div>
          ` : ''}
          
          ${data.runId ? `
            <div style="margin-top: 15px;">
              <p style="color: #6c757d;"><strong>Run ID:</strong> ${data.runId}</p>
            </div>
          ` : ''}
        </div>
        
        <div style="text-align: center; margin-top: 20px; color: #6c757d; font-size: 12px;">
          <p>This is an automated alert from the RPA Idealista → HubSpot Integration system.</p>
        </div>
      </div>
    `
  }),

  error: (data) => ({
    subject: `${EMAIL_CONFIG.subject.error} - ${data.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #f8d7da; border: 1px solid #f5c6cb; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
          <h2 style="color: #721c24; margin: 0;">🚨 RPA System Error</h2>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px;">
          <h3 style="color: #495057; margin-top: 0;">${data.title}</h3>
          <p style="color: #6c757d; margin-bottom: 15px;"><strong>Time:</strong> ${new Date().toISOString()}</p>
          
          <div style="background-color: white; padding: 15px; border-radius: 5px; border-left: 4px solid #dc3545;">
            <p style="margin: 0; color: #495057;"><strong>Error:</strong> ${data.message}</p>
          </div>
          
          ${data.stack ? `
            <div style="margin-top: 15px;">
              <h4 style="color: #495057;">Stack Trace:</h4>
              <pre style="background-color: #f8f9fa; padding: 10px; border-radius: 3px; overflow-x: auto; font-size: 11px; max-height: 200px; overflow-y: auto;">${data.stack}</pre>
            </div>
          ` : ''}
          
          ${data.details ? `
            <div style="margin-top: 15px;">
              <h4 style="color: #495057;">Additional Details:</h4>
              <pre style="background-color: #f8f9fa; padding: 10px; border-radius: 3px; overflow-x: auto; font-size: 12px;">${JSON.stringify(data.details, null, 2)}</pre>
            </div>
          ` : ''}
          
          ${data.runId ? `
            <div style="margin-top: 15px;">
              <p style="color: #6c757d;"><strong>Run ID:</strong> ${data.runId}</p>
            </div>
          ` : ''}
        </div>
        
        <div style="text-align: center; margin-top: 20px; color: #6c757d; font-size: 12px;">
          <p>This is an automated alert from the RPA Idealista → HubSpot Integration system.</p>
          <p>Please check the system logs and Supabase dashboard for more information.</p>
        </div>
      </div>
    `
  }),

  health: (data) => ({
    subject: `RPA daily health — ${data.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #e7f3ff; border: 1px solid #b6d4fe; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
          <h2 style="color: #084298; margin: 0;">RPA daily health</h2>
        </div>
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px;">
          <h3 style="color: #495057; margin-top: 0;">${data.title}</h3>
          <p style="color: #6c757d;"><strong>Time:</strong> ${new Date().toISOString()}</p>
          <div style="background-color: white; padding: 15px; border-radius: 5px; border-left: 4px solid #0d6efd;">
            <p style="margin: 0; color: #495057;">${data.message}</p>
          </div>
          ${data.details ? `
            <pre style="background-color: #f8f9fa; padding: 10px; border-radius: 3px; overflow-x: auto; font-size: 12px;">${JSON.stringify(data.details, null, 2)}</pre>
          ` : ''}
        </div>
      </div>
    `
  }),

  critical: (data) => ({
    subject: `${EMAIL_CONFIG.subject.critical} - ${data.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #721c24; border: 1px solid #721c24; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
          <h2 style="color: white; margin: 0;">💥 RPA System Critical Error</h2>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px;">
          <h3 style="color: #495057; margin-top: 0;">${data.title}</h3>
          <p style="color: #6c757d; margin-bottom: 15px;"><strong>Time:</strong> ${new Date().toISOString()}</p>
          
          <div style="background-color: white; padding: 15px; border-radius: 5px; border-left: 4px solid #721c24;">
            <p style="margin: 0; color: #495057;"><strong>Critical Error:</strong> ${data.message}</p>
          </div>
          
          ${data.stack ? `
            <div style="margin-top: 15px;">
              <h4 style="color: #495057;">Stack Trace:</h4>
              <pre style="background-color: #f8f9fa; padding: 10px; border-radius: 3px; overflow-x: auto; font-size: 11px; max-height: 200px; overflow-y: auto;">${data.stack}</pre>
            </div>
          ` : ''}
          
          ${data.details ? `
            <div style="margin-top: 15px;">
              <h4 style="color: #495057;">Additional Details:</h4>
              <pre style="background-color: #f8f9fa; padding: 10px; border-radius: 3px; overflow-x: auto; font-size: 12px;">${JSON.stringify(data.details, null, 2)}</pre>
            </div>
          ` : ''}
          
          ${data.runId ? `
            <div style="margin-top: 15px;">
              <p style="color: #6c757d;"><strong>Run ID:</strong> ${data.runId}</p>
            </div>
          ` : ''}
        </div>
        
        <div style="text-align: center; margin-top: 20px; color: #6c757d; font-size: 12px;">
          <p><strong>IMMEDIATE ACTION REQUIRED</strong></p>
          <p>This is a critical error that requires immediate attention.</p>
          <p>Please check the system logs, Supabase dashboard, and restart the service if necessary.</p>
        </div>
      </div>
    `
  })
};

// Send email function
async function sendEmail(type, data) {
  try {
    // Check if email is enabled
    if (process.env.EMAIL_ENABLED !== 'true') {
      log.info('Email notifications disabled');
      return;
    }

    const transporter = getTransporter();
    const template = emailTemplates[type];
    
    if (!template) {
      throw new Error(`Unknown email type: ${type}`);
    }

    const emailContent = template(data);
    
    const mailOptions = {
      from: EMAIL_CONFIG.from,
      to: EMAIL_CONFIG.to,
      subject: emailContent.subject,
      html: emailContent.html
    };

    const result = await transporter.sendMail(mailOptions);
    log.info(`Email sent successfully: ${type} - ${data.title}`, { messageId: result.messageId });
    return result;
    
  } catch (error) {
    log.error('Failed to send email notification:', error.message);
    throw error;
  }
}

// Convenience functions
async function sendWarning(title, message, details = null, runId = null) {
  return sendEmail('warning', { title, message, details, runId });
}

async function sendError(title, message, stack = null, details = null, runId = null) {
  return sendEmail('error', { title, message, stack, details, runId });
}

async function sendCritical(title, message, stack = null, details = null, runId = null) {
  return sendEmail('critical', { title, message, stack, details, runId });
}

async function sendHealth(title, message, details = null, runId = null) {
  return sendEmail('health', { title, message, details, runId });
}

module.exports = {
  sendEmail,
  sendWarning,
  sendError,
  sendCritical,
  sendHealth
};
