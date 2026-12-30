import { createHash } from 'crypto';
import { supabase } from './_lib/supabase.js';
import { fetchSubscribers, sendIssue } from './_lib/deliver.js';
import { MISSING_NEWSLETTER_POSTAL_ADDRESS, newsletterPostalAddress } from './_lib/postal.js';

// Protected endpoint for sending newsletters
// Call with: POST /api/send-newsletter
// Headers: Authorization: Bearer <ADMIN_SECRET>
// Body: { subject: "...", bodyHtml: "..." }

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  // Simple auth check — must match ADMIN_SECRET env var
  const authHeader = req.headers.authorization;
  const adminSecret = process.env.ADMIN_SECRET;

  if (!adminSecret || authHeader !== `Bearer ${adminSecret}`) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const { subject, bodyHtml } = req.body;

  if (!subject || !bodyHtml) {
    return res.status(400).json({ message: 'Subject and bodyHtml are required' });
  }

  if (!newsletterPostalAddress()) {
    return res.status(400).json({ message: MISSING_NEWSLETTER_POSTAL_ADDRESS });
  }

  try {
    const contacts = await fetchSubscribers();

    if (contacts.length === 0) {
      return res.status(200).json({ message: 'No subscribed contacts', sent: 0 });
    }

    const key = createHash('sha256').update(`${subject}\n${bodyHtml}`).digest('hex').slice(0, 32);
    const { sent, failed } = await sendIssue({
      issue: { subject, bodyHtml },
      contacts,
      key: `newsletter-${key}`,
    });
    if (sent === 0) {
      return res.status(502).json({ message: 'No emails could be sent', sent, failed });
    }

    await supabase.from('newsletter_sends').insert({
      subject,
      recipients: sent,
      failed,
    });

    return res.status(200).json({
      message: `Newsletter sent!`,
      sent,
      failed,
      total: contacts.length,
    });
  } catch (error) {
    console.error('Newsletter send error:', error);
    return res.status(500).json({ message: 'Failed to send newsletter' });
  }
}
