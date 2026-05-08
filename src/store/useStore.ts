import { create } from 'zustand';
import type { Book, KnowledgeCard, AppSettings } from '@/types';

interface AppState {
  books: Book[];
  cards: KnowledgeCard[];
  currentCard: KnowledgeCard | null;
  settings: AppSettings | null;
  loading: boolean;
  activeTab: 'books' | 'cards' | 'settings';
  showAddBook: boolean;
  
  setBooks: (books: Book[]) => void;
  setCards: (cards: KnowledgeCard[]) => void;
  setCurrentCard: (card: KnowledgeCard | null) => void;
  setSettings: (settings: AppSettings) => void;
  setLoading: (loading: boolean) => void;
  setActiveTab: (tab: 'books' | 'cards' | 'settings') => void;
  setShowAddBook: (show: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  books: [],
  cards: [],
  currentCard: null,
  settings: null,
  loading: false,
  activeTab: 'cards',
  showAddBook: false,
  
  setBooks: (books) => set({ books }),
  setCards: (cards) => set({ cards }),
  setCurrentCard: (currentCard) => set({ currentCard }),
  setSettings: (settings) => set({ settings }),
  setLoading: (loading) => set({ loading }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setShowAddBook: (showAddBook) => set({ showAddBook }),
}));
