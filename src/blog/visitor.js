const KEY = "pause-visitor";

function randomId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `v${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

export function visitorId() {
  try {
    let id = localStorage.getItem(KEY);
    if (!id || !/^[A-Za-z0-9_-]{8,80}$/.test(id)) {
      id = randomId();
      localStorage.setItem(KEY, id);
    }
    document.cookie = `pause_visitor=${encodeURIComponent(id)}; Path=/; Max-Age=31536000; SameSite=Lax`;
    return id;
  } catch {
    return "";
  }
}

export function likesHeaders() {
  const id = visitorId();
  return id ? { "x-pause-visitor": id } : {};
}

export function slugFromHref(href) {
  const path = String(href || "");
  const match = /^\/blog\/(.+)$/.exec(path);
  if (!match) return "";
  try { return decodeURIComponent(match[1]); } catch { return match[1]; }
}
