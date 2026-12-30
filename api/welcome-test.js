// Temporary preview-only sender for the one approved welcome test.
// Remove this file before the pull request is merged.
import { resend, FROM_EMAIL, REPLY_TO } from './_lib/resend.js';
import { newsletterWelcomeEmail } from './_lib/emails.js';
import { unsubscribeHeaders, unsubscribeUrl } from './_lib/site.js';

const TOKEN = 'welcome-test-0a973dd-pauselab';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }
  if (req.headers['x-welcome-test'] !== TOKEN) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  if (process.env.VERCEL_ENV === 'production') {
    return res.status(404).json({ message: 'Not found' });
  }

  const url = unsubscribeUrl('welcome-test');
  const { subject, html, text } = newsletterWelcomeEmail('Tarun', url);
  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    replyTo: REPLY_TO,
    to: 'tarun@pauselab.org',
    subject,
    html,
    text,
    headers: unsubscribeHeaders(url),
  });
  if (error) {
    console.error('Welcome test failed:', error);
    return res.status(502).json({ message: error.message || 'Send failed' });
  }
  return res.status(200).json({ id: data?.id || null, to: 'tarun@pauselab.org', from: FROM_EMAIL, replyTo: REPLY_TO, subject });
}
