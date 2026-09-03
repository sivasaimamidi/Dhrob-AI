import { useRef, useEffect, useCallback, useState } from 'react';
import {
  useFloating,
  offset,
  shift,
  flip,
  autoUpdate,
  FloatingPortal,
} from '@floating-ui/react';
import { useMiniTabStore } from '../../stores/miniTabStore';
import { useConversationStore } from '../../stores/conversationStore';
import { saveMiniTabHistory } from '../../services/db';
import MiniTabChat from './MiniTabChat';
import type { MiniTabHistoryEntry } from '../../types';

type ResizeEdge = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw' | null;

interface ResizeHandleProps {
  edge: Exclude<ResizeEdge, null>;
  className: string;
  onPointerDown: (edge: ResizeEdge) => (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
  cursorMap: Record<string, string>;
  children?: React.ReactNode;
}

function ResizeHandle({
  edge,
  className,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  cursorMap,
  children,
}: ResizeHandleProps) {
  return (
    <div
      className={className}
      style={{ cursor: edge ? cursorMap[edge] : 'default' }}
      onPointerDown={onPointerDown(edge)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {children}
    </div>
  );
}

export default function MiniTabPopup() {
  const isOpen = useMiniTabStore((s) => s.isOpen);
  const anchor = useMiniTabStore((s) => s.anchor);
  const closeMiniTab = useMiniTabStore((s) => s.closeMiniTab);
  const addHistoryEntry = useMiniTabStore((s) => s.addHistoryEntry);
  const addDotMarker = useMiniTabStore((s) => s.addDotMarker);
  const activeConversationId = useConversationStore((s) => s.activeConversationId);
  const popupRef = useRef<HTMLDivElement>(null);

  // Virtual reference element from selection coordinates
  const virtualRef = useRef<{
    getBoundingClientRect: () => DOMRect;
  }>({
    getBoundingClientRect: () => new DOMRect(0, 0, 0, 0),
  });

  // Dragging state
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });

  // Resize state
  const [size, setSize] = useState({ w: 400, h: 440 });
  const [resizeEdge, setResizeEdge] = useState<ResizeEdge>(null);
  const resizeStartPos = useRef({ x: 0, y: 0 });
  const resizeStartSize = useRef({ w: 400, h: 440 });
  const resizeStartOffset = useRef({ x: 0, y: 0 });

  const MIN_W = 280;
  const MAX_W = 700;
  const MIN_H = 250;
  const MAX_H = 800;

  // Save current messages to history before closing
  const saveAndClose = useCallback(async () => {
    const state = useMiniTabStore.getState();
    const currentMessages = state.messages;
    const currentHash = state.selectionHash;
    const currentAnchor = state.anchor;

    // Only save if there are actual messages (at least one user + one assistant)
    if (currentMessages.length >= 2 && currentHash && currentAnchor && activeConversationId) {
      const entry: MiniTabHistoryEntry = {
        conversationId: activeConversationId,
        selectionHash: currentHash,
        selectedText: currentAnchor.selectedText,
        lineNumber: 0,
        messages: currentMessages,
        createdAt: Date.now(),
        dotMarkerPos: {
          messageId: currentAnchor.messageId,
          charOffset: 0,
          selectionLength: currentAnchor.selectedText.length,
        },
      };

      try {
        await saveMiniTabHistory(entry);
        addHistoryEntry(entry);
        addDotMarker(currentHash, entry.dotMarkerPos);
      } catch (err) {
        console.error('Failed to save mini tab history on close:', err);
      }
    }

    closeMiniTab();
  }, [closeMiniTab, addHistoryEntry, addDotMarker, activeConversationId]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStartPos.current = { x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setDragOffset({ x: e.clientX - dragStartPos.current.x, y: e.clientY - dragStartPos.current.y });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // Generic resize handlers for all edges/corners
  const handleResizePointerDown = (edge: ResizeEdge) => (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setResizeEdge(edge);
    resizeStartPos.current = { x: e.clientX, y: e.clientY };
    resizeStartSize.current = { w: size.w, h: size.h };
    resizeStartOffset.current = { x: dragOffset.x, y: dragOffset.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizeEdge) return;
    const dx = e.clientX - resizeStartPos.current.x;
    const dy = e.clientY - resizeStartPos.current.y;

    let newW = resizeStartSize.current.w;
    let newH = resizeStartSize.current.h;
    let newOffsetX = resizeStartOffset.current.x;
    let newOffsetY = resizeStartOffset.current.y;

    // East (right side) — expand width rightward
    if (resizeEdge.includes('e')) {
      newW = Math.max(MIN_W, Math.min(MAX_W, resizeStartSize.current.w + dx));
    }
    // West (left side) — expand width leftward (move origin left)
    if (resizeEdge.includes('w')) {
      const maxDx = resizeStartSize.current.w - MIN_W;
      const minDx = resizeStartSize.current.w - MAX_W;
      const clampedDx = Math.max(minDx, Math.min(maxDx, dx));
      newW = resizeStartSize.current.w - clampedDx;
      newOffsetX = resizeStartOffset.current.x + clampedDx;
    }
    // South (bottom) — expand height downward
    if (resizeEdge.includes('s')) {
      newH = Math.max(MIN_H, Math.min(MAX_H, resizeStartSize.current.h + dy));
    }
    // North (top) — expand height upward (move origin up)
    if (resizeEdge === 'n' || resizeEdge === 'ne' || resizeEdge === 'nw') {
      const maxDy = resizeStartSize.current.h - MIN_H;
      const minDy = resizeStartSize.current.h - MAX_H;
      const clampedDy = Math.max(minDy, Math.min(maxDy, dy));
      newH = resizeStartSize.current.h - clampedDy;
      newOffsetY = resizeStartOffset.current.y + clampedDy;
    }

    setSize({ w: newW, h: newH });
    setDragOffset({ x: newOffsetX, y: newOffsetY });
  };

  const handleResizePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setResizeEdge(null);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const isResizing = resizeEdge !== null;

  // Update virtual reference when anchor changes
  useEffect(() => {
    if (anchor) {
      virtualRef.current = {
        getBoundingClientRect: () => new DOMRect(
          anchor.x - anchor.width / 2,
          anchor.y,
          anchor.width,
          anchor.height
        ),
      };
    }
  }, [anchor]);

  const { refs, floatingStyles } = useFloating({
    open: isOpen,
    placement: 'bottom',
    middleware: [
      offset(8),
      flip({ fallbackPlacements: ['top', 'bottom-start', 'top-start'] }),
      shift({ padding: 12 }),
    ],
    whileElementsMounted: autoUpdate,
  });

  // Set the position reference after useFloating is called
  useEffect(() => {
    refs.setPositionReference(virtualRef.current);
  }, [anchor, refs]);

  // Focus trap: Escape to close
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      saveAndClose();
    }
  }, [saveAndClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // Focus the popup
      setTimeout(() => {
        const input = popupRef.current?.querySelector('textarea, input');
        if (input instanceof HTMLElement) {
          input.focus();
        }
      }, 100);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleKeyDown]);

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        // Don't close if clicking on the text selection itself
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed) return;
        saveAndClose();
      }
    };

    // Delay to avoid closing immediately from the selection click
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 200);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, saveAndClose]);

  if (!isOpen || !anchor) return null;

  // Cursor map for resize edges
  const cursorMap: Record<string, string> = {
    n: 'ns-resize',
    s: 'ns-resize',
    e: 'ew-resize',
    w: 'ew-resize',
    ne: 'nesw-resize',
    nw: 'nwse-resize',
    se: 'nwse-resize',
    sw: 'nesw-resize',
  };

  return (
    <FloatingPortal>
      <div
        key={anchor ? `${anchor.x}-${anchor.y}` : 'closed'}
        ref={(node) => {
          popupRef.current = node;
          refs.setFloating(node);
        }}
        style={{
          ...floatingStyles,
          width: `${size.w}px`,
          height: `${size.h}px`,
          maxWidth: 'calc(100vw - 24px)',
          transform: `${(floatingStyles as { transform?: string }).transform || ''} translate(${dragOffset.x}px, ${dragOffset.y}px)`,
          transition: isDragging || isResizing ? 'none' : 'transform 0.2s cubic-bezier(0.2, 0, 0, 1)',
        }}
        className="z-50 animate-slide-up"
        role="dialog"
        aria-label="Mini tab follow-up question"
        aria-modal="true"
      >
        <div className="minitab-container overflow-hidden flex flex-col h-full relative">
          {/* ── RESIZE HANDLES (all 4 edges + 4 corners) ── */}
          <ResizeHandle edge="n" className="absolute top-0 left-2 right-2 h-[5px] z-20" onPointerDown={handleResizePointerDown} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} cursorMap={cursorMap} />
          <ResizeHandle edge="s" className="absolute bottom-0 left-2 right-2 h-[5px] z-20" onPointerDown={handleResizePointerDown} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} cursorMap={cursorMap} />
          <ResizeHandle edge="w" className="absolute top-2 bottom-2 left-0 w-[5px] z-20" onPointerDown={handleResizePointerDown} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} cursorMap={cursorMap} />
          <ResizeHandle edge="e" className="absolute top-2 bottom-2 right-0 w-[5px] z-20" onPointerDown={handleResizePointerDown} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} cursorMap={cursorMap} />
          <ResizeHandle edge="nw" className="absolute top-0 left-0 w-3 h-3 z-30" onPointerDown={handleResizePointerDown} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} cursorMap={cursorMap} />
          <ResizeHandle edge="ne" className="absolute top-0 right-0 w-3 h-3 z-30" onPointerDown={handleResizePointerDown} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} cursorMap={cursorMap} />
          <ResizeHandle edge="sw" className="absolute bottom-0 left-0 w-3 h-3 z-30" onPointerDown={handleResizePointerDown} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} cursorMap={cursorMap} />
          <ResizeHandle edge="se" className="absolute bottom-0 right-0 w-3 h-3 z-30" onPointerDown={handleResizePointerDown} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} cursorMap={cursorMap}>
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              className="absolute bottom-1 right-1 text-[#27F3A9] opacity-50 group-hover:opacity-100 transition-opacity"
            >
              <path d="M11 1v10H1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M11 5v6H5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </ResizeHandle>

          {/* Header (Drag Handle) */}
          <div 
            className="minitab-header flex items-center justify-between px-4 py-2.5 cursor-grab active:cursor-grabbing select-none flex-shrink-0"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#27F3A9] animate-pulse-dot shadow-[0_0_8px_rgba(39,243,169,0.6)]" />
              <span className="text-xs font-bold tracking-widest uppercase minitab-title">
                Mini Tab
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                saveAndClose();
              }}
              className="minitab-close-btn w-6 h-6 rounded-full flex items-center justify-center transition-all"
              aria-label="Close mini tab"
              id="minitab-close-button"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Selected text context */}
          <div className="minitab-selected-text px-4 py-2 flex-shrink-0">
            <p className="text-xs italic line-clamp-2" dir="auto">
              &ldquo;{anchor.selectedText}&rdquo;
            </p>
          </div>

          {/* Chat area — fills remaining space */}
          <div className="flex-1 min-h-0 overflow-hidden">
            <MiniTabChat />
          </div>
        </div>
      </div>
    </FloatingPortal>
  );
}
