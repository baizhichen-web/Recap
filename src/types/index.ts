export interface Highlight {
  id: string;
  content: string;
  chapter?: string;
  page?: number;
  timestamp: string;
  color?: string;
}

export interface Summary {
  id: string;
  content: string;
  chapter?: string;
  timestamp: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  cover_image?: string;
  description?: string;
  tags: string[];
  reading_status: string;
  notes?: string;
  file_path?: string;
  highlights: Highlight[];
  summaries: Summary[];
  created_at: string;
  updated_at: string;
}

export interface KnowledgeCard {
  id: string;
  book_id: string;
  book_title?: string;
  card_type: string;
  front: string;
  back: string;
  reflection?: string;
  tags: string[];
  mastered: boolean;
  highlight_id?: string;
  created_at: string;
  updated_at: string;
}

export interface AppSettings {
  books_directory?: string;
  knowledge_base_directory?: string;
  auto_save: boolean;
}
