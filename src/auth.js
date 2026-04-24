/* ============================================
   STORYFORGE — BYOP AUTHENTICATION
   ============================================ */

import { CONFIG } from './config.js';
import { showToast } from './components/toast.js';

const AUTH_STORAGE_KEY = 'storyforge_api_key';
const USER_STORAGE_KEY = 'storyforge_user';

/**
 * Initiate BYOP login — redirects to Pollinations authorize page.
 */
export function initiateLogin() {
  const params = new URLSearchParams({
    redirect_uri: window.location.origin + window.location.pathname,
    models: CONFIG.ALLOWED_MODELS,
    expiry: String(CONFIG.KEY_EXPIRY_DAYS),
    budget: String(CONFIG.BUDGET),
  });

  // Only include client_id if an app key is configured
  if (CONFIG.APP_KEY) {
    params.set('client_id', CONFIG.APP_KEY);
  }

  window.location.href = `${CONFIG.AUTH_URL}?${params}`;
}

/**
 * Handle the redirect callback — parse the API key from the URL fragment.
 * Returns true if a key was found and stored.
 */
export function handleCallback() {
  const hash = window.location.hash;
  if (!hash || hash.length < 2) return false;

  const params = new URLSearchParams(hash.slice(1));

  // Check for errors
  const error = params.get('error');
  if (error) {
    showToast('Authorization Denied', 'You denied the authorization request.', 'error');
    clearHash();
    return false;
  }

  const apiKey = params.get('api_key');
  if (apiKey) {
    setApiKey(apiKey);
    clearHash();
    showToast('Connected!', 'Your Pollinations account is linked.', 'success');
    fetchAndStoreUser(apiKey);
    return true;
  }

  return false;
}

/**
 * Clear the URL hash without triggering a page reload.
 */
function clearHash() {
  history.replaceState(null, '', window.location.pathname + window.location.search);
}

/**
 * Fetch user info from Pollinations and store it.
 */
async function fetchAndStoreUser(apiKey) {
  try {
    const res = await fetch(CONFIG.USERINFO_URL, {
      headers: { 'Authorization': `Bearer ${apiKey}` },
    });
    if (res.ok) {
      const user = await res.json();
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      // Dispatch event so navbar updates
      window.dispatchEvent(new CustomEvent('storyforge:authchange'));
    }
  } catch {
    // Non-critical — user info is optional
  }
}

// --- Storage helpers ---

export function getApiKey() {
  return localStorage.getItem(AUTH_STORAGE_KEY);
}

export function setApiKey(key) {
  localStorage.setItem(AUTH_STORAGE_KEY, key);
  window.dispatchEvent(new CustomEvent('storyforge:authchange'));
}

export function clearApiKey() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent('storyforge:authchange'));
  showToast('Disconnected', 'Your Pollinations account has been unlinked.', 'info');
}

export function isAuthenticated() {
  return !!getApiKey();
}

export function getUser() {
  try {
    const data = localStorage.getItem(USER_STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}
