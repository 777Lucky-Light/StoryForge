/* ============================================
   STORYFORGE — TOAST NOTIFICATIONS
   ============================================ */

let container = null;

function ensureContainer() {
  if (!container || !container.isConnected) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  return container;
}

const ICONS = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
};

/**
 * Show a toast notification.
 * @param {string} title
 * @param {string} message
 * @param {'success'|'error'|'warning'|'info'} type
 * @param {number} duration - ms before auto-dismiss (default 4000)
 */
export function showToast(title, message, type = 'info', duration = 4000) {
  const wrap = ensureContainer();

  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.innerHTML = `
    <span class="toast__icon">${ICONS[type]}</span>
    <div class="toast__content">
      <div class="toast__title">${title}</div>
      <div class="toast__message">${message}</div>
    </div>
    <button class="toast__close" aria-label="Dismiss">×</button>
  `;

  const dismiss = () => {
    el.classList.add('toast--exiting');
    setTimeout(() => el.remove(), 300);
  };

  el.querySelector('.toast__close').addEventListener('click', dismiss);

  wrap.appendChild(el);

  if (duration > 0) {
    setTimeout(dismiss, duration);
  }
}
