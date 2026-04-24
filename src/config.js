/* ============================================
   STORYFORGE — CONFIGURATION
   ============================================ */

export const CONFIG = {
  // Pollinations API
  API_BASE: 'https://gen.pollinations.ai',
  AUTH_URL: 'https://enter.pollinations.ai/authorize',
  USERINFO_URL: 'https://enter.pollinations.ai/api/device/userinfo',

  // BYOP App Key — replace with your own pk_ key from enter.pollinations.ai
  // The app works without it, but your app name won't appear on the consent screen
  APP_KEY: '',

  // Default models
  TEXT_MODEL: 'openai',
  IMAGE_MODEL: 'flux',

  // Image defaults
  IMAGE_WIDTH: 1024,
  IMAGE_HEIGHT: 1440,

  // Auth scopes
  ALLOWED_MODELS: 'openai,flux',
  KEY_EXPIRY_DAYS: 30,
  BUDGET: 50,
};

export const GENRES = [
  { id: 'fantasy',   label: 'Fantasy',   icon: '🐉', color: 'fantasy' },
  { id: 'scifi',     label: 'Sci-Fi',    icon: '🚀', color: 'scifi' },
  { id: 'mystery',   label: 'Mystery',   icon: '🔍', color: 'mystery' },
  { id: 'romance',   label: 'Romance',   icon: '💕', color: 'romance' },
  { id: 'horror',    label: 'Horror',    icon: '👻', color: 'horror' },
  { id: 'adventure', label: 'Adventure', icon: '⚔️', color: 'adventure' },
];

export const MOODS = [
  'Lighthearted',
  'Whimsical',
  'Mysterious',
  'Dramatic',
  'Dark',
];

export const LOADING_MESSAGES = [
  { text: 'Summoning characters...', sub: 'Your protagonists are taking shape' },
  { text: 'Weaving plot threads...', sub: 'The narrative arc is forming' },
  { text: 'Building the world...', sub: 'Settings and atmospheres emerge' },
  { text: 'Writing dialogue...', sub: 'Characters find their voices' },
  { text: 'Adding twists & turns...', sub: 'Every good story needs surprise' },
  { text: 'Polishing prose...', sub: 'Final flourishes on the language' },
  { text: 'Painting the cover...', sub: 'Your cover art is being created' },
];
