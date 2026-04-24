/* ============================================
   STORYFORGE — LOCAL STORAGE HELPERS
   ============================================ */

const GALLERY_KEY = 'storyforge_gallery';

/**
 * Get all saved stories.
 * @returns {Array} Array of story objects with added metadata.
 */
export function getStories() {
  try {
    const data = localStorage.getItem(GALLERY_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/**
 * Save a story to the gallery.
 * @param {Object} story - The story object from the API.
 * @param {string} coverUrl - The cover art URL.
 * @returns {string} The generated story ID.
 */
export function saveStory(story, coverUrl) {
  const stories = getStories();
  const id = `story_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  
  const entry = {
    id,
    ...story,
    coverUrl,
    createdAt: new Date().toISOString(),
    wordCount: countWords(story),
  };

  stories.unshift(entry);
  localStorage.setItem(GALLERY_KEY, JSON.stringify(stories));
  return id;
}

/**
 * Get a single story by ID.
 */
export function getStory(id) {
  const stories = getStories();
  return stories.find(s => s.id === id) || null;
}

/**
 * Delete a story by ID.
 */
export function deleteStory(id) {
  const stories = getStories().filter(s => s.id !== id);
  localStorage.setItem(GALLERY_KEY, JSON.stringify(stories));
}

/**
 * Count total words in a story.
 */
function countWords(story) {
  if (!story.chapters) return 0;
  return story.chapters.reduce((total, ch) => {
    return total + (ch.content || '').split(/\s+/).filter(Boolean).length;
  }, 0);
}

/**
 * Estimate reading time in minutes.
 */
export function readingTime(wordCount) {
  const minutes = Math.ceil(wordCount / 200);
  return minutes < 1 ? '< 1 min' : `${minutes} min`;
}

/**
 * Store the current (unsaved) story temporarily for the story viewer.
 */
const CURRENT_KEY = 'storyforge_current';

export function setCurrentStory(story, coverUrl) {
  const entry = {
    ...story,
    coverUrl,
    wordCount: countWords(story),
    createdAt: new Date().toISOString(),
  };
  sessionStorage.setItem(CURRENT_KEY, JSON.stringify(entry));
}

export function getCurrentStory() {
  try {
    const data = sessionStorage.getItem(CURRENT_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}
