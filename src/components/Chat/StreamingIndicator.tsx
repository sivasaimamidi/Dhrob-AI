export default function StreamingIndicator() {
  return (
    <div className="flex items-center gap-2 text-surface-400 py-2" aria-live="polite" aria-label="AI is typing">
      <div className="flex gap-1">
        <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <span className="text-xs">Thinking...</span>
    </div>
  );
}
