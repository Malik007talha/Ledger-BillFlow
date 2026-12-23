import { env } from './environment.js';

export const mailConfigured = Boolean(env.smtp.host && env.smtp.from);

export const mailOptions = {
  host: env.smtp.host,
  port: env.smtp.port,
  secure: env.smtp.port === 465,
  auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.password } : undefined,
};
