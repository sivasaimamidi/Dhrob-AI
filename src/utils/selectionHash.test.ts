import { describe, it, expect } from 'vitest';
import { generateSelectionHash } from '../utils/selectionHash';

describe('generateSelectionHash', () => {
  it('produces a deterministic hash for the same inputs', () => {
    const hash1 = generateSelectionHash('conv-1', 'msg-1', 'hello world', 42);
    const hash2 = generateSelectionHash('conv-1', 'msg-1', 'hello world', 42);
    expect(hash1).toBe(hash2);
  });

  it('produces different hashes for different inputs', () => {
    const hash1 = generateSelectionHash('conv-1', 'msg-1', 'hello world', 42);
    const hash2 = generateSelectionHash('conv-1', 'msg-1', 'goodbye world', 42);
    expect(hash1).not.toBe(hash2);
  });

  it('produces different hashes for different offsets', () => {
    const hash1 = generateSelectionHash('conv-1', 'msg-1', 'hello', 0);
    const hash2 = generateSelectionHash('conv-1', 'msg-1', 'hello', 10);
    expect(hash1).not.toBe(hash2);
  });

  it('produces different hashes for different conversations', () => {
    const hash1 = generateSelectionHash('conv-1', 'msg-1', 'hello', 0);
    const hash2 = generateSelectionHash('conv-2', 'msg-1', 'hello', 0);
    expect(hash1).not.toBe(hash2);
  });

  it('returns a string starting with sel_', () => {
    const hash = generateSelectionHash('c', 'm', 'test', 0);
    expect(hash).toMatch(/^sel_/);
  });

  it('handles empty string inputs', () => {
    const hash = generateSelectionHash('', '', '', 0);
    expect(hash).toMatch(/^sel_/);
    expect(hash.length).toBeGreaterThan(4);
  });

  it('handles unicode text', () => {
    const hash = generateSelectionHash('c', 'm', '你好世界', 5);
    expect(hash).toMatch(/^sel_/);
  });
});
