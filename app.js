import { createISOEmulatorViewer } from './isoemulator.js';
import { formatDisplayURL, getRecentURLs, saveRecentURL, clearRecentURLs } from './script.js';

const form = document.querySelector('#url-form');
const input = document.querySelector('#iso-url');
const error = document.querySelector('#url-error');
const recentList = document.querySelector('#recent-list');
const emptyHistory = document.querySelector('#empty-history');
const clearButton = document.querySelector('#clear-history');
const viewerStatus = document.querySelector('#viewer-status');
const currentURL = document.querySelector('#current-url');
const viewerPanel = document.querySelector('.viewer-panel');
const reloadButton = document.querySelector('#reload-viewer');
const openNewTab = document.querySelector('#open-new-tab');

const viewer = createISOEmulatorViewer({
  frame: document.querySelector('#iso-frame'),
  placeholder: document.querySelector('#viewer-placeholder'),
  onStateChange(state, url) {
    viewerPanel.classList.toggle('is-loading', state === 'loading');
    viewerPanel.classList.toggle('is-loaded', state === 'loaded');
    viewerPanel.classList.toggle('is-error', state === 'error');
    viewerStatus.textContent = ({ loading: 'Loading', loaded: 'Loaded', error: 'Could not load', ready: 'Ready' })[state] || 'Ready';
    currentURL.textContent = url ? formatDisplayURL(url) : 'No URL loaded';
    currentURL.title = url || '';
    reloadButton.disabled = !url;
    openNewTab.classList.toggle('disabled', !url);
    openNewTab.setAttribute('aria-disabled', String(!url));
    openNewTab.href = url || '#';
  }
});

function showError(message = '') {
  error.textContent = message;
  error.hidden = !message;
  input.setAttribute('aria-invalid', String(Boolean(message)));
}

function renderRecentURLs() {
  const urls = getRecentURLs();
  recentList.replaceChildren();
  emptyHistory.hidden = urls.length > 0;
  clearButton.hidden = urls.length === 0;

  for (const url of urls) {
    const item = document.createElement('li');
    item.className = 'recent-item';
    const button = document.createElement('button');
    button.className = 'recent-link';
    button.type = 'button';
    button.textContent = formatDisplayURL(url);
    button.title = url;
    button.setAttribute('aria-label', `Load ${url}`);
    button.addEventListener('click', () => loadURL(url));
    item.append(button);
    recentList.append(item);
  }
}

function loadURL(rawURL) {
  showError();
  try {
    const url = viewer.load(rawURL);
    input.value = url;
    saveRecentURL(url);
    renderRecentURLs();
  } catch (reason) {
    showError(reason.message || 'Enter a valid HTTP or HTTPS URL.');
    input.focus();
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  loadURL(input.value);
});
input.addEventListener('input', () => {
  if (!error.hidden) showError();
});
reloadButton.addEventListener('click', () => viewer.reload());
clearButton.addEventListener('click', () => {
  clearRecentURLs();
  renderRecentURLs();
});

renderRecentURLs();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./serviceWorker.js').catch(() => {
      // The viewer works normally if offline support is unavailable.
    });
  });
}
