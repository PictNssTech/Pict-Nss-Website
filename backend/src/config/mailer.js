const nodemailer = require('nodemailer');
const env = require('./env');

let transporter = null;

if (env.SMTP_USER && env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS
    }
  });
}

const sendOtpEmail = async (toEmail, otpCode, adminName = 'Admin') => {
  if (!transporter) {
    if (env.NODE_ENV !== 'development') {
      throw new Error('SMTP is not configured, so the OTP email cannot be sent.');
    }
    console.log(`\n==================================================`);
    console.log(`[DEVELOPMENT EMAIL DISPATCH - NO SMTP CONFIGURED]`);
    console.log(`To: ${toEmail}`);
    console.log(`Subject: Your PICT NSS Admin Security OTP`);
    console.log(`OTP Code: >>> ${otpCode} <<< (Valid for ${env.OTP_EXPIRY_MINUTES} minutes)`);
    console.log(`==================================================\n`);
    return { success: true, mode: 'console' };
  }

  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 540px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background-color: #ffffff;">
      <div style="background-color: #1B365D; padding: 28px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 22px; letter-spacing: 1px;">PICT NSS UNIT</h1>
        <p style="color: #D99B26; margin: 4px 0 0 0; font-size: 13px; font-weight: bold; text-transform: uppercase;">Administrative Authentication</p>
      </div>
      <div style="padding: 32px; color: #1e293b;">
        <p style="font-size: 15px; margin-top: 0;">Hello <strong>${adminName}</strong>,</p>
        <p style="font-size: 14px; line-height: 1.6; color: #475569;">
          You requested access to the PICT NSS Unit Admin Portal. Use the following One-Time Password (OTP) to complete your verification:
        </p>
        <div style="margin: 28px 0; text-align: center;">
          <div style="display: inline-block; background-color: #f8fafc; border: 2px dashed #1B365D; border-radius: 12px; padding: 16px 36px;">
            <span style="font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1B365D;">${otpCode}</span>
          </div>
        </div>
        <p style="font-size: 13px; color: #64748b; margin-bottom: 0;">
          This code will expire in <strong>${env.OTP_EXPIRY_MINUTES} minutes</strong>. If you did not request this login, please disregard this email or notify the Technical Head immediately.
        </p>
      </div>
      <div style="background-color: #f8fafc; padding: 16px; text-align: center; border-top: 1px solid #f1f5f9; font-size: 12px; color: #94a3b8;">
        PICT NSS Unit • Not Me, But You • Pune Institute of Computer Technology
      </div>
    </div>
  `;

  const info = await transporter.sendMail({
    from: env.MAIL_FROM,
    to: toEmail,
    subject: `Your PICT NSS Admin Security OTP: ${otpCode}`,
    html: htmlContent
  });

  return { success: true, messageId: info.messageId, mode: 'smtp' };
};

module.exports = {
  isMailConfigured: Boolean(transporter),
  sendOtpEmail
};
