/* ============================================
   STORYFORGE — MAIN ENTRY POINT
   ============================================ */

// Import styles
import './styles/variables.css';
import './styles/base.css';
import './styles/components.css';
import './styles/story.css';

// Import modules
import { handleCallback } from './auth.js';
import { route, initRouter } from './router.js';
import { homeView } from './views/home.js';
import { storyView } from './views/story.js';
import { galleryView } from './views/gallery.js';

// Check for auth callback BEFORE initializing the router
// This handles the redirect from Pollinations after authorization
handleCallback();

// Register routes
route('/', homeView);
route('/story', storyView);
route('/gallery', galleryView);

// Initialize the router
initRouter();

// Listen for auth changes to re-render
window.addEventListener('storyforge:authchange', () => {
  // Re-evaluate current route to update navbar state
  const event = new HashChangeEvent('hashchange');
  window.dispatchEvent(event);
});

// Log startup
console.log(
  '%c✦ StoryForge %cPowered by Pollinations AI',
  'color: #a78bfa; font-size: 16px; font-weight: bold;',
  'color: #6b6188; font-size: 12px;'
);
