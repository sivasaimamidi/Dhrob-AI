import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import 'katex/dist/katex.min.css';
import CodeBlock from './CodeBlock';
import type { Components } from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
  messageId: string;
  isStreaming?: boolean;
}

export default function MarkdownRenderer({ content, messageId, isStreaming }: MarkdownRendererProps) {
  const components: Components = {
    code({ className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const codeString = String(children).replace(/\n$/, '');

      // Inline code
      if (!match && !codeString.includes('\n')) {
        return (
          <code
            className="px-1.5 py-0.5 rounded bg-surface-100 dark:bg-surface-800 text-brand-600 dark:text-brand-400 text-sm font-mono"
            {...props}
          >
            {children}
          </code>
        );
      }

      // Block code
      return (
        <CodeBlock
          code={codeString}
          language={match ? match[1] : 'text'}
          messageId={messageId}
          isStreaming={isStreaming}
        />
      );
    },
    // Make links open in new tab
    a({ href, children, ...props }) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-600 dark:text-brand-400 underline hover:no-underline"
          {...props}
        >
          {children}
        </a>
      );
    },
    // Table styling
    table({ children, ...props }) {
      return (
        <div className="overflow-x-auto my-4">
          <table className="min-w-full border border-surface-200 dark:border-surface-700 rounded-lg" {...props}>
            {children}
          </table>
        </div>
      );
    },
    th({ children, ...props }) {
      return (
        <th className="px-3 py-2 bg-surface-50 dark:bg-surface-800 text-left text-sm font-semibold border-b border-surface-200 dark:border-surface-700" {...props}>
          {children}
        </th>
      );
    },
    td({ children, ...props }) {
      return (
        <td className="px-3 py-2 text-sm border-b border-surface-100 dark:border-surface-800" {...props}>
          {children}
        </td>
      );
    },
  };

  return (
    <div className="prose prose-sm dark:prose-invert max-w-none break-words prose-p:leading-relaxed prose-pre:p-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, rehypeRaw]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
