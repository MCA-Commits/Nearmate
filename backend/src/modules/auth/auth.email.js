import nodemailer from 'nodemailer';
import { validateSmtpConfig } from '../../config/env.js';

let customTransporter = null;

/**
 * Optional transporter override for automated testing without real SMTP credentials.
 */
export function setEmailTransporter(transporter) {
  customTransporter = transporter;
}

function createSmtpTransporter() {
  if (customTransporter) {
    return customTransporter;
  }

  const env = validateSmtpConfig();

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

/**
 * Sends a NearMate password reset email via configured SMTP transport.
 * Never logs raw reset URLs, tokens, or SMTP passwords.
 *
 * @param {string} email
 * @param {string} resetUrl
 */
export async function sendPasswordResetEmail(email, resetUrl) {
  const transporter = createSmtpTransporter();
  const fromAddress = (process.env.SMTP_FROM || '').trim() || 'no-reply@nearmate.app';

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; color: #172B4D; max-width: 560px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #2878D0; margin-bottom: 16px;">NearMate – Password Reset Request</h2>
      <p>Hello,</p>
      <p>We received a request to reset the password for your NearMate account.</p>
      <p style="margin: 24px 0;">
        <a href="${resetUrl}" style="background-color: #2878D0; color: #FFFFFF; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
          Reset Password
        </a>
      </p>
      <p>This password reset link will expire in <strong>15 minutes</strong>.</p>
      <p style="color: #64748B; font-size: 13px; margin-top: 24px;">
        If you did not request a password reset, you can safely ignore this email. Your account password will remain unchanged.
      </p>
    </div>
  `;

  const text = [
    'NearMate - Password Reset Request',
    '',
    'Hello,',
    'We received a request to reset the password for your NearMate account.',
    `Reset your password using this link: ${resetUrl}`,
    '',
    'This link will expire in 15 minutes.',
    'If you did not request a password reset, please ignore this email.',
  ].join('\n');

  await transporter.sendMail({
    from: fromAddress,
    to: email,
    subject: 'NearMate – Password Reset Request',
    text,
    html,
  });
}

export default {
  sendPasswordResetEmail,
  setEmailTransporter,
};
