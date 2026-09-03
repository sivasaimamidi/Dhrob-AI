// ==========================================
// Core Message Types
// ==========================================

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  model?: string;
  isStreaming?: boolean;
  reactions?: MessageReaction;
  images?: string[]; // Base64 data URLs: data:image/...;base64,...
}

export interface MessageReaction {
  thumbsUp: boolean;
  thumbsDown: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  model: string;
  messages: ConversationMessage[];
  pinned: boolean;
}

// ==========================================
// Mini Tab Types
// ==========================================

export interface MiniTabMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface MiniTabContext {
  fullConversation: ConversationMessage[];
  fullCodeBlock: string | null;
  selectedText: string;
  selectionCharOffset: number;
  miniTabHistory: MiniTabMessage[];
  mode: 'text' | 'voice-in' | 'voice-io';
}

export interface MiniTabHistoryEntry {
  conversationId: string;
  selectionHash: string;
  selectedText: string;
  lineNumber: number;
  messages: MiniTabMessage[];
  createdAt: number;
  dotMarkerPos: DotMarkerPosition;
}

export interface DotMarkerPosition {
  messageId: string;
  charOffset: number;
  selectionLength: number;
}

export interface SelectionAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
  selectedText: string;
  messageId: string;
  codeBlockContent: string | null;
}

// ==========================================
// Voice Types
// ==========================================

export type STTStatus = 'idle' | 'listening' | 'processing' | 'error';
export type TTSStatus = 'idle' | 'speaking' | 'paused' | 'error';
export type STTEngine = 'web-speech' | 'vosk' | 'groq';
export type TTSEngine = 'web-speech' | 'kokoro';

export interface VoiceSettings {
  ttsEnabled: boolean;
  ttsSpeed: number;
  ttsVoice: string;
  ttsLanguage: string;
  sttEngine: STTEngine;
  ttsEngine: TTSEngine;
  autoDetectLanguage: boolean;
}

// ==========================================
// Settings Types
// ==========================================

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppSettings {
  theme: ThemeMode;
  defaultModel: LLMModel;
  voice: VoiceSettings;
  miniTabTimeout: 5000 | 30000 | 0;
  socraticMode: boolean;
  quizMode: boolean;
  codeTraceViz: boolean;
  analyticsDashboard: boolean;
  flashcardsEnabled: boolean;
}

// ==========================================
// LLM Types
// ==========================================

export type LLMModel =
  | 'gemini-2.5-flash'
  | 'gemini-2.5-flash-lite'
  | 'gemini-3.5-flash'
  | 'gemini-3-flash-preview'
  | 'gemini-flash-latest'
  | string;

export interface LLMStreamEvent {
  text?: string;
  done: boolean;
  error?: string;
}

export interface LLMChatOptions {
  model: LLMModel;
  stream: boolean;
  systemPrompt?: string;
  abortSignal?: AbortSignal;
}

// ==========================================
// Analytics Types
// ==========================================

export interface AnalyticsEvent {
  id?: number;
  eventType: 'mini_tab_query' | 'understood' | 'still_confused' | 'quiz_attempt' | 'voice_used';
  conversationId: string;
  selectionHash: string;
  timestamp: number;
  resolved: boolean;
}

export interface QuizResult {
  id?: number;
  conversationId: string;
  score: number;
  questions: QuizQuestion[];
  timestamp: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  selectedIndex: number | null;
  explanation: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  nextReviewDate: number;
  easeFactor: number;
  interval: number;
  repetitions: number;
}

// ==========================================
// Admin Types
// ==========================================

export interface FeatureFlags {
  socraticMode: boolean;
  quizMode: boolean;
  codeTraceViz: boolean;
  analyticsDashboard: boolean;
  flashcards: boolean;
}

export interface Announcement {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'success';
  active: boolean;
  createdAt: number;
  dismissedBy: string[];
}

// ==========================================
// Code Trace Types
// ==========================================

export interface CodeTraceData {
  variable: string | null;
  values: number[];
  labels: string[];
}

// ==========================================
// Route Types
// ==========================================

export interface RouteConfig {
  path: string;
  title: string;
  requiresAuth: boolean;
  requiresAdmin: boolean;
}
