// Sample content for local previews only. None of this is published.
export const SAMPLE_BODY = `
<p>Last Tuesday I walked into a one-on-one already late, still answering a message in my head. My teammate asked if everything was okay. I said yes. She waited. I had not taken a breath since the elevator.</p>
<h2>The alarm is faster than the decision</h2>
<p>Under pressure, the brain’s threat response takes over before our thinking does. It narrows attention and shortens patience. A slow exhale is one way back. In a <a href="https://doi.org/10.1016/j.xcrm.2022.100895">2023 study by Balban and colleagues</a>, five minutes of structured breathing a day was enough to slow breathing and improve mood.</p>
<blockquote><p>A pause can give the present more of a say.</p></blockquote>
<p>Three ways I am trying it this week:</p>
<ul><li><p>One long exhale before I join a call.</p></li><li><p>A closed laptop for the first two minutes of every one-on-one.</p></li><li><p>One question before my first opinion.</p></li></ul>
<h3>What changed</h3>
<p>I went back to that conversation on Thursday and started with a breath. We finished ten minutes early, and she told me the thing she had come to say on Tuesday.</p>`;

const text = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const issue = (slug, title, sent_at, cover_image_url, body_html = SAMPLE_BODY) => ({
  slug, title, sent_at, cover_image_url, body_html, body_text: text(body_html), status: 'sent',
});

// The video is Blender's openly licensed Big Buck Bunny, standing in for a reflection.
export const SAMPLE_VIDEO_ISSUE = {
  ...issue('one-minute-to-arrive', 'One minute to arrive', '2026-12-22T15:00:00Z', '/art/ink/pause-breath.jpg', '<p>I recorded this one instead of writing it. It is the minute I take in the car before I walk into the office.</p><p>Try it once this week, before a meeting you already know will be hard.</p>'),
  video_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  video_caption: 'One minute, recorded in the car before work.',
};

export const SAMPLE_ISSUES = [
  issue('the-breath-before-the-meeting', 'The breath before the meeting', '2026-12-15T15:00:00Z', '/art/ink/lead-yourself.jpg'),
  issue('why-your-team-mirrors-your-stress', 'Why your team mirrors your stress', '2026-11-17T15:00:00Z', '/art/ink/lead-others.jpg', '<p>I was tense in a planning meeting and said nothing about it. By the end, everyone else was tense too. Michael would call that a very ordinary piece of neuroscience: people in a conversation fall into step with each other, for better and for worse.</p>'),
  issue('the-five-minutes-before-slack', 'The five minutes before Slack', '2026-10-20T15:00:00Z', '/art/ink/lead-change.jpg', '<p>For a month I left my phone in the kitchen overnight. The first morning I walked to it four times without meaning to. This is about what those five minutes felt like, and what I do with them now.</p>'),
];
