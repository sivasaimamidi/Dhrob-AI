import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { extractCodeTrace } from '../../services/llm';
import { useSettingsStore } from '../../stores/settingsStore';
import type { CodeTraceData } from '../../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface TraceVizProps {
  code: string;
}

export default function TraceViz({ code }: TraceVizProps) {
  const [data, setData] = useState<CodeTraceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const defaultModel = useSettingsStore((s) => s.defaultModel);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    async function loadTrace() {
      setLoading(true);
      setError(null);
      try {
        const trace = await extractCodeTrace(code, defaultModel, controller.signal);
        if (isMounted) {
          if (trace.variable && trace.values.length > 0) {
            setData(trace);
          } else {
            setError('No iterable variable found to trace.');
          }
        }
      } catch (err) {
        if (isMounted) {
          if (err instanceof Error && err.name === 'AbortError') return;
          setError('Failed to analyze code.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadTrace();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [code, defaultModel]);

  if (loading) {
    return (
      <div className="p-4 border-t border-surface-200 dark:border-surface-700 bg-surface-100 dark:bg-surface-800 flex items-center justify-center text-xs text-surface-500">
        <div className="w-4 h-4 mr-2 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        Analyzing code for loop trace...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-3 border-t border-surface-200 dark:border-surface-700 bg-surface-100 dark:bg-surface-800 text-xs text-surface-500 text-center">
        {error || 'Trace visualization not available for this snippet.'}
      </div>
    );
  }

  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: data.variable || 'Value',
        data: data.values,
        borderColor: 'rgb(76, 110, 245)',
        backgroundColor: 'rgba(76, 110, 245, 0.5)',
        tension: 0.2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#868e96', // surface-600
        },
      },
      title: {
        display: false,
      },
    },
    scales: {
      x: {
        ticks: { color: '#868e96' },
        grid: { color: 'rgba(134, 142, 150, 0.1)' },
      },
      y: {
        ticks: { color: '#868e96' },
        grid: { color: 'rgba(134, 142, 150, 0.1)' },
      },
    },
  };

  return (
    <div className="p-4 border-t border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 h-64">
      <Line data={chartData} options={options} />
    </div>
  );
}
