/**
 * IndexedDB service using idb library.
 * All client-side persistent storage for conversations, mini tab history,
 * analytics events, quiz results, and flashcards.
 */

import { openDB, type IDBPDatabase } from 'idb';
import type {
  Conversation,
  MiniTabHistoryEntry,
  AnalyticsEvent,
  QuizResult,
  Flashcard,
} from '../types';

const DB_NAME = 'dhrobai_db';
const DB_VERSION = 1;

interface DhrobAIDB {
  conversations: {
    key: string;
    value: Conversation;
    indexes: { updatedAt: number };
  };
  mini_tab_history: {
    key: string;
    value: MiniTabHistoryEntry;
    indexes: { conversationId: string };
  };
  analytics_events: {
    key: number;
    value: AnalyticsEvent;
    indexes: { conversationId: string; timestamp: number };
  };
  quiz_results: {
    key: number;
    value: QuizResult;
    indexes: { conversationId: string };
  };
  flashcards: {
    key: string;
    value: Flashcard;
    indexes: { nextReviewDate: number };
  };
}

let dbPromise: Promise<IDBPDatabase<DhrobAIDB>> | null = null;
let isIndexedDBAvailable = true;

function getDB(): Promise<IDBPDatabase<DhrobAIDB>> {
  if (!dbPromise) {
    dbPromise = openDB<DhrobAIDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Conversations store
        if (!db.objectStoreNames.contains('conversations')) {
          const convStore = db.createObjectStore('conversations', { keyPath: 'id' });
          convStore.createIndex('updatedAt', 'updatedAt');
        }

        // Mini tab history store
        if (!db.objectStoreNames.contains('mini_tab_history')) {
          const miniStore = db.createObjectStore('mini_tab_history', { keyPath: 'selectionHash' });
          miniStore.createIndex('conversationId', 'conversationId');
        }

        // Analytics events store
        if (!db.objectStoreNames.contains('analytics_events')) {
          const analyticsStore = db.createObjectStore('analytics_events', {
            keyPath: 'id',
            autoIncrement: true,
          });
          analyticsStore.createIndex('conversationId', 'conversationId');
          analyticsStore.createIndex('timestamp', 'timestamp');
        }

        // Quiz results store
        if (!db.objectStoreNames.contains('quiz_results')) {
          const quizStore = db.createObjectStore('quiz_results', {
            keyPath: 'id',
            autoIncrement: true,
          });
          quizStore.createIndex('conversationId', 'conversationId');
        }

        // Flashcards store
        if (!db.objectStoreNames.contains('flashcards')) {
          const flashStore = db.createObjectStore('flashcards', { keyPath: 'id' });
          flashStore.createIndex('nextReviewDate', 'nextReviewDate');
        }
      },
    }).catch((err) => {
      console.error('Failed to open IndexedDB:', err);
      isIndexedDBAvailable = false;
      throw err;
    });
  }
  return dbPromise;
}

/**
 * Check if IndexedDB is available (blocked in some private/incognito modes).
 */
export async function checkIndexedDBAvailability(): Promise<boolean> {
  try {
    await getDB();
    return true;
  } catch {
    isIndexedDBAvailable = false;
    return false;
  }
}

export function getIsIndexedDBAvailable(): boolean {
  return isIndexedDBAvailable;
}

// ==========================================
// Conversations CRUD
// ==========================================

export async function saveConversation(conversation: Conversation): Promise<void> {
  try {
    const db = await getDB();
    await db.put('conversations', conversation);
  } catch (err) {
    console.error('Failed to save conversation:', err);
    throw err;
  }
}

export async function getConversation(id: string): Promise<Conversation | undefined> {
  try {
    const db = await getDB();
    return await db.get('conversations', id);
  } catch (err) {
    console.error('Failed to get conversation:', err);
    return undefined;
  }
}

export async function getAllConversations(): Promise<Conversation[]> {
  try {
    const db = await getDB();
    const conversations = await db.getAllFromIndex('conversations', 'updatedAt');
    return conversations.reverse(); // Most recent first
  } catch (err) {
    console.error('Failed to get all conversations:', err);
    return [];
  }
}

export async function deleteConversation(id: string): Promise<void> {
  try {
    const db = await getDB();
    await db.delete('conversations', id);
    // Also delete associated mini tab history
    const miniTabEntries = await getMiniTabHistoryByConversation(id);
    const tx = db.transaction('mini_tab_history', 'readwrite');
    for (const entry of miniTabEntries) {
      await tx.store.delete(entry.selectionHash);
    }
    await tx.done;
  } catch (err) {
    console.error('Failed to delete conversation:', err);
    throw err;
  }
}

// ==========================================
// Mini Tab History CRUD
// ==========================================

export async function saveMiniTabHistory(entry: MiniTabHistoryEntry): Promise<void> {
  try {
    const db = await getDB();
    await db.put('mini_tab_history', entry);
  } catch (err) {
    console.error('Failed to save mini tab history:', err);
    throw err;
  }
}

export async function getMiniTabHistory(selectionHash: string): Promise<MiniTabHistoryEntry | undefined> {
  try {
    const db = await getDB();
    return await db.get('mini_tab_history', selectionHash);
  } catch (err) {
    console.error('Failed to get mini tab history:', err);
    return undefined;
  }
}

export async function getMiniTabHistoryByConversation(conversationId: string): Promise<MiniTabHistoryEntry[]> {
  try {
    const db = await getDB();
    return await db.getAllFromIndex('mini_tab_history', 'conversationId', conversationId);
  } catch (err) {
    console.error('Failed to get mini tab history:', err);
    return [];
  }
}

// ==========================================
// Analytics Events CRUD
// ==========================================

export async function saveAnalyticsEvent(event: AnalyticsEvent): Promise<void> {
  try {
    const db = await getDB();
    await db.add('analytics_events', event);
  } catch (err) {
    console.error('Failed to save analytics event:', err);
  }
}

export async function getAnalyticsEvents(): Promise<AnalyticsEvent[]> {
  try {
    const db = await getDB();
    return await db.getAllFromIndex('analytics_events', 'timestamp');
  } catch (err) {
    console.error('Failed to get analytics events:', err);
    return [];
  }
}

export async function getAnalyticsEventsByConversation(conversationId: string): Promise<AnalyticsEvent[]> {
  try {
    const db = await getDB();
    return await db.getAllFromIndex('analytics_events', 'conversationId', conversationId);
  } catch (err) {
    console.error('Failed to get analytics events:', err);
    return [];
  }
}

// ==========================================
// Quiz Results CRUD
// ==========================================

export async function saveQuizResult(result: QuizResult): Promise<void> {
  try {
    const db = await getDB();
    await db.add('quiz_results', result);
  } catch (err) {
    console.error('Failed to save quiz result:', err);
  }
}

export async function getQuizResults(conversationId: string): Promise<QuizResult[]> {
  try {
    const db = await getDB();
    return await db.getAllFromIndex('quiz_results', 'conversationId', conversationId);
  } catch (err) {
    console.error('Failed to get quiz results:', err);
    return [];
  }
}

// ==========================================
// Flashcards CRUD
// ==========================================

export async function saveFlashcard(card: Flashcard): Promise<void> {
  try {
    const db = await getDB();
    await db.put('flashcards', card);
  } catch (err) {
    console.error('Failed to save flashcard:', err);
  }
}

export async function getFlashcardsDue(): Promise<Flashcard[]> {
  try {
    const db = await getDB();
    const all = await db.getAllFromIndex('flashcards', 'nextReviewDate');
    return all.filter((card) => card.nextReviewDate <= Date.now());
  } catch (err) {
    console.error('Failed to get due flashcards:', err);
    return [];
  }
}

export async function getAllFlashcards(): Promise<Flashcard[]> {
  try {
    const db = await getDB();
    return await db.getAll('flashcards');
  } catch (err) {
    console.error('Failed to get all flashcards:', err);
    return [];
  }
}

export async function deleteFlashcard(id: string): Promise<void> {
  try {
    const db = await getDB();
    await db.delete('flashcards', id);
  } catch (err) {
    console.error('Failed to delete flashcard:', err);
  }
}

// ==========================================
// Bulk Operations
// ==========================================

export async function exportAllData(): Promise<{
  conversations: Conversation[];
  miniTabHistory: MiniTabHistoryEntry[];
  flashcards: Flashcard[];
}> {
  const db = await getDB();
  const [conversations, miniTabHistory, flashcards] = await Promise.all([
    db.getAll('conversations'),
    db.getAll('mini_tab_history'),
    db.getAll('flashcards'),
  ]);
  return { conversations, miniTabHistory, flashcards };
}

export async function clearAllData(): Promise<void> {
  const db = await getDB();
  const storeNames: Array<'conversations' | 'mini_tab_history' | 'analytics_events' | 'quiz_results' | 'flashcards'> = [
    'conversations',
    'mini_tab_history',
    'analytics_events',
    'quiz_results',
    'flashcards',
  ];
  for (const storeName of storeNames) {
    const tx = db.transaction(storeName, 'readwrite');
    await tx.store.clear();
    await tx.done;
  }

  // Also clear localStorage
  localStorage.removeItem('dhrobai_settings');
  localStorage.removeItem('dhrobai_theme');
}
