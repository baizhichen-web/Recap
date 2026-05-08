import type { Book, KnowledgeCard, AppSettings, Highlight, Summary } from '@/types';
import { mockApi } from './mockApi';

let isTauriAvailable = false;
try {
  isTauriAvailable = typeof window !== 'undefined' && '__TAURI__' in window;
} catch {
  isTauriAvailable = false;
}

const createTauriApi = async () => {
  try {
    const { invoke } = await import('@tauri-apps/api/core');
    return {
      books: {
        getList: async (): Promise<Book[]> => invoke<Book[]>('get_books'),
        add: async (book: Partial<Book>): Promise<Book> => invoke<Book>('add_book', { book }),
        update: async (bookId: string, updates: Partial<Book>): Promise<Book> => 
          invoke<Book>('update_book', { bookId, updates }),
        delete: async (bookId: string): Promise<boolean> => invoke<boolean>('delete_book', { bookId }),
      },
      
      highlights: {
        add: async (bookId: string, highlight: Omit<Highlight, 'id' | 'timestamp'>): Promise<Highlight> =>
          invoke<Highlight>('add_highlight', { bookId, highlight }),
        update: async (bookId: string, highlightId: string, updates: Partial<Highlight>): Promise<Highlight> =>
          invoke<Highlight>('update_highlight', { bookId, highlightId, updates }),
        delete: async (bookId: string, highlightId: string): Promise<boolean> =>
          invoke<boolean>('delete_highlight', { bookId, highlightId }),
      },
      
      summaries: {
        add: async (bookId: string, summary: Omit<Summary, 'id' | 'timestamp'>): Promise<Summary> =>
          invoke<Summary>('add_summary', { bookId, summary }),
        update: async (bookId: string, summaryId: string, updates: Partial<Summary>): Promise<Summary> =>
          invoke<Summary>('update_summary', { bookId, summaryId, updates }),
        delete: async (bookId: string, summaryId: string): Promise<boolean> =>
          invoke<boolean>('delete_summary', { bookId, summaryId }),
      },
      
      cards: {
        getList: async (): Promise<KnowledgeCard[]> => invoke<KnowledgeCard[]>('get_cards'),
        getRandom: async (): Promise<KnowledgeCard | null> => 
          invoke<KnowledgeCard | null>('get_random_card'),
        add: async (card: Partial<KnowledgeCard>): Promise<KnowledgeCard> => 
          invoke<KnowledgeCard>('add_card', { card }),
        update: async (cardId: string, updates: Partial<KnowledgeCard>): Promise<KnowledgeCard> => 
          invoke<KnowledgeCard>('update_card', { cardId, updates }),
        markMastered: async (cardId: string): Promise<KnowledgeCard> => 
          invoke<KnowledgeCard>('mark_card_mastered', { cardId }),
        delete: async (cardId: string): Promise<boolean> => invoke<boolean>('delete_card', { cardId }),
      },
      
      fs: {
        selectDirectory: async (): Promise<string | null> => 
          invoke<string | null>('select_directory'),
        pickFile: async (): Promise<string | null> =>
          invoke<string | null>('pick_file'),
        readTextFile: async (path: string): Promise<string> =>
          invoke<string>('read_text_file', { path }),
        listMarkdownFiles: async (path: string): Promise<string[]> =>
          invoke<string[]>('list_markdown_files', { path }),
        saveTextFile: async (path: string, content: string): Promise<void> =>
          invoke<void>('save_text_file', { path, content }),
        scanDirectory: async (path: string): Promise<Book[]> => 
          invoke<Book[]>('scan_directory', { path }),
      },
      
      settings: {
        get: async (): Promise<AppSettings> => invoke<AppSettings>('get_settings'),
        update: async (settings: AppSettings): Promise<AppSettings> => 
          invoke<AppSettings>('update_settings', { settings }),
      },
    };
  } catch {
    return null;
  }
};

let apiInstance: any = null;

export const getApi = async () => {
  if (apiInstance) return apiInstance;
  
  if (isTauriAvailable) {
    const tauriApi = await createTauriApi();
    if (tauriApi) {
      apiInstance = tauriApi;
      return apiInstance;
    }
  }
  
  apiInstance = mockApi;
  return apiInstance;
};

export const isTauri = isTauriAvailable;

export const tauriFs = {
  selectDirectory: async (): Promise<string | null> => {
    if (!isTauriAvailable) return null;
    const { invoke } = await import('@tauri-apps/api/core');
    return invoke<string | null>('select_directory');
  },
  pickFile: async (): Promise<string | null> => {
    if (!isTauriAvailable) return null;
    const { invoke } = await import('@tauri-apps/api/core');
    return invoke<string | null>('pick_file');
  },
  readTextFile: async (path: string): Promise<string> => {
    if (!isTauriAvailable) throw new Error('Tauri 不可用');
    const { invoke } = await import('@tauri-apps/api/core');
    return invoke<string>('read_text_file', { path });
  },
  listMarkdownFiles: async (path: string): Promise<string[]> => {
    if (!isTauriAvailable) throw new Error('Tauri 不可用');
    const { invoke } = await import('@tauri-apps/api/core');
    return invoke<string[]>('list_markdown_files', { path });
  },
  saveTextFile: async (path: string, content: string): Promise<void> => {
    if (!isTauriAvailable) throw new Error('Tauri 不可用');
    const { invoke } = await import('@tauri-apps/api/core');
    return invoke<void>('save_text_file', { path, content });
  },
  saveFileDialog: async (defaultName: string, content: string): Promise<boolean> => {
    if (!isTauriAvailable) throw new Error('Tauri 不可用');
    const { invoke } = await import('@tauri-apps/api/core');
    return invoke<boolean>('save_file_dialog', { defaultName, content });
  },
};

export const api = mockApi;
