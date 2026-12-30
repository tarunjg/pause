import { supabase } from '../../../_lib/supabase.js';
import { resend, FROM_EMAIL } from '../../../_lib/resend.js';
import { newsletterEmail } from '../../../_lib/emails.js';
import { isAuthenticated } from '../../../_lib/auth.js';
import { issueUrl, unsubscribeHeaders, unsubscribeUrl } from '../../../_lib/site.js';
import { slugify } from '../../../_lib/text.js';
import { newsletterPostalAddress } from '../../../_lib/postal.js';

const TEST_RECIPIENT = 'tarun@pauselab.org';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }
  if (!isAuthenticated(req)) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const { id } = req.query;

  const { data: post, error: postError } = await supabase
    .from('pause_posts')
    .select('*')
    .eq('id', id)
    .single();

  if (postError || !post) {
    return res.status(404).json({ message: 'Post not found' });
  }

  if (!post.title) {
    return res.status(400).json({ message: 'Post must have a subject line' });
  }

  const url = unsubscribeUrl('test');
  const { error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: TEST_RECIPIENT,
    ...newsletterEmail({
      subject: `[TEST] ${post.title}`,
      title: post.title,
      bodyHtml: post.body_html,
      firstName: 'Tarun',
      coverImageUrl: post.cover_image_url,
      videoUrl: post.video_url,
      videoCaption: post.video_caption,
      videoPosterUrl: post.video_poster_url,
      issueUrl: issueUrl(post.slug || slugify(post.title)),
      sentAt: new Date().toISOString(),
      unsubscribeUrl: url,
      postalAddress: newsletterPostalAddress(),
    }),
    headers: unsubscribeHeaders(url),
  });

  if (error) {
    console.error('Test send error:', error);
    return res.status(502).json({ message: 'Test send failed: ' + error.message });
  }

  return res.status(200).json({
    message: `Test sent to ${TEST_RECIPIENT}`,
    recipient: TEST_RECIPIENT,
  });
}
