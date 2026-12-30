import { supabase } from '../_lib/supabase.js';
import { escapeHtml, excerpt, formatDate } from '../_lib/text.js';
import { SITE_URL, issueUrl } from '../_lib/site.js';
import { notePage, page } from '../_lib/page.js';
import { parseVideo } from '../_lib/video.js';

// JSON inside a <script> must not be able to close it.
const scriptJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

function videoFigure(post) {
  const video = parseVideo(post.video_url);
  if (!video) return '';
  const caption = escapeHtml(post.video_caption);
  const poster = escapeHtml(post.video_poster_url || post.cover_image_url);
  const player = video.src
    // Without the inline handler the player keeps the thumbnail's shape until play starts.
    ? `<video controls playsinline preload="metadata" onloadedmetadata="this.style.aspectRatio=this.videoWidth+'/'+this.videoHeight"${poster ? ` poster="${poster}"` : ''} aria-label="${caption || 'Video'}"><source src="${escapeHtml(video.src)}" type="${video.type}">Your browser can’t play this video. <a href="${escapeHtml(video.src)}">Download it</a>.</video>`
    // YouTube refuses to play (error 153) when the page sends no referrer.
    : `<iframe${video.portrait ? ' class="portrait"' : ''} src="${escapeHtml(video.embedUrl)}" title="${caption || `${video.provider} video`}" allow="picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  return `<figure class="video">${player}${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
}

const pageScript = (slug) => `<script>
(function () {
  var form = document.getElementById('subscribe');
  var status = form.querySelector('.status');
  var button = form.querySelector('button');
  var email = form.elements.email;
  function show(kind, message) { status.className = 'status ' + kind; status.textContent = message; }
  function invalid(message) { email.setAttribute('aria-invalid', 'true'); show('error', message); email.focus(); }
  email.addEventListener('input', function () { email.removeAttribute('aria-invalid'); show('', ''); });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!email.value.trim() || !email.checkValidity()) return invalid('Please enter a valid email address.');
    button.disabled = true;
    button.textContent = 'Subscribing…';
    fetch('/api/newsletter/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, firstName: form.elements.firstName.value })
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (body) {
        if (response.ok) { form.querySelector('.row').remove(); return show('done', body.message); }
        if (body.field === 'email') return invalid(body.message);
        throw new Error(body.message);
      });
    }).catch(function (error) {
      show('error', error instanceof TypeError || !error.message ? 'Something went wrong. Please try again.' : error.message);
    }).then(function () { button.disabled = false; button.textContent = 'Subscribe'; });
  });

  var slug = ${scriptJson(slug)};
  var list = document.getElementById('comment-list');
  var empty = document.getElementById('comment-empty');
  var commentForm = document.getElementById('comment-form');
  var commentStatus = document.getElementById('comment-status');
  function addComment(comment) {
    var item = document.createElement('li');
    var meta = document.createElement('p');
    meta.className = 'meta';
    var when = new Date(comment.createdAt);
    meta.textContent = comment.firstName + ' · ' + (isNaN(when) ? '' : when.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }));
    var text = document.createElement('p');
    text.className = 'body-text';
    text.textContent = comment.body;
    item.appendChild(meta);
    item.appendChild(text);
    list.appendChild(item);
    empty.hidden = true;
  }
  fetch('/api/comments?slug=' + encodeURIComponent(slug)).then(function (response) { return response.json().then(function (data) { return { ok: response.ok, data: data }; }); }).then(function (result) {
    if (!result.ok || result.data.available === false) {
      empty.textContent = 'Comments are coming soon.';
      commentForm.hidden = true;
      return;
    }
    (result.data.comments || []).forEach(addComment);
  }).catch(function () {
    empty.textContent = 'Comments are coming soon.';
    commentForm.hidden = true;
  });
  commentForm.addEventListener('submit', function (event) {
    event.preventDefault();
    commentStatus.textContent = '';
    fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: slug,
        firstName: commentForm.elements.firstName.value,
        body: commentForm.elements.body.value,
        website: commentForm.elements.website.value
      })
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (body) {
        if (!response.ok) throw new Error(body.message || 'That comment could not be saved.');
        if (body.comment) addComment(body.comment);
        commentForm.reset();
        commentStatus.textContent = 'Comment posted.';
      });
    }).catch(function (error) {
      commentStatus.textContent = error.message || 'We couldn’t reach the server. Please try again.';
    });
  });

  var start = Date.now();
  window.addEventListener('pagehide', function () {
    navigator.sendBeacon('/api/blog/track', JSON.stringify({
      slug: ${scriptJson(slug)}, readTimeSeconds: Math.round((Date.now() - start) / 1000)
    }));
  }, { once: true });
})();
</script>`;

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  const { slug } = req.query;

  // 'sending' is included because the email links here before the send finishes.
  const { data: post, error } = await supabase
    .from('pause_posts')
    // Not a column list: issues must keep loading if the video columns aren't there yet.
    .select('*')
    .eq('slug', slug)
    .in('status', ['sent', 'sending'])
    .maybeSingle()
    .retry(false);

  if (error) {
    console.error('Issue query failed:', error);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).send(notePage({
      title: 'This story isn’t loading.',
      message: 'Please try again in a moment.',
      action: '<a class="btn" href="">Try again</a>',
    }));
  }

  if (!post) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(404).send(notePage({
      title: 'We can’t find that story.',
      message: 'The link may be mistyped, or the story may have moved.',
      action: '<a class="btn" href="/newsletter">See Nuggets of Wisdom</a>',
    }));
  }

  const url = issueUrl(post.slug);
  const description = excerpt(post.body_text, 155);
  const image = post.cover_image_url || `${SITE_URL}/og-image.png`;
  const meta = {
    title: escapeHtml(post.title),
    description: escapeHtml(description),
    image: escapeHtml(image),
    url: escapeHtml(url),
  };

  const head = `<meta name="description" content="${meta.description}">
  <link rel="canonical" href="${meta.url}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Pause Lab">
  <meta property="og:title" content="${meta.title}">
  <meta property="og:description" content="${meta.description}">
  <meta property="og:image" content="${meta.image}">
  <meta property="og:url" content="${meta.url}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${meta.title}">
  <meta name="twitter:description" content="${meta.description}">
  <meta name="twitter:image" content="${meta.image}">
  <meta property="og:image:alt" content="${meta.title}">
  <link rel="alternate" type="application/rss+xml" title="Pause Lab" href="/blog/rss.xml">
  <script type="application/ld+json">${scriptJson({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description,
    image,
    datePublished: post.sent_at || undefined,
    author: { '@type': 'Person', name: 'Tarun Galagali', jobTitle: 'Co-author' },
    publisher: {
      '@type': 'Organization', name: 'Pause Lab', url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/brand/pause-lab-horizontal-light.png` },
    },
  })}</script>`;

  const byline = ['Tarun Galagali', 'Co-author', formatDate(post.sent_at)].filter(Boolean).join(' · ');
  const cover = post.cover_image_url ? `<img class="cover" src="${meta.image}" alt="${meta.title}">` : '';
  const main = `
    <article>
      <p class="meta">${byline}</p>
      <h1>${meta.title}</h1>
      ${videoFigure(post) || cover}
      <div class="body">${post.body_html}</div>
    </article>
    <section class="comments" aria-labelledby="comments-title">
      <h2 id="comments-title">Leave a comment</h2>
      <ol id="comment-list"></ol>
      <p id="comment-empty">No comments yet.</p>
      <form id="comment-form">
        <label>First name<input name="firstName" autocomplete="given-name" required maxlength="40"></label>
        <label class="trap">Company<input name="website" tabindex="-1" autocomplete="off"></label>
        <label>Comment<textarea name="body" required maxlength="2000" rows="4"></textarea></label>
        <button class="btn" type="submit">Post comment</button>
        <p class="status" id="comment-status" role="status"></p>
      </form>
    </section>
    <section class="cta" aria-labelledby="cta-title">
      <h2 id="cta-title">Get the next one by email.</h2>
      <form id="subscribe" novalidate>
        <div class="row">
          <label><span class="sr">First name, optional</span><input name="firstName" autocomplete="given-name" placeholder="First name (optional)" maxlength="80"></label>
          <label><span class="sr">Email</span><input type="email" name="email" autocomplete="email" placeholder="Email" required aria-describedby="subscribe-status"></label>
          <button class="btn" type="submit">Subscribe</button>
        </div>
        <p class="status" id="subscribe-status" role="status"></p>
      </form>
    </section>`;

  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  return res.status(200).send(page({
    title: `${post.title} — Pause Lab`, head, main, script: pageScript(post.slug),
  }));
}
