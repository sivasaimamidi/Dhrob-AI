import { useCallback, useEffect } from 'react';
import { useMiniTabStore } from '../../stores/miniTabStore';
import { generateSelectionHash } from '../../utils/selectionHash';
import type { SelectionAnchor, MiniTabHistoryEntry } from '../../types';

interface SelectionDetectorProps {
  conversationId: string;
  messageId: string;
  children: React.ReactNode;
}

export default function SelectionDetector({ conversationId, messageId, children }: SelectionDetectorProps) {
  const openMiniTab = useMiniTabStore((s) => s.openMiniTab);
  const historyEntries = useMiniTabStore((s) => s.historyEntries);

  const handleMouseUp = useCallback(() => {
    // Small delay to ensure selection is finalized
    requestAnimationFrame(() => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !selection.toString().trim()) return;

      const selectedText = selection.toString().trim();
      if (selectedText.length < 2) return; // Ignore tiny selections

      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();

      // Determine if we're inside a code block
      let codeBlockContent: string | null = null;
      let element = range.startContainer as HTMLElement | null;
      while (element) {
        if (element.tagName === 'PRE' || element.tagName === 'CODE') {
          codeBlockContent = element.textContent ?? null;
          break;
        }
        element = element.parentElement;
      }

      // Compute char offset from the start of the message
      const charOffset = range.startOffset;

      const anchor: SelectionAnchor = {
        x: rect.left + rect.width / 2,
        y: rect.bottom,
        width: rect.width,
        height: rect.height,
        selectedText,
        messageId,
        codeBlockContent,
      };

      const hash = generateSelectionHash(conversationId, messageId, selectedText, charOffset);

      // Check if there's existing history for this selection
      const existingEntry: MiniTabHistoryEntry | undefined = historyEntries.get(hash);
      const existingMessages = existingEntry?.messages ?? [];

      openMiniTab(anchor, hash, existingMessages);
    });
  }, [conversationId, messageId, openMiniTab, historyEntries]);

  // Handle touch selection
  useEffect(() => {
    const handleTouchEnd = () => {
      // Small delay for touch selection to finalize
      setTimeout(() => {
        const selection = window.getSelection();
        if (!selection || selection.isCollapsed || !selection.toString().trim()) return;
        handleMouseUp();
      }, 300);
    };

    document.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => document.removeEventListener('touchend', handleTouchEnd);
  }, [handleMouseUp]);

  return (
    <div onMouseUp={handleMouseUp} className="selection-detector">
      {children}
    </div>
  );
}
