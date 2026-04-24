/* ============================================
   STORYFORGE — LOADING OVERLAY
   ============================================ */

import { LOADING_MESSAGES } from '../config.js';

let overlayEl = null;
let messageInterval = null;
let progressValue = 0;

/**
 * Show the loading overlay with animated messages.
 */
export function showLoader() {
  hideLoader(); // Clear any existing

  progressValue = 0;
  let messageIndex = 0;

  overlayEl = document.createElement('div');
  overlayEl.className = 'loading-overlay';
  overlayEl.innerHTML = `
    <div class="loading-overlay__quill">✦</div>
    <div class="loading-overlay__status">${LOADING_MESSAGES[0].text}</div>
    <div class="loading-overlay__substatus">${LOADING_MESSAGES[0].sub}</div>
    <div class="loading-overlay__progress">
      <div class="loading-overlay__progress-bar" style="width: 0%"></div>
    </div>
  `;

  document.body.appendChild(overlayEl);

  // Cycle through messages
  messageInterval = setInterval(() => {
    messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
    const msg = LOADING_MESSAGES[messageIndex];

    const statusEl = overlayEl.querySelector('.loading-overlay__status');
    const subEl = overlayEl.querySelector('.loading-overlay__substatus');
    if (statusEl) statusEl.textContent = msg.text;
    if (subEl) subEl.textContent = msg.sub;
  }, 3500);

  // Fake progress that slows down as it approaches 90%
  const progressInterval = setInterval(() => {
    if (progressValue < 90) {
      progressValue += Math.random() * (90 - progressValue) * 0.08;
      updateProgress(progressValue);
    }
  }, 500);

  overlayEl._progressInterval = progressInterval;
}

/**
 * Update the progress bar to a specific value.
 */
function updateProgress(value) {
  if (!overlayEl) return;
  const bar = overlayEl.querySelector('.loading-overlay__progress-bar');
  if (bar) bar.style.width = `${Math.min(value, 100)}%`;
}

/**
 * Set the loader status message manually.
 */
export function setLoaderStatus(text, sub = '') {
  if (!overlayEl) return;
  const statusEl = overlayEl.querySelector('.loading-overlay__status');
  const subEl = overlayEl.querySelector('.loading-overlay__substatus');
  if (statusEl) statusEl.textContent = text;
  if (subEl) subEl.textContent = sub;
}

/**
 * Complete the loader (fill progress to 100%) and then hide.
 */
export function completeLoader() {
  updateProgress(100);
  setTimeout(hideLoader, 600);
}

/**
 * Hide the loading overlay.
 */
export function hideLoader() {
  if (messageInterval) {
    clearInterval(messageInterval);
    messageInterval = null;
  }
  if (overlayEl) {
    if (overlayEl._progressInterval) {
      clearInterval(overlayEl._progressInterval);
    }
    overlayEl.remove();
    overlayEl = null;
  }
  progressValue = 0;
}
