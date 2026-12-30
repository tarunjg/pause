import { supabase } from './supabase.js';
import { resend, FROM_EMAIL } from './resend.js';
import { newsletterEmail } from './emails.js';
import { issueUrl, unsubscribeHeaders, unsubscribeUrl } from './site.js';
import { slugify } from './text.js';
import { MISSING_NEWSLETTER_POSTAL_ADDRESS, newsletterPostalAddress } from './postal.js';

const PAGE_SIZE = 500;   // Supabase caps a select at 1,000 rows
const BATCH_SIZE = 100;  // Resend's limit per batch call
const MAX_ATTEMPTS = 4;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchSubscribers() {
  const contacts = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('contacts')
      .select('email, first_name, unsubscribe_token')
      .eq('subscribed', true)
      // Oldest first, so a signup during a send cannot shift earlier batches.
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(`Failed to fetch contacts: ${error.message}`);
    contacts.push(...data);
    if (data.length < PAGE_SIZE) return contacts;
  }
}

const isTransient = (error) => error.statusCode === null || error.statusCode === 429 || error.statusCode >= 500;

/**
 * Emails one issue to every contact. Resend reports failures in the response
 * instead of throwing, so each result is checked before it counts as sent.
 * `key` makes retries idempotent for 24 hours on Resend's side.
 */
export async function sendIssue({ issue, contacts, key, pauseMs = 600 }) {
  let sent = 0;
  let failed = 0;
  if (contacts.length === 0) return { sent, failed };

  const postalAddress = newsletterPostalAddress();
  if (!postalAddress) throw new Error(MISSING_NEWSLETTER_POSTAL_ADDRESS);

  for (let i = 0; i < contacts.length; i += BATCH_SIZE) {
    if (i > 0) await wait(pauseMs);
    const batch = contacts.slice(i, i + BATCH_SIZE).map((contact) => {
      const url = unsubscribeUrl(contact.unsubscribe_token);
      const { subject, html, text } = newsletterEmail({
        ...issue, firstName: contact.first_name, unsubscribeUrl: url, postalAddress,
      });
      return {
        from: FROM_EMAIL, to: contact.email, subject, html, text, headers: unsubscribeHeaders(url),
      };
    });

    let result;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      result = await resend.batch.send(batch, {
        idempotencyKey: `${key}/${i / BATCH_SIZE}`,
        batchValidation: 'permissive', // one bad address must not reject the other 99
      });
      if (!result.error || !isTransient(result.error)) break;
      if (attempt < MAX_ATTEMPTS) await wait(pauseMs * 2 ** attempt);
    }

    if (result.error) {
      console.error(`Batch ${i / BATCH_SIZE} failed:`, result.error);
      failed += batch.length;
    } else {
      const rejected = result.data?.errors?.length || 0;
      if (rejected) console.error(`Batch ${i / BATCH_SIZE} rejected:`, result.data.errors);
      failed += rejected;
      sent += batch.length - rejected;
    }
  }

  return { sent, failed };
}

async function chooseSlug(post) {
  if (post.slug) return post.slug;
  const base = slugify(post.title) || 'issue';
  const { data, error } = await supabase
    .from('pause_posts')
    .select('id')
    .eq('slug', base)
    .neq('id', post.id)
    .limit(1);
  if (error) throw new Error(`Failed to check slug: ${error.message}`);
  return data.length ? `${base}-${Date.now().toString(36)}` : base;
}

/**
 * Publishes a draft or scheduled post and emails it to all subscribers.
 * Returns { ok, status, message, ... }; on failure before any email goes out the
 * post returns to its previous status so it can be sent again.
 */
export async function publishPost(post, { pauseMs } = {}) {
  if (!newsletterPostalAddress()) {
    return { ok: false, status: 400, message: MISSING_NEWSLETTER_POSTAL_ADDRESS };
  }

  let slug;
  let contacts;
  try {
    slug = await chooseSlug(post);
    contacts = await fetchSubscribers();
  } catch (error) {
    console.error('Publish failed:', error);
    return { ok: false, status: 503, message: error.message };
  }
  if (contacts.length === 0) {
    return { ok: false, status: 400, message: 'No subscribed contacts' };
  }

  // Conditional on the old status, so a double click or overlapping cron sends once.
  const { data: claimed, error: claimError } = await supabase
    .from('pause_posts')
    .update({ status: 'sending', slug, updated_at: new Date().toISOString() })
    .eq('id', post.id)
    .eq('status', post.status)
    .select('id');
  if (claimError) {
    console.error('Publish claim failed:', claimError);
    return { ok: false, status: 503, message: 'Failed to update the post. Nothing was sent.' };
  }
  if (claimed.length === 0) {
    return { ok: false, status: 409, message: 'This newsletter is already being sent' };
  }

  const sentAt = new Date().toISOString();
  const { sent, failed } = await sendIssue({
    issue: {
      subject: post.title,
      bodyHtml: post.body_html,
      coverImageUrl: post.cover_image_url,
      videoUrl: post.video_url,
      videoCaption: post.video_caption,
      videoPosterUrl: post.video_poster_url,
      issueUrl: issueUrl(slug),
      sentAt,
    },
    contacts,
    key: `issue-${post.id}`,
    pauseMs,
  });

  if (sent === 0) {
    await supabase
      .from('pause_posts')
      .update({ status: post.status, updated_at: new Date().toISOString() })
      .eq('id', post.id);
    return { ok: false, status: 502, message: 'No emails could be sent. The post was not published.' };
  }

  const { error: updateError } = await supabase
    .from('pause_posts')
    .update({
      status: 'sent',
      sent_at: sentAt,
      recipients_count: sent,
      bounced_count: failed,
      scheduled_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', post.id);
  if (updateError) console.error('Post update error:', updateError);

  const { error: logError } = await supabase
    .from('newsletter_sends')
    .insert({ subject: post.title, recipients: sent, failed });
  if (logError) console.error('Send log error:', logError);

  return {
    ok: true, status: 200, message: 'Newsletter sent!', sent, failed, total: contacts.length, slug, blogUrl: issueUrl(slug),
  };
}
