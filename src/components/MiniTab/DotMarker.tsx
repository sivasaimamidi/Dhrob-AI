import { useMiniTabStore } from '../../stores/miniTabStore';

interface DotMarkerProps {
  messageId: string;
  selectionHash: string;
  onClick: (hash: string) => void;
}

export default function DotMarker({ selectionHash, onClick }: DotMarkerProps) {
  const dotMarkers = useMiniTabStore((s) => s.dotMarkers);

  if (!dotMarkers.has(selectionHash)) return null;

  return (
    <button
      className="dot-marker"
      onClick={(e) => {
        e.stopPropagation();
        onClick(selectionHash);
      }}
      aria-label="Open mini tab history for this selection"
      title="Click to view previous Q&A"
    />
  );
}
