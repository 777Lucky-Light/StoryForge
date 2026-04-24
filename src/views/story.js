/* ============================================
   STORYFORGE — STORY DISPLAY VIEW
   ============================================ */

import { getCurrentStory, getStory, saveStory, readingTime } from '../storage.js';
import { showToast } from '../components/toast.js';
import { navigate, getHashParams } from '../router.js';
import { isAuthenticated, initiateLogin, clearApiKey, getUser } from '../auth.js';

export function storyView() {
  const params = getHashParams();
  const story = params.id ? getStory(params.id) : getCurrentStory();

  if (!story) {
    return {
      html: `
        ${renderNavbar()}
        <div class="empty-state" style="padding-top: 200px;">
          <div class="empty-state__icon">📖</div>
          <h2 class="empty-state__title">No Story Found</h2>
          <p class="empty-state__text">The story you're looking for doesn't exist or has been cleared.</p>
          <button class="btn btn--primary" id="go-home">Create a New Story</button>
        </div>
      `,
      mount() {
        document.getElementById('go-home')?.addEventListener('click', () => navigate('/'));
        document.getElementById('nav-home')?.addEventListener('click', () => navigate('/'));
        document.getElementById('nav-gallery')?.addEventListener('click', () => navigate('/gallery'));
      },
    };
  }

  const genreClass = (story.genre || 'fantasy').toLowerCase();
  const wordCount = story.wordCount || 0;
  const readTime = readingTime(wordCount);

  const html = `
    ${renderNavbar()}

    <div class="story-viewer">
      <!-- Cover Hero -->
      <div class="cover-hero">
        <div class="cover-hero__art-wrapper">
          ${story.coverUrl
            ? `<img class="cover-hero__art" src="${story.coverUrl}" alt="Cover art for ${story.title}" loading="eager">`
            : `<div class="cover-hero__art" style="background: linear-gradient(135deg, var(--color-bg-tertiary), var(--color-bg-secondary)); display: flex; align-items: center; justify-content: center; font-size: 4rem; opacity: 0.3;">📚</div>`
          }
        </div>
        <div class="cover-hero__info">
          <span class="badge badge--${genreClass} cover-hero__genre">${story.genre || 'Story'}</span>
          <h1 class="cover-hero__title">${escapeHtml(story.title)}</h1>
          ${story.synopsis ? `<p class="cover-hero__synopsis">${escapeHtml(story.synopsis)}</p>` : ''}
          <div class="cover-hero__meta">
            <div class="cover-hero__meta-item">
              📝 <span>${wordCount.toLocaleString()} words</span>
            </div>
            <div class="cover-hero__meta-item">
              ⏱️ <span>${readTime} read</span>
            </div>
            <div class="cover-hero__meta-item">
              📖 <span>${story.chapters?.length || 0} chapters</span>
            </div>
          </div>
          <div class="cover-hero__actions">
            ${!story.id ? `<button class="btn btn--primary" id="save-btn">💾 Save to Gallery</button>` : ''}
            ${story.coverUrl ? `<button class="btn btn--secondary" id="download-cover-btn">🖼️ Download Cover</button>` : ''}
            <button class="btn btn--secondary" id="copy-btn">📋 Copy Text</button>
            <button class="btn btn--ghost" id="new-story-btn">✦ New Story</button>
          </div>
        </div>
      </div>

      <!-- Chapters -->
      <div class="story-content">
        ${(story.chapters || []).map((ch, i) => `
          <div class="chapter" style="animation-delay: ${(i + 1) * 100}ms">
            <div class="chapter__number">Chapter ${i + 1}</div>
            <h2 class="chapter__title">${escapeHtml(ch.title)}</h2>
            <div class="chapter__text">${formatStoryText(ch.content)}</div>
          </div>
          ${i < (story.chapters.length - 1) ? '<div class="chapter__divider">✦</div>' : ''}
        `).join('')}
      </div>

      <!-- Footer -->
      <div class="story-footer">
        <p class="story-footer__text">— The End —</p>
        <div class="story-footer__actions">
          ${!story.id ? `<button class="btn btn--primary" id="save-btn-footer">💾 Save to Gallery</button>` : ''}
          <button class="btn btn--secondary" id="new-story-footer">✦ Create Another Story</button>
          <button class="btn btn--ghost" id="gallery-footer">📚 View Gallery</button>
        </div>
      </div>
    </div>
  `;

  return {
    html,
    mount() {
      // Nav
      document.getElementById('nav-home')?.addEventListener('click', () => navigate('/'));
      document.getElementById('nav-gallery')?.addEventListener('click', () => navigate('/gallery'));
      document.getElementById('nav-connect-btn')?.addEventListener('click', initiateLogin);
      document.getElementById('nav-disconnect-btn')?.addEventListener('click', clearApiKey);

      // Save
      const handleSave = () => {
        const id = saveStory(story, story.coverUrl);
        showToast('Saved!', 'Your story has been added to the gallery.', 'success');
        // Update URL to include the saved ID
        navigate(`/story?id=${id}`);
      };
      document.getElementById('save-btn')?.addEventListener('click', handleSave);
      document.getElementById('save-btn-footer')?.addEventListener('click', handleSave);

      // Download cover
      document.getElementById('download-cover-btn')?.addEventListener('click', async () => {
        try {
          const res = await fetch(story.coverUrl);
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${story.title.replace(/[^a-z0-9]/gi, '_')}_cover.jpg`;
          a.click();
          URL.revokeObjectURL(url);
          showToast('Downloaded!', 'Cover art saved to your device.', 'success');
        } catch {
          showToast('Download Failed', 'Could not download the cover art.', 'error');
        }
      });

      // Copy text
      document.getElementById('copy-btn')?.addEventListener('click', () => {
        const text = (story.chapters || [])
          .map((ch, i) => `Chapter ${i + 1}: ${ch.title}\n\n${ch.content}`)
          .join('\n\n---\n\n');
        const fullText = `${story.title}\n\n${story.synopsis || ''}\n\n${text}`;
        navigator.clipboard.writeText(fullText).then(() => {
          showToast('Copied!', 'Story text copied to clipboard.', 'success');
        }).catch(() => {
          showToast('Copy Failed', 'Could not copy to clipboard.', 'error');
        });
      });

      // New story
      document.getElementById('new-story-btn')?.addEventListener('click', () => navigate('/'));
      document.getElementById('new-story-footer')?.addEventListener('click', () => navigate('/'));

      // Gallery
      document.getElementById('gallery-footer')?.addEventListener('click', () => navigate('/gallery'));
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
        <button class="navbar__link" id="nav-gallery">Gallery</button>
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

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatStoryText(text) {
  if (!text) return '';
  // Split by double newlines into paragraphs, escape HTML
  return text
    .split(/\n\n+/)
    .map(p => `<p>${escapeHtml(p.trim())}</p>`)
    .join('');
}
