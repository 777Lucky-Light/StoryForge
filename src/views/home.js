/* ============================================
   STORYFORGE — HOME / CREATE VIEW
   ============================================ */

import { GENRES, MOODS } from '../config.js';
import { isAuthenticated, initiateLogin, clearApiKey, getUser } from '../auth.js';
import { generateStory, preloadCoverArt } from '../api.js';
import { showToast } from '../components/toast.js';
import { showLoader, setLoaderStatus, completeLoader, hideLoader } from '../components/loader.js';
import { saveStory } from '../storage.js';
import { navigate } from '../router.js';

export function homeView() {
  const user = getUser();
  const authenticated = isAuthenticated();

  const html = `
    ${renderNavbar(authenticated, user)}

    <main>
      <section class="hero">
        <div class="animate-fade-in-up">
          <span class="hero__badge">✦ Powered by Pollinations AI</span>
        </div>
        <h1 class="hero__title animate-fade-in-up delay-1">Forge Your Story</h1>
        <p class="hero__subtitle animate-fade-in-up delay-2">
          Craft immersive short stories with AI-generated cover art. 
          Choose a genre, set the mood, and watch your imagination come to life.
        </p>
      </section>

      ${authenticated ? renderCreateForm() : renderLockedForm()}
    </main>
  `;

  return {
    html,
    mount() {
      // Auth button handlers
      document.getElementById('nav-connect-btn')?.addEventListener('click', initiateLogin);
      document.getElementById('nav-disconnect-btn')?.addEventListener('click', clearApiKey);
      document.getElementById('locked-connect-btn')?.addEventListener('click', initiateLogin);

      // Nav links
      document.getElementById('nav-gallery')?.addEventListener('click', () => navigate('/gallery'));
      document.getElementById('nav-home')?.addEventListener('click', () => navigate('/'));

      if (!authenticated) return;

      // Genre selection
      let selectedGenre = null;
      const genreCards = document.querySelectorAll('.genre-card');
      genreCards.forEach(card => {
        card.addEventListener('click', () => {
          genreCards.forEach(c => c.classList.remove('selected'));
          card.classList.add('selected');
          selectedGenre = card.dataset.genre;
        });
      });

      // Mood slider
      const moodSlider = document.getElementById('mood-slider');
      const moodLabel = document.getElementById('mood-label');
      if (moodSlider && moodLabel) {
        moodSlider.addEventListener('input', () => {
          moodLabel.textContent = MOODS[parseInt(moodSlider.value)];
        });
      }

      // Form submission
      const form = document.getElementById('create-form');
      const submitBtn = document.getElementById('submit-btn');

      form?.addEventListener('submit', async (e) => {
        e.preventDefault();

        const theme = document.getElementById('theme-input')?.value?.trim();
        const customPrompt = document.getElementById('custom-prompt')?.value?.trim();
        const mood = MOODS[parseInt(moodSlider?.value || '2')];

        // Validation
        if (!selectedGenre) {
          showToast('Select a Genre', 'Please choose a genre for your story.', 'warning');
          return;
        }
        if (!theme && !customPrompt) {
          showToast('Add a Theme', 'Enter a theme or write a custom prompt.', 'warning');
          return;
        }

        // Disable button
        submitBtn.disabled = true;
        submitBtn.textContent = '⏳ Generating...';

        showLoader();

        try {
          // Step 1: Generate story text
          setLoaderStatus('Crafting your story...', 'The AI is writing your tale');
          const story = await generateStory(selectedGenre, mood, theme, customPrompt);

          // Step 2: Generate cover art
          setLoaderStatus('Painting the cover...', 'Creating stunning cover art');
          const coverUrl = await preloadCoverArt(story.coverArtPrompt || `${story.title} ${selectedGenre} book cover, cinematic, detailed`);

          // Auto-save to gallery and navigate
          const savedId = saveStory(story, coverUrl);
          completeLoader();

          setTimeout(() => {
            navigate(`/story?id=${savedId}`);
          }, 700);

        } catch (err) {
          hideLoader();
          showToast('Generation Failed', err.message, 'error', 6000);
          submitBtn.disabled = false;
          submitBtn.textContent = '✦ Forge Your Story';
        }
      });

      // Toggle custom prompt
      const toggleBtn = document.getElementById('toggle-custom');
      const customSection = document.getElementById('custom-section');
      if (toggleBtn && customSection) {
        toggleBtn.addEventListener('click', () => {
          const isHidden = customSection.style.display === 'none';
          customSection.style.display = isHidden ? 'block' : 'none';
          toggleBtn.textContent = isHidden ? '← Back to guided mode' : '✍️ Write a custom prompt instead';
        });
      }
    },
  };
}

function renderNavbar(authenticated, user) {
  return `
    <nav class="navbar">
      <div class="navbar__brand" id="nav-home">
        <span class="navbar__brand-icon">✦</span>
        StoryForge
      </div>
      <div class="navbar__nav">
        <button class="navbar__link" id="nav-gallery">Gallery</button>
        ${authenticated ? `
          <div class="navbar__user">
            ${user?.picture ? `<img class="navbar__avatar" src="${user.picture}" alt="${user.name || 'User'}">` : ''}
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

function renderCreateForm() {
  return `
    <section class="section animate-slide-up">
      <form id="create-form">
        <!-- Genre Selection -->
        <div class="form-group" style="margin-bottom: var(--space-2xl);">
          <label class="form-label">Choose Your Genre</label>
          <div class="genre-grid">
            ${GENRES.map(g => `
              <div class="genre-card" data-genre="${g.id}">
                <span class="genre-card__icon">${g.icon}</span>
                <span class="genre-card__label">${g.label}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Mood Slider -->
        <div class="form-group" style="margin-bottom: var(--space-2xl);">
          <label class="form-label">Set the Mood: <strong id="mood-label">${MOODS[2]}</strong></label>
          <div class="mood-slider">
            <input type="range" class="mood-slider__track" id="mood-slider" min="0" max="${MOODS.length - 1}" value="2" step="1">
            <div class="mood-slider__labels">
              <span>${MOODS[0]}</span>
              <span>${MOODS[MOODS.length - 1]}</span>
            </div>
          </div>
        </div>

        <!-- Theme Input -->
        <div class="form-group" style="margin-bottom: var(--space-lg);">
          <label class="form-label" for="theme-input">Story Theme or Concept</label>
          <input type="text" class="form-input" id="theme-input" 
                 placeholder="e.g., A forgotten kingdom beneath the ocean, a heist on Mars, star-crossed rivals..."
                 maxlength="200">
        </div>

        <!-- Custom prompt toggle -->
        <div style="margin-bottom: var(--space-2xl);">
          <button type="button" class="btn btn--ghost" id="toggle-custom" style="font-size: var(--text-sm);">
            ✍️ Write a custom prompt instead
          </button>
          <div id="custom-section" style="display: none; margin-top: var(--space-md);">
            <div class="form-group">
              <label class="form-label" for="custom-prompt">Custom Prompt</label>
              <textarea class="form-textarea" id="custom-prompt" rows="4"
                        placeholder="Write your own detailed prompt for the AI storyteller..."
                        maxlength="1000"></textarea>
            </div>
          </div>
        </div>

        <!-- Submit -->
        <div style="text-align: center;">
          <button type="submit" class="btn btn--primary btn--lg" id="submit-btn">
            ✦ Forge Your Story
          </button>
          <p style="margin-top: var(--space-md); font-size: var(--text-xs); color: var(--color-text-muted);">
            Uses ~1 text generation + 1 image generation from your pollen balance
          </p>
        </div>
      </form>
    </section>
  `;
}

function renderLockedForm() {
  return `
    <section class="section">
      <div class="card" style="padding: var(--space-2xl); text-align: center; max-width: 520px; margin: 0 auto;">
        <div style="font-size: 3rem; margin-bottom: var(--space-lg);">🔒</div>
        <h3 style="margin-bottom: var(--space-md);">Connect to Start Creating</h3>
        <p style="color: var(--color-text-secondary); margin-bottom: var(--space-xl); line-height: var(--leading-relaxed);">
          StoryForge uses the <strong>Bring Your Own Pollen</strong> model. 
          Connect your Pollinations account to use your own pollen for generation. 
          It's free to sign up!
        </p>
        <button class="btn btn--primary btn--lg" id="locked-connect-btn">
          🔑 Connect Pollinations Account
        </button>
      </div>
    </section>
  `;
}
