import { useState, useEffect } from 'react';
import { generateQuiz } from '../../services/llm';
import { useSettingsStore } from '../../stores/settingsStore';
import type { QuizQuestion } from '../../types';

interface QuizVizProps {
  code: string;
  explanation: string;
}

export default function QuizViz({ code, explanation }: QuizVizProps) {
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const defaultModel = useSettingsStore((s) => s.defaultModel);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    async function loadQuiz() {
      setLoading(true);
      setError(null);
      try {
        const jsonStr = await generateQuiz(code, explanation, defaultModel, controller.signal);
        if (isMounted) {
          const match = jsonStr.match(/\[[\s\S]*\]/);
          if (match) {
            const parsed = JSON.parse(match[0]) as QuizQuestion[];
            setQuestions(parsed.map(q => ({ ...q, selectedIndex: null })));
          } else {
            setError('Could not generate quiz.');
          }
        }
      } catch (err) {
        if (isMounted) {
          if (err instanceof Error && err.name === 'AbortError') return;
          setError('Failed to generate quiz.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadQuiz();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [code, explanation, defaultModel]);

  if (loading) {
    return (
      <div className="p-4 border-t border-surface-200 dark:border-surface-700 bg-surface-100 dark:bg-surface-800 flex items-center justify-center text-xs text-surface-500">
        <div className="w-4 h-4 mr-2 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        Generating quiz to test your understanding...
      </div>
    );
  }

  if (error || !questions || questions.length === 0) {
    return (
      <div className="p-3 border-t border-surface-200 dark:border-surface-700 bg-surface-100 dark:bg-surface-800 text-xs text-surface-500 text-center">
        {error || 'Quiz generation not available.'}
      </div>
    );
  }

  const q = questions[currentIdx];
  const isAnswered = q.selectedIndex !== null;
  const isCorrect = isAnswered && q.selectedIndex === q.correctIndex;

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    const newQuestions = [...questions];
    newQuestions[currentIdx] = { ...newQuestions[currentIdx], selectedIndex: idx };
    setQuestions(newQuestions);
  };

  return (
    <div className="p-4 border-t border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900">
      <div className="flex items-center justify-between mb-4 text-xs font-semibold uppercase tracking-wider text-surface-500">
        <span>Knowledge Check</span>
        <span>{currentIdx + 1} / {questions.length}</span>
      </div>

      <h3 className="text-sm font-medium text-surface-900 dark:text-white mb-4">
        {q.question}
      </h3>

      <div className="space-y-2">
        {q.options.map((opt, idx) => {
          let btnClass = "w-full text-left p-3 rounded-lg text-sm transition-colors border ";
          if (!isAnswered) {
            btnClass += "border-surface-200 dark:border-surface-700 hover:border-brand-300 dark:hover:border-brand-700 hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300";
          } else {
            if (idx === q.correctIndex) {
              btnClass += "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 font-medium";
            } else if (idx === q.selectedIndex) {
              btnClass += "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 line-through opacity-70";
            } else {
              btnClass += "border-surface-200 dark:border-surface-700 opacity-50";
            }
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={isAnswered}
              className={btnClass}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div className={`mt-4 p-3 rounded-lg text-sm ${
          isCorrect ? 'bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-200' : 'bg-surface-100 text-surface-800 dark:bg-surface-800 dark:text-surface-200'
        }`}>
          <p className="font-semibold mb-1">{isCorrect ? 'Correct!' : 'Incorrect.'}</p>
          <p className="text-xs opacity-90">{q.explanation}</p>
        </div>
      )}

      {isAnswered && currentIdx < questions.length - 1 && (
        <button
          onClick={() => setCurrentIdx(prev => prev + 1)}
          className="mt-4 btn-secondary w-full text-sm py-2"
        >
          Next Question
        </button>
      )}
      {isAnswered && currentIdx === questions.length - 1 && (
        <div className="mt-4 text-center text-xs text-brand-600 dark:text-brand-400 font-medium">
          Quiz Complete!
        </div>
      )}
    </div>
  );
}
