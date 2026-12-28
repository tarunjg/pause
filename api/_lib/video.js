// Recognizes the video links an issue can carry. The admin composer imports this in
// the browser, so keep it free of Node imports.

const YOUTUBE_HOSTS = ['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'];
const FILE_TYPES = { mp4: 'video/mp4', webm: 'video/webm' };

export const VIDEO_HELP = 'Use a YouTube, Vimeo or Loom link, or an https link to an MP4 or WebM file.';

function youtube(url, host, path) {
  const id = host === 'youtu.be'
    ? path[0]
    : ['embed', 'shorts', 'live', 'v'].includes(path[0]) ? path[1] : url.searchParams.get('v');
  if (!/^[\w-]{11}$/.test(id || '')) return null;
  const start = /^(\d+)s?$/.exec(url.searchParams.get('t') || url.searchParams.get('start') || '');
  return {
    provider: 'YouTube',
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1${start ? `&start=${start[1]}` : ''}`,
    portrait: path[0] === 'shorts',
  };
}

function vimeo(url, path) {
  const at = path.findIndex((part) => /^\d+$/.test(part));
  if (at === -1) return null;
  // Unlisted videos only play with their hash, as /123/abc or ?h=abc.
  const hash = [url.searchParams.get('h'), path[at + 1]].find((part) => /^[0-9a-f]{6,}$/i.test(part || ''));
  return {
    provider: 'Vimeo',
    embedUrl: `https://player.vimeo.com/video/${path[at]}?dnt=1${hash ? `&h=${hash}` : ''}`,
  };
}

function loom(path) {
  const id = ['share', 'embed'].includes(path[0]) ? path[1] : null;
  return /^[0-9a-f]{32}$/i.test(id || '')
    ? { provider: 'Loom', embedUrl: `https://www.loom.com/embed/${id}` }
    : null;
}

/** Returns { provider, embedUrl, portrait? }, { provider: 'File', src, type }, or null. */
export function parseVideo(value) {
  let url;
  try { url = new URL(String(value ?? '').trim()); } catch { return null; }
  if (url.protocol !== 'https:') return null;

  const host = url.hostname.replace(/^www\./, '');
  const path = url.pathname.split('/').filter(Boolean);
  if (host === 'youtu.be' || YOUTUBE_HOSTS.includes(host)) return youtube(url, host, path);
  if (host === 'vimeo.com' || host === 'player.vimeo.com') return vimeo(url, path);
  if (host === 'loom.com') return loom(path);

  const type = FILE_TYPES[/\.(\w+)$/.exec(url.pathname)?.[1].toLowerCase()];
  return type ? { provider: 'File', src: url.href, type } : null;
}

const VIDEO_FIELDS = ['video_url', 'video_caption', 'video_poster_url'];

/** Picks the video fields out of a save request, trimmed, with blanks as null. */
export function videoUpdates(body) {
  const updates = {};
  for (const key of VIDEO_FIELDS) {
    if (body?.[key] !== undefined) updates[key] = String(body[key] ?? '').trim() || null;
  }
  const error = updates.video_url && !parseVideo(updates.video_url)
    ? `That video link won’t play. ${VIDEO_HELP}`
    : null;
  return { updates, error };
}
