import { readFile } from 'node:fs/promises';
import { sendMail } from '../integrations/email/nodemailer.provider.js';
import Notification from '../models/Notification.js';

const escapeHtml = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function render(template, data) {
  const url = new URL(`../templates/${template}.html`, import.meta.url);
  const html = await readFile(url, 'utf8');
  return html.replace(/{{(\w+)}}/g, (_, key) => escapeHtml(data[key]));
}

/** Sends one templated email and records the real outcome. Never throws. */
export async function sendTemplate({ template, to, subject, data, businessId, customerId, attachments }) {
  let status = 'sent';
  let error;
  try {
    const result = await sendMail({ to, subject, html: await render(template, data), attachments });
    if (!result.sent) { status = 'skipped'; error = result.reason; }
  } catch (err) {
    status = 'failed';
    error = err.message;
  }
  await Notification.create({ businessId, customerId, to, subject, template, status, error });
  return { status, error };
}
