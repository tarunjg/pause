// Server-only. emails.js is imported by the admin preview in the browser, so the
// address is read here and passed into the issue template.
export const MISSING_NEWSLETTER_POSTAL_ADDRESS =
  'NEWSLETTER_POSTAL_ADDRESS is not set. Set it in the server environment before sending an issue to subscribers.';

export function newsletterPostalAddress() {
  return String(process.env.NEWSLETTER_POSTAL_ADDRESS ?? '').trim();
}
