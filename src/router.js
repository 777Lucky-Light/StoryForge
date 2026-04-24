/* ============================================
   STORYFORGE — SPA ROUTER
   ============================================ */

const routes = {};
let currentCleanup = null;

/**
 * Register a route handler.
 * @param {string} path - Hash path (e.g., '/', '/story', '/gallery')
 * @param {Function} handler - Async function(params) that returns { html, mount?, cleanup? }
 */
export function route(path, handler) {
  routes[path] = handler;
}

/**
 * Navigate to a hash route.
 */
export function navigate(path) {
  window.location.hash = `#${path}`;
}

/**
 * Get the current route path.
 */
function getCurrentPath() {
  const hash = window.location.hash.slice(1) || '/';
  // Remove query params from hash
  return hash.split('?')[0];
}

/**
 * Parse query params from hash.
 */
export function getHashParams() {
  const hash = window.location.hash.slice(1) || '';
  const qIndex = hash.indexOf('?');
  if (qIndex === -1) return {};
  const params = new URLSearchParams(hash.slice(qIndex + 1));
  return Object.fromEntries(params.entries());
}

/**
 * Initialize the router.
 */
export function initRouter() {
  const handleRoute = async () => {
    const path = getCurrentPath();
    const handler = routes[path] || routes['/'];

    if (!handler) return;

    // Cleanup previous view
    if (currentCleanup) {
      currentCleanup();
      currentCleanup = null;
    }

    const app = document.getElementById('app');
    
    try {
      const result = await handler();
      
      // Use scrollable container approach
      app.innerHTML = result.html;

      // Run mount callback for JS initialization
      if (result.mount) {
        result.mount();
      }

      // Store cleanup
      if (result.cleanup) {
        currentCleanup = result.cleanup;
      }

      // Scroll to top
      window.scrollTo(0, 0);
    } catch (err) {
      console.error('Route error:', err);
      app.innerHTML = `
        <div class="section" style="text-align: center; padding-top: 200px;">
          <h2>Something went wrong</h2>
          <p style="color: var(--color-text-secondary); margin-top: 1rem;">${err.message}</p>
          <button class="btn btn--primary" style="margin-top: 2rem;" onclick="location.hash='#/'">Go Home</button>
        </div>
      `;
    }
  };

  window.addEventListener('hashchange', handleRoute);
  // Initial route
  handleRoute();
}
