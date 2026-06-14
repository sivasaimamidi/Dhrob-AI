import { describe, it, expect } from 'vitest';
import { stripCodeForTTS, extractSentences, createSentenceBuffer } from '../utils/sentenceBoundary';

describe('stripCodeForTTS', () => {
  it('removes inline code', () => {
    const result = stripCodeForTTS('Use the `console.log` function');
    expect(result).toBe('Use the [code] function');
  });

  it('removes code blocks', () => {
    const result = stripCodeForTTS('Here is code:\n```\nconst x = 1;\n```\nDone.');
    expect(result).toContain('[code block omitted]');
    expect(result).toContain('Done.');
    expect(result).not.toContain('const x');
  });

  it('handles text with no code', () => {
    const result = stripCodeForTTS('Hello world.');
    expect(result).toBe('Hello world.');
  });

  it('handles empty string', () => {
    const result = stripCodeForTTS('');
    expect(result).toBe('');
  });
});

describe('extractSentences', () => {
  it('extracts complete sentences', () => {
    const result = extractSentences('Hello world. How are you? ');
    expect(result.sentences).toEqual(['Hello world.', 'How are you?']);
    expect(result.remaining.trim()).toBe('');
  });

  it('keeps incomplete text as remaining', () => {
    const result = extractSentences('Hello world. This is incompl');
    expect(result.sentences).toHaveLength(1);
    expect(result.sentences[0]).toBe('Hello world.');
    expect(result.remaining).toBe('This is incompl');
  });

  it('handles text with no sentence boundaries', () => {
    const result = extractSentences('no boundaries here');
    expect(result.sentences).toHaveLength(0);
    expect(result.remaining).toBe('no boundaries here');
  });

  it('handles exclamation marks', () => {
    const result = extractSentences('Wow! Amazing! ');
    expect(result.sentences.length).toBeGreaterThanOrEqual(1);
  });
});

describe('createSentenceBuffer', () => {
  it('accumulates tokens and returns sentences', () => {
    const buffer = createSentenceBuffer();
    let sentences = buffer.addToken('Hello world');
    expect(sentences).toHaveLength(0);
    
    sentences = buffer.addToken('. Next sentence.');
    expect(sentences.length).toBeGreaterThanOrEqual(1);
  });

  it('flushes remaining buffer', () => {
    const buffer = createSentenceBuffer();
    buffer.addToken('Incomplete');
    const remaining = buffer.flush();
    expect(remaining).toBe('Incomplete');
  });

  it('returns null for empty flush', () => {
    const buffer = createSentenceBuffer();
    const remaining = buffer.flush();
    expect(remaining).toBeNull();
  });

  it('clears the buffer', () => {
    const buffer = createSentenceBuffer();
    buffer.addToken('Some text');
    buffer.clear();
    const remaining = buffer.flush();
    expect(remaining).toBeNull();
  });
});
