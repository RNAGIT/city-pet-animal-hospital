// lib/donor-email-service.js
const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

/**
 * Send ban notification email to donor
 * @param {Object} options - Email options
 * @param {string} options.donorEmail - Donor's email address (from donation form)
 * @param {string} options.donorName - Donor's name
 * @param {string} options.banReason - Reason for ban
 * @param {Date} options.bannedAt - Ban date
 */
const sendDonorBanNotification = async ({ donorEmail, donorName, banReason, bannedAt }) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"City Pet Animal Hospital" <noreply@citypet.com>',
      to: donorEmail,
      subject: 'Donation Account Status Update - City Pet Animal Hospital',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: 'Arial', sans-serif;
              line-height: 1.6;
              color: #333;
              background-color: #f4f4f4;
              margin: 0;
              padding: 0;
            }
            .container {
              max-width: 600px;
              margin: 20px auto;
              background-color: #ffffff;
              border-radius: 10px;
              overflow: hidden;
              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
              background: linear-gradient(135deg, #6D9886 0%, #5a8070 100%);
              color: #ffffff;
              padding: 30px;
              text-align: center;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
              font-weight: bold;
            }
            .content {
              padding: 40px 30px;
            }
            .greeting {
              font-size: 18px;
              margin-bottom: 20px;
              color: #1C1C1C;
            }
            .message {
              background-color: #fff3cd;
              border-left: 4px solid #ffc107;
              padding: 20px;
              margin: 20px 0;
              border-radius: 5px;
            }
            .ban-reason {
              background-color: #f8f9fa;
              border-left: 4px solid #dc3545;
              padding: 20px;
              margin: 20px 0;
              border-radius: 5px;
            }
            .ban-reason-label {
              font-weight: bold;
              color: #dc3545;
              margin-bottom: 10px;
              font-size: 16px;
            }
            .ban-reason-text {
              color: #495057;
              line-height: 1.6;
            }
            .info-box {
              background-color: #e9ecef;
              padding: 15px;
              border-radius: 5px;
              margin: 20px 0;
            }
            .info-box p {
              margin: 5px 0;
            }
            .footer {
              background-color: #f8f9fa;
              padding: 20px 30px;
              text-align: center;
              color: #6c757d;
              font-size: 14px;
              border-top: 1px solid #e9ecef;
            }
            .contact-info {
              margin: 20px 0;
              padding: 20px;
              background-color: #e7f3ef;
              border-radius: 5px;
              text-align: center;
            }
            .contact-info p {
              margin: 5px 0;
              color: #1C1C1C;
            }
            .warning-icon {
              font-size: 48px;
              text-align: center;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🏥 City Pet Animal Hospital</h1>
              <p style="margin: 10px 0 0 0; font-size: 16px;">Donation Account Status Notification</p>
            </div>
            
            <div class="content">
              <p class="greeting">Dear ${donorName},</p>
              
              <div class="warning-icon">⚠️</div>
              
              <div class="message">
                <p style="margin: 0; font-size: 16px;">
                  We are writing to inform you that your ability to make donations to <strong>City Pet Animal Hospital</strong> has been <strong style="color: #dc3545;">suspended</strong> as of <strong>${new Date(bannedAt).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</strong>.
                </p>
              </div>
              
              <div class="ban-reason">
                <div class="ban-reason-label">Reason for Suspension:</div>
                <div class="ban-reason-text">${banReason || 'No specific reason provided. Please contact support for more details.'}</div>
              </div>
              
              <div class="info-box">
                <p><strong>What this means:</strong></p>
                <ul style="margin: 10px 0; padding-left: 20px;">
                  <li>You will not be able to make new donations through our system</li>
                  <li>Previous donation records remain unchanged</li>
                  <li>This does not affect any other services</li>
                </ul>
              </div>
              
              <div class="contact-info">
                <p style="font-weight: bold; font-size: 16px; margin-bottom: 10px;">Need Help or Have Questions?</p>
                <p>If you believe this action was taken in error or would like to appeal this decision, please contact our support team:</p>
                <p><strong>Email:</strong> support@citypet.com</p>
                <p><strong>Phone:</strong> (555) 123-4567</p>
                <p style="margin-top: 15px; font-size: 14px; color: #666;">Our team will review your case and respond within 24-48 hours.</p>
              </div>
              
              <p style="margin-top: 30px; color: #666; font-size: 14px;">
                We appreciate your understanding and cooperation in this matter.
              </p>
            </div>
            
            <div class="footer">
              <p style="margin: 0 0 10px 0;"><strong>City Pet Animal Hospital</strong></p>
              <p style="margin: 0;">Providing compassionate care for your beloved pets</p>
              <p style="margin: 10px 0 0 0; font-size: 12px;">
                This is an automated message. Please do not reply directly to this email.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Dear ${donorName},

DONATION ACCOUNT STATUS NOTIFICATION

We are writing to inform you that your ability to make donations to City Pet Animal Hospital has been SUSPENDED as of ${new Date(bannedAt).toLocaleString()}.

REASON FOR SUSPENSION:
${banReason || 'No specific reason provided. Please contact support for more details.'}

WHAT THIS MEANS:
- You will not be able to make new donations through our system
- Previous donation records remain unchanged
- This does not affect any other services

NEED HELP OR HAVE QUESTIONS?
If you believe this action was taken in error or would like to appeal this decision, please contact our support team:

Email: support@citypet.com
Phone: (555) 123-4567

Our team will review your case and respond within 24-48 hours.

We appreciate your understanding and cooperation in this matter.

---
City Pet Animal Hospital
Providing compassionate care for your beloved pets

This is an automated message. Please do not reply directly to this email.
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Donor ban notification email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending donor ban notification email:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Send test email to verify configuration
 * @param {string} toEmail - Recipient email
 */
const sendTestEmail = async (toEmail) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"City Pet Animal Hospital" <noreply@citypet.com>',
      to: toEmail,
      subject: 'Test Email - City Pet Animal Hospital',
      html: '<h1>Test Email</h1><p>Your email configuration is working correctly!</p>',
      text: 'Test Email - Your email configuration is working correctly!',
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Test email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending test email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendDonorBanNotification,
  sendTestEmail
};
