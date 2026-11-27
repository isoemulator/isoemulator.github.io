const HTTP_PROTOCOLS = new Set(['http:', 'https:']);

export function normalizeISOURL(value) {
  const text = String(value ?? '').trim();
  if (!text) throw new TypeError('Enter an ISO file URL or emulator page URL.');

  let url;
  try {
    url = new URL(text);
  } catch {
    throw new TypeError('Enter a complete URL, such as https://example.com/emulator.');
  }

  if (!HTTP_PROTOCOLS.has(url.protocol)) {
    throw new TypeError('For your safety, only HTTP and HTTPS URLs can be opened.');
  }
  if (!url.hostname) throw new TypeError('The URL must include a website host name.');
  return url.href;
}

export function createISOEmulatorViewer({ frame, placeholder, onStateChange = () => {} }) {
  let currentURL = '';

  frame.addEventListener('load', () => {
    if (currentURL) onStateChange('loaded', currentURL);
  });

  return {
    load(value) {
      const url = normalizeISOURL(value);
      currentURL = url;
      frame.hidden = false;
      if (placeholder) placeholder.hidden = true;
      onStateChange('loading', currentURL);
      frame.src = currentURL;
      return currentURL;
    },
    reload() {
      if (!currentURL) return;
      onStateChange('loading', currentURL);
      try {
        frame.contentWindow.location.reload();
      } catch {
        // Navigating the iframe to its current URL also works across origins.
        frame.src = currentURL;
      }
    },
    get currentURL() {
      return currentURL;
    }
  };
}
