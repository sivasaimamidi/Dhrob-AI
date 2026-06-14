/**
 * Splits text into sentences for TTS streaming.
 * Buffers tokens and returns complete sentences as they're detected.
 * Skips code blocks (backtick-wrapped content) from TTS.
 */

const SENTENCE_BOUNDARY = /[.!?]+[\s]+|[.!?]+$/g;
const CODE_BLOCK_REGEX = /```[\s\S]*?```/g;
const INLINE_CODE_REGEX = /`[^`]+`/g;

/**
 * Removes code blocks and inline code from text for TTS.
 * Code read aloud character-by-character is a terrible experience.
 */
export function stripCodeForTTS(text: string): string {
  return text
    .replace(CODE_BLOCK_REGEX, ' [code block omitted] ')
    .replace(INLINE_CODE_REGEX, ' [code] ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts complete sentences from a buffer of accumulated text.
 * Returns an object with the sentences found and the remaining buffer.
 */
export function extractSentences(buffer: string): {
  sentences: string[];
  remaining: string;
} {
  const cleanText = stripCodeForTTS(buffer);
  const sentences: string[] = [];
  let lastIndex = 0;

  SENTENCE_BOUNDARY.lastIndex = 0;
  let match = SENTENCE_BOUNDARY.exec(cleanText);

  while (match !== null) {
    const sentence = cleanText.slice(lastIndex, match.index + match[0].length).trim();
    if (sentence.length > 0) {
      sentences.push(sentence);
    }
    lastIndex = match.index + match[0].length;
    match = SENTENCE_BOUNDARY.exec(cleanText);
  }

  const remaining = cleanText.slice(lastIndex);
  return { sentences, remaining };
}

/**
 * Creates a streaming sentence buffer that accumulates tokens
 * and yields complete sentences for TTS consumption.
 */
export function createSentenceBuffer() {
  let buffer = '';

  return {
    addToken(token: string): string[] {
      buffer += token;
      const { sentences, remaining } = extractSentences(buffer);
      buffer = remaining;
      return sentences;
    },

    flush(): string | null {
      const remaining = buffer.trim();
      buffer = '';
      return remaining.length > 0 ? remaining : null;
    },

    clear(): void {
      buffer = '';
    },
  };
}
