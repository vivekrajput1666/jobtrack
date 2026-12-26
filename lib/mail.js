import 'server-only';
import { APP_NAME, SITE_URL } from './config';

// Sends through Brevo (https://www.brevo.com), which has a free plan and needs no domain of your own.
// On your laptop nothing is sent: the message is printed in the terminal.
const live = () => Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_FROM);
const local = process.env.NODE_ENV !== 'production';
export const mailReady = () => live() || local;

// Links always use the address from the settings. Building them from the request
// would let someone send a person a reset link that points at another site.
const base = () => (local ? `http://localhost:${process.env.PORT || 3000}` : SITE_URL);

async function send(to, subject, text) {
  if (!live()) {
    if (local) console.log(`\n[email to ${to}] ${subject}\n${text}\n`);
    return;
  }
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ sender: { name: APP_NAME, email: process.env.EMAIL_FROM }, to: [{ email: to }], subject, textContent: text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) console.error('Email was not sent:', response.status, (await response.text()).slice(0, 300));
}

export const sendReset = (to, token) =>
  send(to, `Reset your ${APP_NAME} password`,
    `Someone asked to reset the password of your ${APP_NAME} account.\n\nChoose a new password here. The link works once, for 1 hour:\n${base()}/reset?token=${token}\n\nIf this was not you, ignore this email. Your password stays the same.`);

export const sendVerify = (to, token) =>
  send(to, `Confirm your email for ${APP_NAME}`,
    `Welcome to ${APP_NAME}.\n\nConfirm that this is your email, so you can reset your password if you ever forget it:\n${base()}/verify?token=${token}\n\nThe link works for 3 days. If you did not create this account, ignore this email.`);
