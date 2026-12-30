import { supabase } from '../_lib/supabase.js';
import { resend, FROM_EMAIL, REPLY_TO } from '../_lib/resend.js';
import { newsletterWelcomeEmail } from '../_lib/emails.js';
import { rateLimit } from '../_lib/rate-limit.js';
import { isValidEmail } from '../_lib/text.js';
import { unsubscribeHeaders, unsubscribeUrl } from '../_lib/site.js';

const ALREADY = { status: 'already_subscribed', message: "You're already subscribed." };
const UNIQUE_VIOLATION = '23505';

function readBody(req) {
  // Vercel's req.body getter throws on malformed JSON.
  try {
    return req.body && typeof req.body === 'object' ? req.body : {};
  } catch {
    return {};
  }
}

async function sendWelcome(contact, email, firstName) {
  const url = unsubscribeUrl(contact.unsubscribe_token);
  const { subject, html, text } = newsletterWelcomeEmail(firstName, url);
  const { error } = await resend.emails.send({
    from: FROM_EMAIL,
    replyTo: REPLY_TO,
    to: email,
    subject,
    html,
    text,
    headers: unsubscribeHeaders(url),
  });
  if (error) console.error('Welcome email failed:', error);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  const { ok, retryAfter } = rateLimit(ip, 5);
  if (!ok) {
    res.setHeader('Retry-After', retryAfter);
    return res.status(429).json({ message: 'Too many tries. Please wait a minute and try again.' });
  }

  const body = readBody(req);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const firstName = typeof body.firstName === 'string' ? body.firstName.trim().slice(0, 80) : '';

  if (!isValidEmail(email)) {
    return res.status(400).json({ field: 'email', message: 'Please enter a valid email address.' });
  }

  const unavailable = (error) => {
    console.error('Subscribe failed:', error);
    return res.status(503).json({
      message: "We couldn't save that just now. Please try again, or write to hello@pauselab.org.",
    });
  };

  const { data: existing, error: lookupError } = await supabase
    .from('contacts')
    .select('id, first_name, subscribed')
    .eq('email', email)
    .maybeSingle()
    .retry(false);

  if (lookupError) return unavailable(lookupError);
  if (existing?.subscribed) return res.status(200).json(ALREADY);

  const write = existing
    ? supabase
      .from('contacts')
      .update({ subscribed: true, first_name: existing.first_name || firstName || null })
      .eq('id', existing.id)
    : supabase
      .from('contacts')
      .insert({
        email,
        first_name: firstName || null,
        interests: ['newsletter'],
        subscribed: true,
        source: 'newsletter',
      });

  const { data: contact, error: writeError } = await write.select('unsubscribe_token').single();

  // Two submits can both pass the lookup; the unique index decides.
  if (writeError?.code === UNIQUE_VIOLATION) return res.status(200).json(ALREADY);
  if (writeError) return unavailable(writeError);

  await sendWelcome(contact, email, firstName || existing?.first_name);

  return res.status(200).json({
    status: 'subscribed',
    message: "You're subscribed. Look for a note from Tarun in your inbox.",
  });
}
