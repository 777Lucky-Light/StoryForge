/* ============================================
   STORYFORGE — POLLINATIONS API WRAPPER
   ============================================ */

import { CONFIG } from './config.js';
import { getApiKey, clearApiKey } from './auth.js';

/**
 * Generate a story via Pollinations text API.
 * Returns structured JSON: { title, synopsis, chapters: [{title, content}], coverArtPrompt }
 */
export async function generateStory(genre, mood, theme, customPrompt = '') {
  const apiKey = getApiKey();
  if (!apiKey) throw new AuthError('Please connect your Pollinations account first.');

  const userMessage = customPrompt
    ? customPrompt
    : `Write a short story in the ${genre} genre with a ${mood} mood/tone about: ${theme}`;

  const systemPrompt = `You are a master storyteller and author. Generate a captivating short story and return it as a JSON object with this exact structure:

{
  "title": "The story title",
  "synopsis": "A 1-2 sentence synopsis that hooks the reader",
  "genre": "${genre}",
  "mood": "${mood}",
  "chapters": [
    {
      "title": "Chapter title",
      "content": "The full chapter text. Use vivid descriptions, engaging dialogue in quotes, and strong narrative flow. Each chapter should be 200-400 words."
    }
  ],
  "coverArtPrompt": "A detailed, cinematic prompt for generating cover art for this story. Include the scene, characters, lighting, atmosphere, art style (e.g., digital painting, oil painting, cinematic). Make it vivid and specific. Do NOT include any text or words in the image description."
}

Rules:
- Write 3-5 chapters
- Each chapter should advance the plot meaningfully
- Use rich, literary prose with sensory details
- Create memorable characters with distinct voices
- Build tension and deliver a satisfying conclusion
- The coverArtPrompt must be a detailed visual scene description suitable for AI image generation
- Return ONLY the JSON object, no markdown formatting`;

  const res = await fetch(`${CONFIG.API_BASE}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: CONFIG.TEXT_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.9,
      seed: -1,
    }),
  });

  await handleApiError(res);

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) throw new ApiError('No response received from the AI.');

  try {
    const story = JSON.parse(content);
    // Validate structure
    if (!story.title || !story.chapters || !Array.isArray(story.chapters)) {
      throw new Error('Invalid structure');
    }
    return story;
  } catch {
    throw new ApiError('The AI returned an unexpected response format. Please try again.');
  }
}

/**
 * Generate cover art via Pollinations image API.
 * Returns the image URL.
 */
export function generateCoverArtUrl(prompt) {
  const apiKey = getApiKey();
  if (!apiKey) throw new AuthError('Please connect your Pollinations account first.');

  const encodedPrompt = encodeURIComponent(prompt);
  const params = new URLSearchParams({
    model: CONFIG.IMAGE_MODEL,
    width: String(CONFIG.IMAGE_WIDTH),
    height: String(CONFIG.IMAGE_HEIGHT),
    enhance: 'true',
    seed: '-1',
    safe: 'true',
    key: apiKey,
  });

  return `${CONFIG.API_BASE}/image/${encodedPrompt}?${params}`;
}

/**
 * Preload a cover art image.
 * Returns a promise that resolves with the URL when loaded.
 */
export function preloadCoverArt(prompt) {
  return new Promise((resolve, reject) => {
    const url = generateCoverArtUrl(prompt);
    const img = new Image();
    img.onload = () => resolve(url);
    img.onerror = () => reject(new ApiError('Failed to generate cover art. Please try again.'));
    img.src = url;
  });
}

// --- Error handling ---

class AuthError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AuthError';
  }
}

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function handleApiError(res) {
  if (res.ok) return;

  let message = 'An unexpected error occurred.';

  try {
    const err = await res.json();
    message = err.error?.message || err.message || message;
  } catch {
    // Couldn't parse error body
  }

  switch (res.status) {
    case 401:
      clearApiKey();
      throw new AuthError('Your API key has expired or is invalid. Please reconnect.');
    case 402:
      throw new ApiError('Insufficient pollen balance. Please top up your account at enter.pollinations.ai.');
    case 403:
      throw new ApiError('Permission denied. Your key may not have access to the required models.');
    case 429:
      throw new ApiError('Rate limited. Please wait a moment and try again.');
    default:
      throw new ApiError(message, res.status);
  }
}
