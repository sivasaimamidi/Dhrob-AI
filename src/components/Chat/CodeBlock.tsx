import { useState, useCallback, lazy, Suspense } from 'react';
import hljs from 'highlight.js';
import { useSettingsStore } from '../../stores/settingsStore';

// Lazy load TraceViz to avoid chart.js bundle size if unused
const TraceViz = lazy(() => import('./TraceViz'));
const QuizViz = lazy(() => import('./QuizViz'));

// Lazy load Monaco for performance
const MonacoEditor = lazy(() => import('@monaco-editor/react'));

interface CodeBlockProps {
  code: string;
  language: string;
  messageId: string;
  isStreaming?: boolean;
}

export default function CodeBlock({ code, language, isStreaming }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [useMonaco, setUseMonaco] = useState(true);
  const [showTrace, setShowTrace] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  const isTraceVizEnabled = useSettingsStore((s) => s.codeTraceViz);
  const isQuizModeEnabled = useSettingsStore((s) => s.quizMode);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [code]);

  const lineCount = code.split('\n').length;

  // Use <pre> fallback on mobile or if Monaco fails
  const renderFallback = useCallback(() => {
    let highlighted: string;
    try {
      const result = hljs.highlight(code, { language: language || 'plaintext' });
      highlighted = result.value;
    } catch {
      highlighted = hljs.highlightAuto(code).value;
    }

    return (
      <pre className="overflow-x-auto p-4 text-sm font-mono leading-relaxed">
        <code
          className={`hljs language-${language}`}
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
      </pre>
    );
  }, [code, language]);

  return (
    <div className="my-3 rounded-lg overflow-hidden border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-surface-100 dark:bg-surface-800 border-b border-surface-200 dark:border-surface-700">
        <span className="text-xs font-mono text-surface-500 uppercase">{language}</span>
        <div className="flex items-center gap-1">
          {isTraceVizEnabled && !isStreaming && (
            <button
              onClick={() => {
                setShowTrace(!showTrace);
                if (!showTrace) setShowQuiz(false);
              }}
              className={`btn-icon !h-7 px-2 text-xs font-medium rounded ${
                showTrace ? 'bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400' : ''
              }`}
              title="Visualize code loop execution"
            >
              Trace
            </button>
          )}
          {isQuizModeEnabled && !isStreaming && (
            <button
              onClick={() => {
                setShowQuiz(!showQuiz);
                if (!showQuiz) setShowTrace(false);
              }}
              className={`btn-icon !h-7 px-2 text-xs font-medium rounded ${
                showQuiz ? 'bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400' : ''
              }`}
              title="Test your understanding"
            >
              Quiz
            </button>
          )}
          <button
            onClick={handleCopy}
            className="btn-icon !w-7 !h-7 text-xs"
            aria-label={copied ? 'Copied!' : 'Copy code'}
            id={`copy-code-${language}`}
          >
            {copied ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Code content */}
      {isMobile || !useMonaco ? (
        renderFallback()
      ) : (
        <Suspense fallback={renderFallback()}>
          {!isStreaming && lineCount > 1 ? (
            <MonacoEditor
              height={Math.min(lineCount * 20 + 20, 400)}
              language={language}
              value={code}
              theme="vs-dark"
              options={{
                readOnly: true,
                minimap: { enabled: false },
                folding: false,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                fontSize: 13,
                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                padding: { top: 8, bottom: 8 },
                renderLineHighlight: 'none',
                overviewRulerLanes: 0,
                hideCursorInOverviewRuler: true,
                overviewRulerBorder: false,
                scrollbar: {
                  vertical: 'hidden',
                  horizontal: 'auto',
                },
                wordWrap: 'on',
                contextmenu: false,
                domReadOnly: true,
              }}
              onMount={(_editor, _monaco) => {
                // Monaco loaded successfully
              }}
              loading={renderFallback()}
              onValidate={() => {
                // If there's an error loading Monaco, fall back
              }}
            />
          ) : (
            renderFallback()
          )}
        </Suspense>
      )}

      {/* Trace Visualization */}
      {showTrace && (
        <Suspense fallback={<div className="h-64 p-4 text-center text-surface-500">Loading trace viewer...</div>}>
          <TraceViz code={code} />
        </Suspense>
      )}

      {/* Quiz */}
      {showQuiz && (
        <Suspense fallback={<div className="p-4 text-center text-surface-500">Loading quiz generator...</div>}>
          <QuizViz code={code} explanation="A code snippet in the chat." />
        </Suspense>
      )}

      {/* Monaco load error fallback */}
      {useMonaco && (
        <div className="hidden">
          <button
            onClick={() => setUseMonaco(false)}
            aria-hidden="true"
            tabIndex={-1}
          >
            Fallback
          </button>
        </div>
      )}
    </div>
  );
}
