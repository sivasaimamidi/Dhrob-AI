/**
 * LLM Service — all LLM calls go through this single service.
 * Uses Puter.js window.puter.ai.chat API.
 */

import type { ConversationMessage, LLMModel, MiniTabContext, CodeTraceData } from '../types';

// ==========================================
// Puter.js availability check
// ==========================================

export function isPuterAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.puter !== 'undefined' && typeof window.puter.ai !== 'undefined';
}

export async function waitForPuter(timeoutMs: number = 10000): Promise<boolean> {
  if (isPuterAvailable()) return true;

  return new Promise((resolve) => {
    const start = Date.now();
    const interval = setInterval(() => {
      if (isPuterAvailable()) {
        clearInterval(interval);
        resolve(true);
      } else if (Date.now() - start > timeoutMs) {
        clearInterval(interval);
        resolve(false);
      }
    }, 200);
  });
}

// ==========================================
// Model mapping
// ==========================================

const PUTER_MODEL_MAP: Record<LLMModel, string> = {
  'llama-3.3-70b-versatile': 'meta-llama/llama-3.3-70b-versatile',
  'llama-3.1-8b-instant': 'meta-llama/llama-3.1-8b-instant',
  'meta-llama/llama-4-scout-17b-16e-instruct': 'meta-llama/llama-4-scout-17b-16e-instruct',
  'qwen/qwen3-32b': 'qwen/qwen3-32b',
};

function getModelId(model: LLMModel, useGroq = false): string {
  // Groq: model IDs are used directly
  if (useGroq) return model;
  // Puter: map to provider-prefixed IDs
  return PUTER_MODEL_MAP[model] ?? model;
}

// ==========================================
// Main chat streaming
// ==========================================

export interface StreamCallbacks {
  onToken: (token: string) => void;
  onComplete: (fullText: string) => void;
  onError: (error: string) => void;
}

export async function streamChat(
  messages: ConversationMessage[],
  model: LLMModel,
  callbacks: StreamCallbacks,
  abortSignal?: AbortSignal
): Promise<void> {
  const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;

  const apiMessages = messages.map((msg) => ({
    role: msg.role as 'user' | 'assistant' | 'system',
    content: msg.content,
  }));

  // ==========================================
  // Groq Native Fallback
  // ==========================================
  if (groqApiKey) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${groqApiKey}`,
        },
        body: JSON.stringify({
          model: getModelId(model, true),
          messages: apiMessages,
          stream: true,
        }),
        signal: abortSignal,
      });

      if (!response.ok) {
        throw new Error(`Groq API error: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done || abortSignal?.aborted) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ') && line !== 'data: [DONE]') {
              try {
                const data = JSON.parse(line.slice(6));
                const content = data.choices[0]?.delta?.content || '';
                if (content) {
                  fullText += content;
                  callbacks.onToken(content);
                }
              } catch {
                // Ignore parse errors on partial chunks
              }
            }
          }
        }
      }

      if (!abortSignal?.aborted) {
        callbacks.onComplete(fullText);
      }
      return;
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        callbacks.onError(`Groq Error: ${err.message}`);
      }
      return;
    }
  }

  // ==========================================
  // Puter.js Default
  // ==========================================
  if (!isPuterAvailable()) {
    callbacks.onError('Puter.js is not loaded and no VITE_GROQ_API_KEY found.');
    return;
  }

  try {
    const response = await window.puter.ai.chat(apiMessages, {
      model: getModelId(model, false),
      stream: true,
    });

    let fullText = '';

    if (response && Symbol.asyncIterator in Object(response)) {
      for await (const chunk of response as AsyncIterable<{ text?: string; toString(): string }>) {
        if (abortSignal?.aborted) break;
        const text = chunk?.text ?? chunk?.toString() ?? '';
        if (text) {
          fullText += text;
          callbacks.onToken(text);
        }
      }
    } else {
      const result = response as { message: { content: string } };
      fullText = result.message.content;
      callbacks.onToken(fullText);
    }

    if (!abortSignal?.aborted) {
      callbacks.onComplete(fullText);
    }
  } catch (err) {
    if (abortSignal?.aborted) return;
    const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
    callbacks.onError(`LLM Error: ${errorMessage}`);
  }
}

// ==========================================
// Non-streaming chat
// ==========================================

export async function chat(
  messages: ConversationMessage[],
  model: LLMModel
): Promise<string> {
  const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;
  const apiMessages = messages.map((msg) => ({
    role: msg.role as 'user' | 'assistant' | 'system',
    content: msg.content,
  }));

  if (groqApiKey) {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: getModelId(model, true),
        messages: apiMessages,
        stream: false,
      }),
    });

    if (!response.ok) throw new Error(`Groq API error: ${response.statusText}`);
    const data = await response.json();
    return data.choices[0].message.content;
  }

  if (!isPuterAvailable()) {
    throw new Error('Puter.js is not loaded and no VITE_GROQ_API_KEY found.');
  }

  const response = await window.puter.ai.chat(apiMessages, {
    model: getModelId(model, false),
    stream: false,
  });

  const result = response as { message: { content: string } };
  return result.message.content;
}

// ==========================================
// Mini Tab System Prompt
// ==========================================

function buildMiniTabSystemPrompt(context: MiniTabContext, socraticMode: boolean): string {
  let prompt = `You are a precise research assistant answering a follow-up about a specific selected text.

Selected text: "${context.selectedText}"

RULES:
- Be extremely concise. 3-5 sentences max unless the user asks for detail.
- Every sentence must carry valuable, factual information. Zero filler or fluff.
- Structure with bullet points when listing multiple facts.
- Research thoroughly before answering — prioritize accuracy over speed.
- If the topic is technical, include the key "why" behind the concept.
- Never repeat what the user already knows from the selected text.
`;

  if (context.fullCodeBlock) {
    prompt += `\nCode context:\n\`\`\`\n${context.fullCodeBlock}\n\`\`\`\n`;
  }

  if (context.miniTabHistory.length > 0) {
    prompt += `\nPrevious Q&A:\n${context.miniTabHistory.map((m) => `${m.role}: ${m.content}`).join('\n')}\n`;
  }

  if (socraticMode) {
    prompt += `\nBefore explaining, ask ONE short probing question to gauge understanding.\n`;
  }

  return prompt;
}

export async function streamMiniTabChat(
  context: MiniTabContext,
  userQuestion: string,
  model: LLMModel,
  socraticMode: boolean,
  callbacks: StreamCallbacks,
  abortSignal?: AbortSignal
): Promise<void> {
  const systemPrompt = buildMiniTabSystemPrompt(context, socraticMode);

  const messages: ConversationMessage[] = [
    {
      id: 'system',
      role: 'system',
      content: systemPrompt,
      timestamp: Date.now(),
    },
    // Include recent conversation context (last 10 messages)
    ...context.fullConversation.slice(-10),
    // Include mini tab history
    ...context.miniTabHistory.map((m) => ({
      id: m.id,
      role: m.role as 'user' | 'assistant',
      content: m.content,
      timestamp: m.timestamp,
    })),
    {
      id: 'user-question',
      role: 'user' as const,
      content: userQuestion,
      timestamp: Date.now(),
    },
  ];

  await streamChat(messages, model, callbacks, abortSignal);
}

// ==========================================
// Title Generation
// ==========================================

export async function generateTitle(messages: ConversationMessage[], model: LLMModel): Promise<string> {
  if (messages.length < 2) return 'New Conversation';

  try {
    const titleMessages: ConversationMessage[] = [
      {
        id: 'system',
        role: 'system',
        content: 'Generate a very short title (4-6 words max) for this conversation. Return ONLY the title text, nothing else.',
        timestamp: Date.now(),
      },
      ...messages.slice(0, 4), // Use first few messages for context
    ];

    const title = await chat(titleMessages, model);
    return title.replace(/["']/g, '').trim().slice(0, 60);
  } catch {
    // Fallback: use first few words of first user message
    const firstUserMsg = messages.find((m) => m.role === 'user');
    if (firstUserMsg) {
      return firstUserMsg.content.slice(0, 40) + (firstUserMsg.content.length > 40 ? '...' : '');
    }
    return 'New Conversation';
  }
}

// ==========================================
// Code Trace Extraction
// ==========================================

export async function extractCodeTrace(
  codeBlock: string,
  model: LLMModel
): Promise<CodeTraceData> {
  try {
    const messages: ConversationMessage[] = [
      {
        id: 'system',
        role: 'system',
        content: `Analyze this code. If it contains an iterative loop or training step, return ONLY a JSON object:
{ "variable": "string", "values": [number array], "labels": ["string array"] }
representing how the tracked variable changes per iteration.
If not applicable return { "variable": null, "values": [], "labels": [] }.
Return ONLY valid JSON, no explanation.`,
        timestamp: Date.now(),
      },
      {
        id: 'user',
        role: 'user',
        content: codeBlock,
        timestamp: Date.now(),
      },
    ];

    const response = await chat(messages, model);
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as CodeTraceData;
    }
    return { variable: null, values: [], labels: [] };
  } catch {
    return { variable: null, values: [], labels: [] };
  }
}

// ==========================================
// Quiz Generation
// ==========================================

export async function generateQuiz(
  codeBlock: string,
  explanation: string,
  model: LLMModel
): Promise<string> {
  const messages: ConversationMessage[] = [
    {
      id: 'system',
      role: 'system',
      content: `Based on the following code and explanation, generate exactly 3 multiple-choice questions to test understanding.

Return ONLY a JSON array with this format:
[{
  "question": "string",
  "options": ["A", "B", "C", "D"],
  "correctIndex": 0,
  "explanation": "string"
}]

Code:
\`\`\`
${codeBlock}
\`\`\`

Explanation:
${explanation}`,
      timestamp: Date.now(),
    },
    {
      id: 'user',
      role: 'user',
      content: 'Generate the quiz questions now.',
      timestamp: Date.now(),
    },
  ];

  return await chat(messages, model);
}

// ==========================================
// Rephrase with Analogy
// ==========================================

export async function rephraseWithAnalogy(
  originalExplanation: string,
  selectedText: string,
  model: LLMModel,
  callbacks: StreamCallbacks,
  abortSignal?: AbortSignal
): Promise<void> {
  const messages: ConversationMessage[] = [
    {
      id: 'system',
      role: 'system',
      content: 'The user did not understand the previous explanation. Rephrase it using a simple real-world analogy. Make it intuitive and memorable.',
      timestamp: Date.now(),
    },
    {
      id: 'context',
      role: 'user',
      content: `The selected text was: "${selectedText}"\n\nThe explanation was: "${originalExplanation}"\n\nPlease explain this differently using a real-world analogy.`,
      timestamp: Date.now(),
    },
  ];

  await streamChat(messages, model, callbacks, abortSignal);
}
