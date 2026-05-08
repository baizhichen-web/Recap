import type { Book, KnowledgeCard, AppSettings, Highlight, Summary } from '@/types';

const STORAGE_KEYS = {
  BOOKS: 'reading-reviewer-books',
  CARDS: 'reading-reviewer-cards',
  SETTINGS: 'reading-reviewer-settings',
};

const generateId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

const getSampleHighlights = (): Highlight[] => [
  {
    id: generateId(),
    content: '深度工作是在无干扰的状态下专注进行职业活动，使个人的认知能力达到极限。',
    chapter: '第一章：深度工作的价值',
    page: 15,
    timestamp: now(),
    color: 'yellow',
  },
  {
    id: generateId(),
    content: '深度工作能够创造新价值，提升技能，而且难以复制。',
    chapter: '第一章：深度工作的价值',
    page: 18,
    timestamp: now(),
    color: 'yellow',
  },
  {
    id: generateId(),
    content: '高质量的工作产出 = 时间 × 专注度',
    chapter: '第二章：深度工作的规则',
    page: 45,
    timestamp: now(),
    color: 'green',
  },
];

const getSampleSummaries = (): Summary[] => [
  {
    id: generateId(),
    content: '本书提出深度工作的概念，强调在分心的世界中保持专注的重要性。作者认为深度工作是一种稀缺能力，能够带来巨大的职业回报。',
    chapter: '第一章总结',
    timestamp: now(),
  },
];

const getSampleBooks = (): Book[] => [
  {
    id: generateId(),
    title: '深度工作',
    author: '卡尔·纽波特',
    tags: ['productivity', '专注'],
    reading_status: 'completed',
    description: '如何在分心的世界里专注地工作',
    highlights: getSampleHighlights(),
    summaries: getSampleSummaries(),
    created_at: now(),
    updated_at: now(),
  },
  {
    id: generateId(),
    title: '原子习惯',
    author: '詹姆斯·克利尔',
    tags: ['习惯', '自我提升'],
    reading_status: 'reading',
    description: '微小改变带来惊人结果',
    highlights: [],
    summaries: [],
    created_at: now(),
    updated_at: now(),
  },
  {
    id: generateId(),
    title: '思考，快与慢',
    author: '丹尼尔·卡尼曼',
    tags: ['心理学', '决策'],
    reading_status: 'to-read',
    highlights: [],
    summaries: [],
    created_at: now(),
    updated_at: now(),
  },
];

const getSampleCards = (books: Book[]): KnowledgeCard[] => {
  const book1 = books[0];
  const book2 = books[1];
  
  return [
    {
      id: generateId(),
      book_id: book1.id,
      book_title: book1.title,
      card_type: 'concept',
      front: '什么是深度工作？',
      back: '深度工作是在无干扰的状态下专注进行职业活动，使个人的认知能力达到极限。这种努力能够创造新价值，提升技能，而且难以复制。',
      tags: ['核心概念'],
      mastered: false,
      highlight_id: book1.highlights[0]?.id,
      created_at: now(),
      updated_at: now(),
    },
    {
      id: generateId(),
      book_id: book1.id,
      book_title: book1.title,
      card_type: 'quote',
      front: '深度工作的两大核心能力是什么？',
      back: '1. 迅速掌握困难事物的能力\n2. 以精英级别质量和速度完成工作的能力',
      tags: ['核心观点'],
      mastered: false,
      created_at: now(),
      updated_at: now(),
    },
    {
      id: generateId(),
      book_id: book2.id,
      book_title: book2.title,
      card_type: 'concept',
      front: '习惯形成的四个步骤是什么？',
      back: '1. 提示（触发）\n2. 渴求（动机）\n3. 反应（行为）\n4. 奖励（回报）',
      tags: ['核心概念'],
      mastered: true,
      created_at: now(),
      updated_at: now(),
    },
  ];
};

export const mockApi = {
  books: {
    getList: async (): Promise<Book[]> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      let books = JSON.parse(localStorage.getItem(STORAGE_KEYS.BOOKS) || 'null');
      if (!books) {
        books = getSampleBooks();
        localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
      }
      return books;
    },
    
    add: async (book: Partial<Book>): Promise<Book> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const books = await mockApi.books.getList();
      const newBook: Book = {
        id: generateId(),
        title: book.title || '未命名书籍',
        author: book.author || '',
        tags: book.tags || [],
        reading_status: book.reading_status || 'to-read',
        description: book.description,
        cover_image: book.cover_image,
        file_path: book.file_path,
        notes: book.notes,
        highlights: book.highlights || [],
        summaries: book.summaries || [],
        created_at: now(),
        updated_at: now(),
      };
      books.push(newBook);
      localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
      return newBook;
    },
    
    update: async (bookId: string, updates: Partial<Book>): Promise<Book> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const books = await mockApi.books.getList();
      const index = books.findIndex(b => b.id === bookId);
      if (index === -1) throw new Error('Book not found');
      books[index] = { ...books[index], ...updates, updated_at: now() };
      localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
      return books[index];
    },
    
    delete: async (bookId: string): Promise<boolean> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const books = await mockApi.books.getList();
      const filtered = books.filter(b => b.id !== bookId);
      localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(filtered));
      
      const cards = await mockApi.cards.getList();
      const filteredCards = cards.filter(c => c.book_id !== bookId);
      localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(filteredCards));
      
      return true;
    },
  },
  
  highlights: {
    add: async (bookId: string, highlight: Omit<Highlight, 'id' | 'timestamp'>): Promise<Highlight> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const books = await mockApi.books.getList();
      const bookIndex = books.findIndex(b => b.id === bookId);
      if (bookIndex === -1) throw new Error('Book not found');
      
      const newHighlight: Highlight = {
        id: generateId(),
        ...highlight,
        timestamp: now(),
      };
      
      books[bookIndex].highlights.push(newHighlight);
      books[bookIndex].updated_at = now();
      localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
      
      return newHighlight;
    },
    
    update: async (bookId: string, highlightId: string, updates: Partial<Highlight>): Promise<Highlight> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const books = await mockApi.books.getList();
      const bookIndex = books.findIndex(b => b.id === bookId);
      if (bookIndex === -1) throw new Error('Book not found');
      
      const highlightIndex = books[bookIndex].highlights.findIndex(h => h.id === highlightId);
      if (highlightIndex === -1) throw new Error('Highlight not found');
      
      books[bookIndex].highlights[highlightIndex] = {
        ...books[bookIndex].highlights[highlightIndex],
        ...updates,
      };
      books[bookIndex].updated_at = now();
      localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
      
      return books[bookIndex].highlights[highlightIndex];
    },
    
    delete: async (bookId: string, highlightId: string): Promise<boolean> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const books = await mockApi.books.getList();
      const bookIndex = books.findIndex(b => b.id === bookId);
      if (bookIndex === -1) throw new Error('Book not found');
      
      books[bookIndex].highlights = books[bookIndex].highlights.filter(h => h.id !== highlightId);
      books[bookIndex].updated_at = now();
      localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
      
      return true;
    },
  },
  
  summaries: {
    add: async (bookId: string, summary: Omit<Summary, 'id' | 'timestamp'>): Promise<Summary> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const books = await mockApi.books.getList();
      const bookIndex = books.findIndex(b => b.id === bookId);
      if (bookIndex === -1) throw new Error('Book not found');
      
      const newSummary: Summary = {
        id: generateId(),
        ...summary,
        timestamp: now(),
      };
      
      books[bookIndex].summaries.push(newSummary);
      books[bookIndex].updated_at = now();
      localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
      
      return newSummary;
    },
    
    update: async (bookId: string, summaryId: string, updates: Partial<Summary>): Promise<Summary> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const books = await mockApi.books.getList();
      const bookIndex = books.findIndex(b => b.id === bookId);
      if (bookIndex === -1) throw new Error('Book not found');
      
      const summaryIndex = books[bookIndex].summaries.findIndex(s => s.id === summaryId);
      if (summaryIndex === -1) throw new Error('Summary not found');
      
      books[bookIndex].summaries[summaryIndex] = {
        ...books[bookIndex].summaries[summaryIndex],
        ...updates,
      };
      books[bookIndex].updated_at = now();
      localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
      
      return books[bookIndex].summaries[summaryIndex];
    },
    
    delete: async (bookId: string, summaryId: string): Promise<boolean> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const books = await mockApi.books.getList();
      const bookIndex = books.findIndex(b => b.id === bookId);
      if (bookIndex === -1) throw new Error('Book not found');
      
      books[bookIndex].summaries = books[bookIndex].summaries.filter(s => s.id !== summaryId);
      books[bookIndex].updated_at = now();
      localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
      
      return true;
    },
  },
  
  cards: {
    getList: async (): Promise<KnowledgeCard[]> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      let cards = JSON.parse(localStorage.getItem(STORAGE_KEYS.CARDS) || 'null');
      if (!cards) {
        const books = await mockApi.books.getList();
        cards = getSampleCards(books);
        localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(cards));
      }
      return cards;
    },
    
    getRandom: async (): Promise<KnowledgeCard | null> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const cards = await mockApi.cards.getList();
      const unmastered = cards.filter(c => !c.mastered);
      if (unmastered.length === 0) return null;
      return unmastered[Math.floor(Math.random() * unmastered.length)];
    },
    
    add: async (card: Partial<KnowledgeCard>): Promise<KnowledgeCard> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const cards = await mockApi.cards.getList();
      const newCard: KnowledgeCard = {
        id: generateId(),
        book_id: card.book_id || '',
        book_title: card.book_title,
        card_type: card.card_type || 'concept',
        front: card.front || '',
        back: card.back || '',
        reflection: card.reflection,
        tags: card.tags || [],
        mastered: false,
        highlight_id: card.highlight_id,
        created_at: now(),
        updated_at: now(),
      };
      cards.push(newCard);
      localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(cards));
      return newCard;
    },
    
    update: async (cardId: string, updates: Partial<KnowledgeCard>): Promise<KnowledgeCard> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const cards = await mockApi.cards.getList();
      const index = cards.findIndex(c => c.id === cardId);
      if (index === -1) throw new Error('Card not found');
      cards[index] = { ...cards[index], ...updates, updated_at: now() };
      localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(cards));
      return cards[index];
    },
    
    markMastered: async (cardId: string): Promise<KnowledgeCard> => {
      return mockApi.cards.update(cardId, { mastered: true });
    },
    
    delete: async (cardId: string): Promise<boolean> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const cards = await mockApi.cards.getList();
      const filtered = cards.filter(c => c.id !== cardId);
      localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(filtered));
      return true;
    },
  },
  
  fs: {
    selectDirectory: async (): Promise<string | null> => {
      alert('在完整版中，这里会打开目录选择对话框。\n在演示版中，我们将模拟添加一些书籍。');
      return null;
    },
    
    scanDirectory: async (path: string): Promise<Book[]> => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return [];
    },
  },
  
  settings: {
    get: async (): Promise<AppSettings> => {
      await new Promise(resolve => setTimeout(resolve, 200));
      const settings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || 'null');
      return settings || { auto_save: true };
    },
    
    update: async (settings: AppSettings): Promise<AppSettings> => {
      await new Promise(resolve => setTimeout(resolve, 200));
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      return settings;
    },
  },
};
