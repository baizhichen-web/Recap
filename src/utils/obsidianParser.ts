import type { Highlight, Summary, KnowledgeCard } from '@/types';

export interface ObsidianVault {
  path: string;
  raw: {
    books: string;
    articles: string;
    papers: string;
    transcripts: string;
    archive: string;
  };
  wiki: {
    concepts: string;
    entities: string;
    sources: string;
    syntheses: string;
    reviews: string;
  };
  notes: string;
}

export interface ObsidianBook {
  id: string;
  title: string;
  author: string;
  date?: string;
  publisher?: string;
  isbn?: string;
  tags: string[];
  source_path: string;
  category: 'book' | 'article' | 'paper' | 'transcript';
  keyQuotes: ObsidianKeyQuote[];
  reflections: string[];
  links: string[];
}

export interface ObsidianKeyQuote {
  id: string;
  content: string;
  context?: string;
  links: string[];
}

export interface ObsidianConcept {
  id: string;
  title: string;
  definition: string;
  keySources: string[];
  relatedConcepts: string[];
  tags: string[];
  dateCreated: string;
  lastUpdated: string;
  source_path: string;
}

export interface ObsidianSource {
  id: string;
  title: string;
  type: 'article' | 'paper' | 'transcript' | 'video' | 'note' | 'book';
  author?: string;
  date: string;
  source_url?: string;
  oneLineSummary: string;
  keyQuotes: ObsidianKeyQuote[];
  reflections: string[];
  links: string[];
  tags: string[];
  source_path: string;
}

export interface ReviewRecord {
  id: string;
  card_id: string;
  source_path: string;
  review_date: string;
  result: 'correct' | 'incorrect' | 'skipped';
  mastery_level: number;
}

export const getObsidianVault = (basePath: string): ObsidianVault => {
  const sep = basePath.includes('\\') ? '\\' : '/';
  const join = (...parts: string[]) => parts.join(sep);
  return {
    path: basePath,
    raw: {
      books: join(basePath, 'raw', '05-books'),
      articles: join(basePath, 'raw', '01-articles'),
      papers: join(basePath, 'raw', '02-papers'),
      transcripts: join(basePath, 'raw', '03-transcripts'),
      archive: join(basePath, 'raw', '09-archive'),
    },
    wiki: {
      concepts: join(basePath, 'wiki', 'concepts'),
      entities: join(basePath, 'wiki', 'entities'),
      sources: join(basePath, 'wiki', 'sources'),
      syntheses: join(basePath, 'wiki', 'syntheses'),
      reviews: join(basePath, 'wiki', 'reviews'),
    },
    notes: join(basePath, 'notes'),
  };
};

export function generateId(): string {
  return crypto.randomUUID();
}

export function parseFrontMatter(content: string): { data: Record<string, any>; body: string } {
  const frontMatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
  const match = content.match(frontMatterRegex);
  
  if (!match) {
    return { data: {}, body: content };
  }
  
  const [, frontMatterStr, body] = match;
  const data: Record<string, any> = {};
  
  const lines = frontMatterStr.split('\n');
  let currentKey = '';
  let currentArray: string[] = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    if (trimmed.startsWith('#') || trimmed === '') continue;
    
    const colonIndex = trimmed.indexOf(':');
    if (colonIndex > 0) {
      if (currentKey) {
        data[currentKey] = currentArray.length > 0 ? currentArray : data[currentKey];
      }
      
      currentKey = trimmed.substring(0, colonIndex).trim();
      const value = trimmed.substring(colonIndex + 1).trim();
      
      if (value.startsWith('[') && value.endsWith(']')) {
        currentArray = value.slice(1, -1).split(',').map(v => v.trim().replace(/^['"]|['"]$/g, ''));
        data[currentKey] = currentArray;
        currentArray = [];
      } else if (value) {
        data[currentKey] = value.replace(/^['"]|['"]$/g, '');
      } else {
        currentArray = [];
      }
    } else if (trimmed.startsWith('-') && currentKey) {
      currentArray.push(trimmed.substring(1).trim().replace(/^['"]|['"]$/g, ''));
    }
  }
  
  if (currentKey) {
    data[currentKey] = currentArray.length > 0 ? currentArray : data[currentKey];
  }
  
  return { data, body };
}

export function extractKeyQuotes(body: string): ObsidianKeyQuote[] {
  const quotes: ObsidianKeyQuote[] = [];
  
  const sectionMatch = body.match(/##\s*关键摘录\n([\s\S]*?)(?=\n##|\n#|$)/);
  if (!sectionMatch) return quotes;
  
  const quotesSection = sectionMatch[1];
  const quoteBlocks = quotesSection.match(/>([^<]+)/g) || [];
  
  let currentLinks: string[] = [];
  let currentContext = '';
  
  for (const block of quoteBlocks) {
    const content = block.substring(1).trim();
    
    if (content.startsWith('[[')) {
      const linkMatches = content.match(/\[\[([^\]]+)\]\]/g) || [];
      currentLinks = linkMatches.map(link => {
        const inner = link.match(/\[\[([^\]]+)\]\]/)?.[1] || '';
        return inner;
      });
    } else if (content && !content.startsWith('#')) {
      quotes.push({
        id: generateId(),
        content: content.replace(/\[\[([^\]]+)\]\]/g, '$1'),
        context: currentContext,
        links: currentLinks,
      });
      currentContext = '';
      currentLinks = [];
    }
  }
  
  return quotes;
}

export function extractReflections(body: string): string[] {
  const reflections: string[] = [];
  
  const sectionMatch = body.match(/##\s*我的反射\n([\s\S]*?)(?=\n##|\n#|$)/);
  if (!sectionMatch) return reflections;
  
  const reflectionsSection = sectionMatch[1];
  const listItems = reflectionsSection.match(/^-\s+(.+)$/gm) || [];
  
  for (const item of listItems) {
    const content = item.replace(/^-\s+/, '').trim();
    if (content) {
      reflections.push(content.replace(/\[\[([^\]]+)\]\]/g, '$1'));
    }
  }
  
  return reflections;
}

export function extractLinks(body: string): string[] {
  const linkMatches = body.match(/\[\[([^\]]+)\]\]/g) || [];
  return [...new Set(linkMatches.map(link => {
    const inner = link.match(/\[\[([^\]]+)\]\]/)?.[1] || '';
    return inner;
  }))];
}

export function extractConceptDefinition(body: string): string {
  const sectionMatch = body.match(/##\s*定义\n([\s\S]*?)(?=\n##|\n#|$)/);
  if (!sectionMatch) {
    const definitionMatch = body.match(/#\s+.+\n+([\s\S]+?)(?=\n##|$)/);
    return definitionMatch ? definitionMatch[1].trim() : '';
  }
  return sectionMatch[1].trim();
}

export function extractOneLineSummary(body: string): string {
  const sectionMatch = body.match(/##\s*一句话总结\n+([\s\S]+?)(?=\n##|\n#|$)/);
  return sectionMatch ? sectionMatch[1].trim() : '';
}

export function convertToHighlight(quote: ObsidianKeyQuote, sourceTitle: string): Omit<Highlight, 'id' | 'timestamp'> {
  return {
    content: quote.content,
    chapter: quote.context,
    page: undefined,
    color: 'yellow',
  };
}

export function convertToCard(
  quote: ObsidianKeyQuote,
  reflections: string[],
  sourceTitle: string,
  sourcePath: string
): Omit<KnowledgeCard, 'id' | 'created_at' | 'updated_at' | 'mastered'> {
  const front = reflections.length > 0 
    ? `关于"${quote.content.substring(0, 50)}..."，你的理解是？`
    : `这句话的核心观点是什么？\n\n"${quote.content}"`;
  
  const back = reflections.length > 0
    ? `参考理解：\n${reflections.join('\n')}`
    : quote.content;
  
  return {
    book_id: '',
    book_title: sourceTitle,
    card_type: 'quote',
    front,
    back,
    reflection: reflections.join('\n'),
    tags: quote.links,
    highlight_id: quote.id,
  };
}

export function convertConceptToCard(
  concept: ObsidianConcept
): Omit<KnowledgeCard, 'id' | 'created_at' | 'updated_at' | 'mastered'> {
  return {
    book_id: '',
    book_title: concept.title,
    card_type: 'concept',
    front: `什么是"${concept.title}"？`,
    back: concept.definition,
    reflection: `关键来源：${concept.keySources.join(', ')}\n相关概念：${concept.relatedConcepts.join(', ')}`,
    tags: concept.tags,
  };
}
