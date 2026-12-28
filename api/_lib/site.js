export const SITE_URL = (process.env.SITE_URL || 'https://www.pauselab.org').replace(/\/+$/, '');

export const issueUrl = (slug) => `${SITE_URL}/newsletter/${encodeURIComponent(slug)}`;

export const unsubscribeUrl = (token) => `${SITE_URL}/api/unsubscribe?token=${encodeURIComponent(token)}`;

// List-Unsubscribe-Post lets Gmail and Yahoo offer one-click unsubscribe (RFC 8058).
export const unsubscribeHeaders = (url) => ({
  'List-Unsubscribe': `<${url}>`,
  'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
});
