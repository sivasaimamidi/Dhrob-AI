/**
 * LLM Service — all LLM calls go through this single service.
 * Proxies requests to Vercel Serverless Function /api/chat.
 */

import type { ConversationMessage, LLMModel, MiniTabContext, CodeTraceData } from '../types';

export interface StreamCallbacks {
  onToken: (token: string) => void;
  onComplete: (fullText: string) => void;
  onError: (error: string) => void;
}

function formatMessageForApi(msg: ConversationMessage) {
  if (msg.images && msg.images.length > 0) {
    const parts: Array<{ type: string; text?: string; image_url?: { url: string } }> = [];
    if (msg.content) {
      parts.push({ type: 'text', text: msg.content });
    } else {
      parts.push({ type: 'text', text: 'Describe and analyze this image.' });
    }
    for (const imgUrl of msg.images) {
      parts.push({
        type: 'image_url',
        image_url: { url: imgUrl },
      });
    }
    return {
      role: msg.role as 'user' | 'assistant' | 'system',
      content: parts,
    };
  }
  return {
    role: msg.role as 'user' | 'assistant' | 'system',
    content: msg.content,
  };
}

export async function streamChat(
  messages: ConversationMessage[],
  model: LLMModel,
  callbacks: StreamCallbacks,
  abortSignal?: AbortSignal
): Promise<void> {
  const apiMessages = messages.map(formatMessageForApi);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: apiMessages,
        stream: true,
      }),
      signal: abortSignal,
    });

    if (!response.ok) {
      const errText = await response.text();
      let errMsg = `API error: ${response.statusText}`;
      try {
        const parsed = JSON.parse(errText);
        if (parsed.error) errMsg = parsed.error;
      } catch {
        if (errText) errMsg = errText;
      }
      throw new Error(errMsg);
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
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return;
    }
    const message = err instanceof Error ? err.message : 'An unknown error occurred';
    callbacks.onError(message);
  }
}

export async function chat(
  messages: ConversationMessage[],
  model: LLMModel,
  abortSignal?: AbortSignal
): Promise<string> {
  const apiMessages = messages.map(formatMessageForApi);

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: apiMessages,
      stream: false,
    }),
    signal: abortSignal,
  });

  if (!response.ok) {
    const errText = await response.text();
    let errMsg = `API error: ${response.statusText}`;
    try {
      const parsed = JSON.parse(errText);
      if (parsed.error) errMsg = parsed.error;
    } catch {
      if (errText) errMsg = errText;
    }
    throw new Error(errMsg);
  }

  const data = await response.json();
  return data.choices[0].message.content;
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
    ...context.fullConversation.slice(-10),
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

export async function generateTitle(
  messages: ConversationMessage[],
  model: LLMModel,
  abortSignal?: AbortSignal
): Promise<string> {
  const firstUserMsg = messages.find((m) => m.role === 'user');
  if (!firstUserMsg || !firstUserMsg.content.trim()) return 'New Conversation';

  try {
    const titleMessages: ConversationMessage[] = [
      {
        id: 'system',
        role: 'system',
        content: 'Generate a short, descriptive title (3 to 6 words maximum) summarizing the topic of this conversation. Do not use quotes, punctuation, or formatting. Return ONLY the title text and nothing else.',
        timestamp: Date.now(),
      },
      ...messages.slice(0, 4),
    ];

    const title = await chat(titleMessages, model, abortSignal);
    const cleaned = title.replace(/["'*_#`]/g, '').trim().slice(0, 50);
    if (cleaned && cleaned.length >= 3 && !cleaned.toLowerCase().includes('error')) {
      return cleaned;
    }
    return firstUserMsg.content.trim().replace(/\n+/g, ' ').slice(0, 40);
  } catch {
    return firstUserMsg.content.trim().replace(/\n+/g, ' ').slice(0, 40);
  }
}

export async function extractCodeTrace(
  codeBlock: string,
  model: LLMModel,
  abortSignal?: AbortSignal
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

    const response = await chat(messages, model, abortSignal);
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as CodeTraceData;
    }
    return { variable: null, values: [], labels: [] };
  } catch {
    return { variable: null, values: [], labels: [] };
  }
}

export async function generateQuiz(
  codeBlock: string,
  explanation: string,
  model: LLMModel,
  abortSignal?: AbortSignal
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

  return await chat(messages, model, abortSignal);
}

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
