import { Resend } from 'resend';

const resendApiKey = process.env.RESEND_API_KEY;

if (!resendApiKey) {
  console.error('Missing RESEND_API_KEY');
}

// The constructor throws without a key; a placeholder keeps signups working and
// makes sends fail with an API error instead.
export const resend = new Resend(resendApiKey || 're_not_set');

export const FROM_EMAIL = 'Tarun Galagali <tarun@pauselab.org>';
export const REPLY_TO = 'Tarun Galagali <tarun@pauselab.org>';
