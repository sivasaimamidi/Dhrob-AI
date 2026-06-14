// Puter.js global type declarations

interface PuterAIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface PuterAIStreamChunk {
  text?: string;
  toString(): string;
}

interface PuterAIStreamResponse {
  [Symbol.asyncIterator](): AsyncIterator<PuterAIStreamChunk>;
}

interface PuterAIChatOptions {
  model?: string;
  stream?: boolean;
}

interface PuterAIChatResult {
  message: {
    content: string;
    role: string;
  };
}

interface PuterAI {
  chat(
    messagesOrPrompt: PuterAIMessage[] | string,
    options?: PuterAIChatOptions
  ): Promise<PuterAIChatResult | PuterAIStreamResponse>;
}

interface PuterAuth {
  signIn(): Promise<void>;
  signOut(): Promise<void>;
  isSignedIn(): boolean;
  getUser(): Promise<{ username: string; email?: string } | null>;
}

interface Puter {
  ai: PuterAI;
  auth: PuterAuth;
  print(msg: string): void;
}

interface Window {
  puter: Puter;
}
