import nodemailer from 'nodemailer';
import { env } from '../../config/environment.js';
import { mailConfigured, mailOptions } from '../../config/mail.js';

const transport = mailConfigured ? nodemailer.createTransport(mailOptions) : null;

export async function sendMail({ to, subject, html, attachments }) {
  if (!transport) return { sent: false, reason: 'SMTP is not configured' };
  await transport.sendMail({ from: env.smtp.from, to, subject, html, attachments });
  return { sent: true };
}
