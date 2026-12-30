// Pure string templates. The admin preview imports this file in the browser, so
// keep it free of Node and SDK imports.
import { decodeEntities, escapeHtml, excerpt, formatDate } from './text.js';
import { parseVideo } from './video.js';

const SERIF = "'Instrument Serif', Georgia, 'Times New Roman', serif";
const SANS = "Satoshi, Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const C = {
  ivory: '#f6f4ee', navy: '#0d2656', ink: '#1c1b19', olive: '#344740', earth: '#5c5852', blue: '#1b4895', line: '#d9d8d6',
};

// Flattened onto the email's ivory: with a transparent background the navy type
// would vanish in clients that force dark mode.
const LOGO_URL = 'https://www.pauselab.org/brand/pause-lab-email-480.png';

// Some clients drop <style>, so every element the editor can produce is styled inline.
const BODY_STYLES = {
  p: `margin:0 0 22px;font-family:${SANS};font-size:17px;line-height:1.7;color:${C.ink};`,
  h2: `margin:40px 0 14px;font-family:${SERIF};font-size:28px;line-height:1.2;font-weight:400;color:${C.olive};`,
  h3: `margin:32px 0 10px;font-family:${SERIF};font-size:22px;line-height:1.3;font-weight:400;color:${C.olive};`,
  ul: `margin:0 0 22px;padding:0 0 0 22px;font-family:${SANS};font-size:17px;line-height:1.7;color:${C.ink};`,
  ol: `margin:0 0 22px;padding:0 0 0 22px;font-family:${SANS};font-size:17px;line-height:1.7;color:${C.ink};`,
  li: 'margin:0 0 8px;',
  blockquote: `margin:32px 0;padding:2px 0 2px 22px;border-left:1px solid ${C.blue};`,
  a: `color:${C.blue};text-decoration:underline;`,
  img: 'display:block;width:100%;max-width:100%;height:auto;border:0;margin:32px 0;',
  hr: `margin:40px 0;border:0;border-top:1px solid ${C.line};height:0;`,
};
const LI_P = 'margin:0;font-size:17px;line-height:1.7;';
const QUOTE_P = `margin:0;font-family:${SERIF};font-style:italic;font-size:23px;line-height:1.4;color:${C.olive};`;

function addStyle(tag, attrs, style) {
  const existing = /\sstyle="([^"]*)"/i.exec(attrs);
  if (existing) return `<${tag}${attrs.replace(existing[0], ` style="${style}${existing[1]}"`)}>`;
  return `<${tag}${attrs.replace(/\s*\/$/, '')} style="${style}">`;
}

export function inlineBodyStyles(html) {
  const open = [];
  return String(html || '').replace(
    /<(\/?)(p|h2|h3|ul|ol|li|blockquote|a|img|hr)((?:\s(?:[^>"]|"[^"]*")*)?)>/gi,
    (match, closing, rawTag, attrs) => {
      const tag = rawTag.toLowerCase();
      if (closing) {
        if (tag === 'li' || tag === 'blockquote') open.pop();
        return match;
      }
      let style = BODY_STYLES[tag];
      if (tag === 'p' && open.at(-1) === 'li') style = LI_P;
      if (tag === 'p' && open.at(-1) === 'blockquote') style = QUOTE_P;
      if (tag === 'li' || tag === 'blockquote') open.push(tag);
      return addStyle(tag, attrs, style);
    }
  );
}

function htmlToText(html) {
  return decodeEntities(
    String(html || '')
      .replace(/<a\s[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gis, '$2 ($1)')
      .replace(/<li[^>]*>(?:\s*<p[^>]*>)?/gi, '- ')
      .replace(/<br\s*\/?>|(?:<\/p>\s*)?<\/li>/gi, '\n')
      .replace(/<\/(p|h[1-6]|blockquote|ul|ol)>/gi, '\n\n')
      .replace(/<[^>]*>/g, '')
  ).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

const paragraph = (html) => `<p style="${BODY_STYLES.p}">${html}</p>`;
const link = (href, label) => `<a href="${escapeHtml(href)}" style="${BODY_STYLES.a}">${label}</a>`;

function layout({ subject, preheader, headerLink = '', content, closing = '', footerNote, unsubscribeUrl, postalAddress = '' }) {
  const small = `font-family:${SANS};font-size:13px;line-height:1.6;color:${C.earth};`;
  const address = String(postalAddress || '').trim();
  const addressRow = address ? `
                <tr>
                  <td style="padding-top:12px;${small}">${escapeHtml(address)}</td>
                </tr>` : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
  <title>${escapeHtml(subject)}</title>
  <!--[if !mso]><!-->
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;display=swap" rel="stylesheet">
  <!--<![endif]-->
  <style>
    body { margin: 0; padding: 0; -webkit-text-size-adjust: 100%; }
    @media (max-width: 520px) {
      .shell { padding: 28px 22px 40px !important; }
      .title { font-size: 34px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:${C.ivory};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}${'&#8199;&#847; '.repeat(40)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.ivory}" style="background:${C.ivory};">
    <tr>
      <td align="center">
        <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
          <tr>
            <td class="shell" align="left" style="padding:44px 32px 56px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" valign="top">
                    <a href="https://www.pauselab.org" style="color:${C.navy};text-decoration:none;"><img src="${LOGO_URL}" alt="PAUSE LAB" width="152" height="157" style="display:block;width:152px;height:157px;margin:0 0 0 -7px;border:0;font-family:${SERIF};font-size:20px;letter-spacing:4px;color:${C.navy};"></a>
                  </td>
                  <td align="right" valign="top" style="${small}line-height:20px;">${headerLink}</td>
                </tr>
              </table>
              ${content}
              ${closing}
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:48px;border-top:1px solid ${C.line};">
                <tr>
                  <td style="padding-top:24px;${small}">
                    <a href="https://www.pauselab.org/#book" style="color:${C.earth};text-decoration:none;"><em>PAUSE</em>, a book by Tarun Galagali &amp; Dr. Michael Platt. Coming 2028.</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:12px;${small}">
                    ${footerNote}
                    <a href="${escapeHtml(unsubscribeUrl)}" style="color:${C.earth};text-decoration:underline;">Unsubscribe</a>
                  </td>
                </tr>${addressRow}
              </table>
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// Email clients can't play video, so this links to the issue page. It is a plain
// image above a bar, not a play button laid over the image, because Outlook drops
// background images and positioning.
function videoCard({ href, caption, image }) {
  const url = escapeHtml(href);
  // &#9658; rather than &#9654;, which phones replace with a colored emoji.
  const play = '<span style="font-family:Arial,sans-serif;">&#9658;</span>';
  const ring = `<span style="display:inline-block;width:64px;height:64px;margin:0 0 16px;border:1px solid ${C.ivory};border-radius:50%;font-size:24px;line-height:64px;text-indent:4px;">${play}</span>`;
  const label = `font-family:${SANS};font-size:16px;line-height:24px;font-weight:500;color:${C.ivory};text-decoration:none;`;
  const bar = image
    ? `<a href="${url}" style="display:block;padding:16px 20px;${label}">${play}&nbsp;&nbsp;Watch the video</a>`
    : `<a href="${url}" style="display:block;padding:72px 20px;text-align:center;${label}">${ring}<br>Watch the video</a>`;
  return `
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 ${caption ? '12px' : '36px'};">
                ${image ? `<tr><td style="font-size:0;line-height:0;"><a href="${url}"><img src="${escapeHtml(image)}" alt="Watch the video" width="536" style="display:block;width:100%;max-width:100%;height:auto;border:0;"></a></td></tr>` : ''}
                <tr><td align="${image ? 'left' : 'center'}" bgcolor="${C.olive}" style="background:${C.olive};">${bar}</td></tr>
              </table>
              ${caption ? `<p style="margin:0 0 36px;font-family:${SANS};font-size:14px;line-height:1.6;color:${C.earth};">${escapeHtml(caption)}</p>` : ''}`;
}

/**
 * One newsletter issue. `title` defaults to the subject and only differs for test
 * sends; without `issueUrl` the "Read on pauselab.org" links are left out. A video
 * takes the cover's place, with the cover as its thumbnail unless a poster is set.
 */
export function newsletterEmail({
  subject, title = subject, bodyHtml, firstName, coverImageUrl, issueUrl, sentAt, unsubscribeUrl,
  videoUrl, videoCaption, videoPosterUrl, postalAddress,
}) {
  const hasVideo = Boolean(issueUrl && parseVideo(videoUrl));
  const greeting = firstName ? `Hey ${firstName},` : 'Hey,';
  const date = formatDate(sentAt);

  const cover = coverImageUrl
    ? `<img src="${escapeHtml(coverImageUrl)}" alt="" width="536" style="${BODY_STYLES.img}margin:0 0 36px;">`
    : '';
  const lead = hasVideo
    ? videoCard({ href: issueUrl, caption: videoCaption, image: videoPosterUrl || coverImageUrl })
    : cover;

  const content = `
              ${date ? `<p style="margin:52px 0 0;font-family:${SANS};font-size:13px;line-height:1.6;color:${C.earth};">${date}</p>` : ''}
              <h1 class="title" style="margin:${date ? '10px' : '52px'} 0 32px;font-family:${SERIF};font-size:42px;line-height:1.1;font-weight:400;letter-spacing:-0.5px;color:${C.olive};">${escapeHtml(title)}</h1>
              ${lead}
              ${paragraph(escapeHtml(greeting))}
              ${inlineBodyStyles(bodyHtml)}
              <p style="${BODY_STYLES.p}margin:36px 0 0;">Warmly,<br>Tarun</p>`;

  const closing = issueUrl ? `
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:40px;">
                <tr>
                  <td style="border:1px solid ${C.olive};border-radius:999px;">
                    <a href="${escapeHtml(issueUrl)}" style="display:inline-block;padding:12px 24px;font-family:${SANS};font-size:15px;line-height:20px;font-weight:500;color:${C.olive};text-decoration:none;">Read on pauselab.org</a>
                  </td>
                </tr>
              </table>` : '';

  const text = [
    title,
    hasVideo && [`Watch the video: ${issueUrl}`, videoCaption].filter(Boolean).join('\n'),
    greeting,
    htmlToText(bodyHtml),
    'Warmly,\nTarun',
    issueUrl && `Read on pauselab.org: ${issueUrl}`,
    `You’re getting this because you signed up or Tarun added you. Unsubscribe: ${unsubscribeUrl}`,
    String(postalAddress || '').trim(),
  ].filter(Boolean).join('\n\n');

  return {
    subject,
    html: layout({
      subject,
      preheader: excerpt(htmlToText(bodyHtml), 120),
      headerLink: issueUrl
        ? `<a href="${escapeHtml(issueUrl)}" style="color:${C.earth};text-decoration:underline;">Read online</a>`
        : '',
      content,
      closing,
      footerNote: 'You’re getting this because you signed up or Tarun added you.',
      unsubscribeUrl,
      postalAddress,
    }),
    text,
  };
}

const FIRST_POST_URL = 'https://www.pauselab.org/blog/when-$hit-hits-the-fan';

// The pop-up asks for an optional first name. Greet with the first word, or just "Hey," if it's blank.
export function greetingFirstName(name) {
  return String(name ?? '').trim().split(/\s+/)[0] || '';
}

export function welcomeGreeting(name) {
  const first = greetingFirstName(name);
  return first ? `Hey ${first},` : 'Hey,';
}

/**
 * The note a new Nuggets of Wisdom signup gets. Plain text plus a minimal HTML
 * copy, with no logo or banner. The inquire form still uses welcomeEmail.
 */
export function newsletterWelcomeEmail(firstName, unsubscribeUrl) {
  const greeting = welcomeGreeting(firstName);
  const subject = 'Welcome to Pause Lab';
  const paragraphs = [
    greeting,
    "Thanks for subscribing. Over this next year, I'll be sending out a little nugget of wisdom every week: stories from my life, and from the founders, leaders, athletes and cave divers Dr. Michael Platt and I meet while writing our book on the power of pausing.",
    `If you missed the first one, it's here: When $hit Hits the Fan (${FIRST_POST_URL})`,
    "I hope you'll enjoy following the journey. And if anything ever hits home, just hit reply. It comes straight to me.",
    'Tarun',
  ];
  const text = `${paragraphs.join('\n\n')}\n\nUnsubscribe: ${unsubscribeUrl}`;
  const htmlParagraphs = [
    `<p>${escapeHtml(greeting)}</p>`,
    `<p>Thanks for subscribing. Over this next year, I'll be sending out a little nugget of wisdom every week: stories from my life, and from the founders, leaders, athletes and cave divers Dr. Michael Platt and I meet while writing our book on the power of pausing.</p>`,
    `<p>If you missed the first one, it's here: <a href="${FIRST_POST_URL}">When $hit Hits the Fan</a></p>`,
    `<p>I hope you'll enjoy following the journey. And if anything ever hits home, just hit reply. It comes straight to me.</p>`,
    `<p>Tarun</p>`,
    `<p style="font-size:13px;color:#5c5852;"><a href="${escapeHtml(unsubscribeUrl)}" style="color:#5c5852;">Unsubscribe</a></p>`,
  ].join('\n');

  return {
    subject,
    text,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:24px;font-family:Georgia,'Times New Roman',serif;font-size:17px;line-height:1.6;color:#1c1b19;">
${htmlParagraphs}
</body>
</html>`,
  };
}

export function welcomeEmail(firstName, interests = [], unsubscribeUrl) {
  const parts = [
    firstName ? `Hey ${escapeHtml(firstName)},` : 'Hey there,',
    'Thanks for joining the Pause movement.',
    'You’re on the newsletter! Expect insights from neuroscience, stories from the leaders we train, and updates as the book gets closer.',
  ];

  const hasOrg = interests.includes('org');
  const hasAmbassador = interests.includes('ambassador');
  if (hasOrg && hasAmbassador) {
    parts.push('We’d love to bring Pause to your org. What did you have in mind? Reply and let us know. We’ll also get you plugged into our ambassador community. Lots to come.');
  } else if (hasOrg) {
    parts.push('We’d love to bring Pause to your org. What did you have in mind? Reply and let us know. Whether it’s a workshop, a lunch-and-learn, or something else entirely, we’ll make it happen.');
  } else if (hasAmbassador) {
    parts.push('We’re excited you want to be a Pause Ambassador. We’re building something special with our ambassador community and we’ll be in touch soon.');
  }
  if (interests.includes('whatsapp')) {
    parts.push(`Here’s the link to join our WhatsApp group: ${link('https://chat.whatsapp.com/LQLjDYQ6CgsA1adf0zTPM3', 'Join the Pause WhatsApp Group')}`);
  }
  parts.push('Feel free to reply to this email anytime, it comes straight to us. We’d love to hear what’s on your mind.');
  parts.push(`Warmly,<br>Tarun &amp; Michael`);

  const subject = 'Welcome to the Pause movement';
  const body = parts.map(paragraph).join('\n              ');

  return {
    subject,
    html: layout({
      subject,
      preheader: 'You’re on the Pause Lab newsletter.',
      content: `<div style="margin-top:52px;">${body}</div>`,
      footerNote: 'You’re getting this because you signed up at pauselab.org.',
      unsubscribeUrl,
    }),
    text: `${htmlToText(body)}\n\nUnsubscribe: ${unsubscribeUrl}`,
  };
}
