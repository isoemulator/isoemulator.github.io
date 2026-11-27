const STORAGE_KEY = 'iso-file-url-viewer.recent.v1';
const MAX_RECENT_URLS = 5;

export function formatDisplayURL(value) {
  try {
    const url = new URL(value);
    return `${url.hostname}${url.pathname === '/' ? '' : url.pathname}${url.search}`;
  } catch {
    return value;
  }
}

export function getRecentURLs() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((value) => typeof value === 'string').slice(0, MAX_RECENT_URLS);
  } catch {
    return [];
  }
}

export function saveRecentURL(value) {
  const recent = [value, ...getRecentURLs().filter((saved) => saved !== value)].slice(0, MAX_RECENT_URLS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recent));
  } catch {
    // Private browsing or a full storage quota should not prevent loading a URL.
  }
}

export function clearRecentURLs() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors; history is only a convenience.
  }
}
