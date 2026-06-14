/**
 * Generates a deterministic hash from a string selection.
 * Used to key mini tab history entries so dot markers persist across page refreshes.
 * Uses djb2 hash algorithm for speed and reasonable collision resistance.
 */
export function generateSelectionHash(
  conversationId: string,
  messageId: string,
  selectedText: string,
  charOffset: number
): string {
  const input = `${conversationId}:${messageId}:${selectedText}:${charOffset}`;
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = ((hash << 5) + hash + input.charCodeAt(i)) & 0xffffffff;
  }
  return `sel_${(hash >>> 0).toString(36)}`;
}
