/* ============================================
   STORYFORGE — GALLERY VIEW
   ============================================ */

import { getStories, deleteStory, readingTime } from '../storage.js';
import { showToast } from '../components/toast.js';
import { navigate } from '../router.js';
import { isAuthenticated, initiateLogin, clearApiKey, getUser } from '../auth.js';

export function galleryView() {
  const stories = getStories();

  const html = `
    ${renderNavbar()}

    <main>
      <section class="hero" style="padding-bottom: var(--space-lg);">
        <h1 class="hero__title animate-fade-in-up" style="font-size: clamp(var(--text-2xl), 4vw, var(--text-4xl));">Your Story Gallery</h1>
        ${stories.length > 0 ? `
          <p class="hero__subtitle animate-fade-in-up delay-1" style="margin-bottom: var(--space-lg);">
            You've crafted ${stories.length} ${stories.length === 1 ? 'story' : 'stories'} so far. Keep creating!
          </p>
          <button class="btn btn--primary animate-fade-in-up delay-2" id="create-new">✦ Create a New Story</button>
        ` : ''}
      </section>

      <section class="section">
        ${stories.length > 0
          ? `<div class="gallery-grid">
              ${stories.map((s, i) => renderGalleryCard(s, i)).join('')}
            </div>`
          : renderEmptyState()
        }
      </section>
    </main>
  `;

  return {
    html,
    mount() {
      // Nav
      document.getElementById('nav-home')?.addEventListener('click', () => navigate('/'));
      document.getElementById('nav-gallery')?.addEventListener('click', () => navigate('/gallery'));
      document.getElementById('nav-connect-btn')?.addEventListener('click', initiateLogin);
      document.getElementById('nav-disconnect-btn')?.addEventListener('click', clearApiKey);

      // Create new
      document.getElementById('create-new')?.addEventListener('click', () => navigate('/'));
      document.getElementById('empty-create')?.addEventListener('click', () => navigate('/'));

      // Story cards
      document.querySelectorAll('.gallery-card').forEach(card => {
        card.addEventListener('click', (e) => {
          // Don't navigate if clicking a delete button
          if (e.target.closest('.gallery-card__delete')) return;
          navigate(`/story?id=${card.dataset.id}`);
        });
      });

      // Delete buttons
      document.querySelectorAll('.gallery-card__delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.dataset.id;
          if (confirm('Delete this story? This cannot be undone.')) {
            deleteStory(id);
            showToast('Deleted', 'Story removed from your gallery.', 'info');
            // Re-render
            navigate('/gallery');
          }
        });
      });
    },
  };
}

function renderNavbar() {
  const authenticated = isAuthenticated();
  const user = getUser();
  return `
    <nav class="navbar">
      <div class="navbar__brand" id="nav-home" style="cursor:pointer">
        <span class="navbar__brand-icon">✦</span>
        StoryForge
      </div>
      <div class="navbar__nav">
        <button class="navbar__link active" id="nav-gallery">Gallery</button>
        ${authenticated ? `
          <div class="navbar__user">
            ${user?.picture ? `<img class="navbar__avatar" src="${user.picture}" alt="">` : ''}
            <span class="navbar__username">${user?.preferred_username || user?.name || 'Connected'}</span>
            <button class="btn btn--ghost btn--sm" id="nav-disconnect-btn">Disconnect</button>
          </div>
        ` : `
          <button class="btn btn--secondary btn--sm" id="nav-connect-btn">🔑 Connect</button>
        `}
      </div>
    </nav>
  `;
}

function renderGalleryCard(story, index) {
  const genreClass = (story.genre || 'fantasy').toLowerCase();
  const date = new Date(story.createdAt).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
  const readTime = readingTime(story.wordCount || 0);

  return `
    <div class="gallery-card card--interactive" data-id="${story.id}" style="animation-delay: ${index * 80}ms">
      ${story.coverUrl
        ? `<img class="gallery-card__cover" src="${story.coverUrl}" alt="${story.title}" loading="lazy">`
        : `<div class="gallery-card__cover-placeholder">📚</div>`
      }
      <div class="gallery-card__body">
        <span class="badge badge--${genreClass} gallery-card__genre">${story.genre || 'Story'}</span>
        <h3 class="gallery-card__title">${escapeHtml(story.title)}</h3>
        <div class="gallery-card__meta">
          <span>📝 ${(story.wordCount || 0).toLocaleString()} words</span>
          <span>⏱️ ${readTime}</span>
          <span>📅 ${date}</span>
        </div>
      </div>
      <button class="btn btn--danger btn--sm gallery-card__delete" data-id="${story.id}" title="Delete story">
        🗑️
      </button>
    </div>
  `;
}

function renderEmptyState() {
  return `
    <div class="empty-state">
      <div class="empty-state__icon">📚</div>
      <h3 class="empty-state__title">No stories yet</h3>
      <p class="empty-state__text">
        Your gallery is waiting for its first masterpiece. Create a story and save it here!
      </p>
      <button class="btn btn--primary" id="empty-create">✦ Create Your First Story</button>
    </div>
  `;
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
