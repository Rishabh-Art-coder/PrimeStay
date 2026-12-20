const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);
}

const BLOCKED_HOSTS = /^(localhost|127\.|0\.|10\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.|::1|\[::1\]|.*\.local$|.*\.internal$)/i;

export function getSafeUrl(url, fallback = '') {
  if (typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 2048) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      !parsed.username &&
      !parsed.password &&
      parsed.hostname.includes('.') &&
      !BLOCKED_HOSTS.test(parsed.hostname)
    ) {
      return parsed.href;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function isValidHttpUrl(url) {
  return Boolean(getSafeUrl(url, ''));
}
