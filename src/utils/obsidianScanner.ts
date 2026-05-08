import { 
  getObsidianVault, 
  parseFrontMatter, 
  extractKeyQuotes, 
  extractReflections,
  extractOneLineSummary,
  extractConceptDefinition,
  extractLinks,
  generateId,
  convertToHighlight,
  convertToCard,
  convertConceptToCard,
  type ObsidianVault,
  type ObsidianSource,
  type ObsidianConcept
} from './obsidianParser';
import { api, tauriFs, isTauri } from './api';
import { parseBookMarkdown } from './markdownParser';
import type { Book, KnowledgeCard, Highlight, Summary } from '@/types';

export interface ScanResult {
  books: Book[];
  concepts: ObsidianConcept[];
  sources: ObsidianSource[];
  totalQuotes: number;
  totalCards: number;
  errors: string[];
}

export class ObsidianVaultScanner {
  private vault: ObsidianVault;
  private fileContents: Map<string, string> = new Map();
  
  constructor(vaultPath: string) {
    this.vault = getObsidianVault(vaultPath);
  }
  
  async scanAll(): Promise<ScanResult> {
    const result: ScanResult = {
      books: [],
      concepts: [],
      sources: [],
      totalQuotes: 0,
      totalCards: 0,
      errors: [],
    };
    
    try {
      await this.scanBooks(result);
    } catch (error) {
      result.errors.push(`扫描书籍失败: ${error}`);
    }

    try {
      await this.scanConcepts(result);
    } catch (error) {
      result.errors.push(`扫描概念失败: ${error}`);
    }

    try {
      await this.scanSources(result);
    } catch (error) {
      result.errors.push(`扫描来源失败: ${error}`);
    }
    
    return result;
  }
  
  private async scanBooks(result: ScanResult): Promise<void> {
    const bookFiles = await this.listMarkdownFiles(this.vault.raw.books);
    console.log(`[Recap] 扫描书籍目录: ${this.vault.raw.books}, 找到 ${bookFiles.length} 个文件`);
    
    for (const file of bookFiles) {
      try {
        const content = await this.readFile(file);
        const book = await this.parseBookFile(file, content);
        if (book) {
          result.books.push(book);
          result.totalQuotes += book.highlights.length;
        }
      } catch (error) {
        result.errors.push(`解析书籍失败 ${file}: ${error}`);
      }
    }
  }
  
  private async parseBookFile(filePath: string, content: string): Promise<Book | null> {
    const { data, body } = parseFrontMatter(content);
    
    if (!data.title && !data.author) {
      const titleMatch = content.match(/^#\s+(.+)\n/);
      if (!titleMatch) return null;
    }
    
    const title = data.title || this.extractTitleFromPath(filePath);
    const keyQuotes = extractKeyQuotes(body);
    const reflections = extractReflections(body);
    
    const highlights: Highlight[] = keyQuotes.map(quote => ({
      id: generateId(),
      ...convertToHighlight(quote, title),
      timestamp: new Date().toISOString(),
    }));
    
    const summaries: Summary[] = reflections.map(reflection => ({
      id: generateId(),
      content: reflection,
      chapter: undefined,
      timestamp: new Date().toISOString(),
    }));
    
    return {
      id: generateId(),
      title,
      author: data.author || '',
      description: data.description,
      tags: data.tags || [],
      reading_status: data.reading_status || 'to-read',
      file_path: filePath,
      highlights,
      summaries,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }
  
  private async scanConcepts(result: ScanResult): Promise<void> {
    const conceptFiles = await this.listMarkdownFiles(this.vault.wiki.concepts);
    console.log(`[Recap] 扫描概念目录: ${this.vault.wiki.concepts}, 找到 ${conceptFiles.length} 个文件`);
    
    for (const file of conceptFiles) {
      try {
        const content = await this.readFile(file);
        const concept = await this.parseConceptFile(file, content);
        if (concept) {
          result.concepts.push(concept);
          result.totalQuotes++;
        }
      } catch (error) {
        result.errors.push(`解析概念失败 ${file}: ${error}`);
      }
    }
  }
  
  private async parseConceptFile(filePath: string, content: string): Promise<ObsidianConcept | null> {
    const { data, body } = parseFrontMatter(content);
    
    if (!data.title) {
      const titleMatch = body.match(/^#\s+(.+)\n/);
      if (!titleMatch) return null;
    }
    
    const title = data.title || this.extractTitleFromPath(filePath);
    const definition = extractConceptDefinition(body);
    
    if (!definition) return null;
    
    const sectionMatch = body.match(/##\s*关键来源\n([\s\S]*?)(?=\n##)/);
    const keySources = sectionMatch 
      ? (sectionMatch[1].match(/\[\[([^\]]+)\]\]/g) || []).map(link => 
          link.match(/\[\[([^\]]+)\]\]/)?.[1] || ''
        )
      : [];
    
    const relatedMatch = body.match(/##\s*相关概念\n([\s\S]*?)(?=\n##)/);
    const relatedConcepts = relatedMatch
      ? (relatedMatch[1].match(/\[\[([^\]]+)\]\]/g) || []).map(link =>
          link.match(/\[\[([^\]]+)\]\]/)?.[1] || ''
        )
      : [];
    
    return {
      id: generateId(),
      title,
      definition,
      keySources,
      relatedConcepts,
      tags: data.tags || [],
      dateCreated: data.date_created || new Date().toISOString(),
      lastUpdated: data.last_updated || new Date().toISOString(),
      source_path: filePath,
    };
  }
  
  private async scanSources(result: ScanResult): Promise<void> {
    const sourceFiles = await this.listMarkdownFiles(this.vault.wiki.sources);
    console.log(`[Recap] 扫描来源目录: ${this.vault.wiki.sources}, 找到 ${sourceFiles.length} 个文件`);
    
    for (const file of sourceFiles) {
      try {
        const content = await this.readFile(file);
        const source = await this.parseSourceFile(file, content);
        if (source) {
          result.sources.push(source);
          result.totalQuotes += source.keyQuotes.length;
        }
      } catch (error) {
        result.errors.push(`解析来源失败 ${file}: ${error}`);
      }
    }
  }
  
  private async parseSourceFile(filePath: string, content: string): Promise<ObsidianSource | null> {
    const { data, body } = parseFrontMatter(content);
    
    if (!data.title) {
      const titleMatch = body.match(/^#\s+(.+)\n/);
      if (!titleMatch) return null;
    }
    
    const title = data.title || this.extractTitleFromPath(filePath);
    const keyQuotes = extractKeyQuotes(body);
    const reflections = extractReflections(body);
    
    if (keyQuotes.length === 0 && reflections.length === 0) {
      return null;
    }
    
    return {
      id: generateId(),
      title,
      type: data.source_type || 'article',
      author: data.author,
      date: data.date,
      source_url: data.source_url,
      oneLineSummary: extractOneLineSummary(body),
      keyQuotes,
      reflections,
      links: extractLinks(body),
      tags: data.tags || [],
      source_path: filePath,
    };
  }
  
  private extractTitleFromPath(filePath: string): string {
    const fileName = filePath.split(/[/\\]/).pop() || '';
    return fileName.replace(/\.md$/, '');
  }
  
  private async listMarkdownFiles(directory: string): Promise<string[]> {
    if (isTauri) {
      try {
        return await tauriFs.listMarkdownFiles(directory);
      } catch (error) {
        console.warn(`[Recap] 列出目录失败 ${directory}:`, error);
        return [];
      }
    }
    return [];
  }
  
  private async readFile(filePath: string): Promise<string> {
    if (this.fileContents.has(filePath)) {
      return this.fileContents.get(filePath)!;
    }
    
    if (isTauri) {
      const content = await tauriFs.readTextFile(filePath);
      this.fileContents.set(filePath, content);
      return content;
    }
    
    throw new Error('Tauri 不可用，无法读取文件');
  }
  
  getVault(): ObsidianVault {
    return this.vault;
  }
}

export async function scanObsidian(vaultPath: string): Promise<ScanResult> {
  console.log(`[Recap] 开始扫描 Obsidian Vault: ${vaultPath}`);
  const scanner = new ObsidianVaultScanner(vaultPath);
  const result = await scanner.scanAll();
  console.log(`[Recap] 扫描完成: ${result.books.length} 本书, ${result.concepts.length} 个概念, ${result.sources.length} 个来源, ${result.errors.length} 个错误`);
  return result;
}

export async function scanDirectoryForBooks(dirPath: string): Promise<ScanResult> {
  console.log(`[Recap] 开始扫描目录: ${dirPath}`);
  const result: ScanResult = {
    books: [],
    concepts: [],
    sources: [],
    totalQuotes: 0,
    totalCards: 0,
    errors: [],
  };

  if (!isTauri) {
    result.errors.push('Tauri 不可用，无法扫描目录');
    return result;
  }

  let files: string[];
  try {
    files = await tauriFs.listMarkdownFiles(dirPath);
    console.log(`[Recap] 在 ${dirPath} 中找到 ${files.length} 个 Markdown 文件`);
  } catch (error) {
    result.errors.push(`读取目录失败: ${error}`);
    return result;
  }

  for (const file of files) {
    try {
      const content = await tauriFs.readTextFile(file);
      const parsed = parseBookMarkdown(content);

      if (!parsed.book.title) {
        continue;
      }

      const book: Book = {
        id: generateId(),
        title: parsed.book.title,
        author: parsed.book.author || '',
        description: parsed.book.description,
        tags: parsed.book.tags || [],
        reading_status: parsed.book.reading_status || 'to-read',
        file_path: file,
        highlights: parsed.highlights.map(h => ({
          id: generateId(),
          ...h,
          timestamp: new Date().toISOString(),
        })),
        summaries: parsed.summaries.map(s => ({
          id: generateId(),
          ...s,
          timestamp: new Date().toISOString(),
        })),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      result.books.push(book);
      result.totalQuotes += book.highlights.length;
      result.totalCards += parsed.cards.length;
    } catch (error) {
      result.errors.push(`解析文件失败 ${file}: ${error}`);
    }
  }

  console.log(`[Recap] 目录扫描完成: ${result.books.length} 本书, ${result.errors.length} 个错误`);
  return result;
}

export async function importScanResults(
  scanResult: ScanResult,
  setBooks: (books: Book[]) => void,
  setCards: (cards: KnowledgeCard[]) => void
): Promise<void> {
  console.log(`[Recap] 开始导入扫描结果: ${scanResult.books.length} 本书, ${scanResult.concepts.length} 个概念`);

  for (const bookData of scanResult.books) {
    try {
      const newBook = await api.books.add({
        title: bookData.title,
        author: bookData.author,
        description: bookData.description,
        tags: bookData.tags,
        reading_status: bookData.reading_status,
        file_path: bookData.file_path,
        highlights: [],
        summaries: [],
      });
      
      for (const highlight of bookData.highlights) {
        await api.highlights.add(newBook.id, {
          content: highlight.content,
          chapter: highlight.chapter,
          page: highlight.page,
          color: highlight.color,
        });
      }
      
      for (const summary of bookData.summaries) {
        await api.summaries.add(newBook.id, {
          content: summary.content,
          chapter: summary.chapter,
        });
      }
      
      const reflections = bookData.summaries.map(s => s.content);
      for (const highlight of bookData.highlights) {
        const cardData = convertToCard(
          { id: highlight.id, content: highlight.content, context: highlight.chapter, links: [] },
          reflections,
          bookData.title,
          bookData.file_path || ''
        );
        
        await api.cards.add({
          ...cardData,
          book_id: newBook.id,
          book_title: newBook.title,
        });
      }
    } catch (error) {
      console.error(`导入书籍失败: ${bookData.title}`, error);
    }
  }
  
  for (const concept of scanResult.concepts) {
    try {
      const cardData = convertConceptToCard(concept);
      await api.cards.add({
        ...cardData,
        book_title: `📚 概念: ${concept.title}`,
      });
    } catch (error) {
      console.error(`导入概念卡片失败: ${concept.title}`, error);
    }
  }
  
  const updatedBooks = await api.books.getList();
  const updatedCards = await api.cards.getList();
  
  setBooks(updatedBooks);
  setCards(updatedCards);
  console.log(`[Recap] 导入完成`);
}

export async function importFromObsidian(
  vaultPath: string,
  setBooks: (books: Book[]) => void,
  setCards: (cards: KnowledgeCard[]) => void
): Promise<ScanResult> {
  const result = await scanObsidian(vaultPath);
  await importScanResults(result, setBooks, setCards);
  return result;
}

export class ObsidianSyncManager {
  private vault: ObsidianVault;
  
  constructor(vaultPath: string) {
    this.vault = getObsidianVault(vaultPath);
  }
  
  async updateReviewStatus(
    sourcePath: string,
    lastReviewed: string,
    masteryLevel: number,
    totalReviews: number
  ): Promise<void> {
    const content = await this.readFile(sourcePath);
    const { data, body } = parseFrontMatter(content);
    
    data.review_status = {
      last_reviewed: lastReviewed,
      mastery_level: masteryLevel,
      total_reviews: totalReviews,
    };
    
    const frontMatter = this.generateFrontMatter(data);
    const updatedContent = `${frontMatter}\n${body}`;
    
    await this.writeFile(sourcePath, updatedContent);
  }
  
  async addReviewRecord(
    cardId: string,
    sourcePath: string,
    reviewDate: string,
    result: 'correct' | 'incorrect' | 'skipped',
    masteryLevel: number
  ): Promise<void> {
    const reviewFilePath = `${this.vault.wiki.reviews}${reviewDate}.md`;
    
    let existingContent = '';
    try {
      existingContent = await this.readFile(reviewFilePath);
    } catch {
      existingContent = this.generateReviewFileHeader(reviewDate);
    }
    
    const recordEntry = `\n- [[${sourcePath}]] - ${result} - 掌握程度: ${masteryLevel}`;
    const updatedContent = existingContent.replace(
      /(### 已复习卡片\n)/,
      `$1${recordEntry}`
    );
    
    await this.writeFile(reviewFilePath, updatedContent);
  }
  
  async addReviewSectionToConcept(
    conceptPath: string,
    cardContent: string
  ): Promise<void> {
    const content = await this.readFile(conceptPath);
    
    if (content.includes('## 💬 碎片回顾卡')) {
      return;
    }
    
    const reviewSection = `\n\n---\n\n## 💬 碎片回顾卡\n\n${cardContent}`;
    const updatedContent = content + reviewSection;
    
    await this.writeFile(conceptPath, updatedContent);
  }
  
  private generateFrontMatter(data: Record<string, any>): string {
    const lines = ['---'];
    
    for (const [key, value] of Object.entries(data)) {
      if (Array.isArray(value)) {
        lines.push(`${key}: [${value.map(v => `'${v}'`).join(', ')}]`);
      } else if (typeof value === 'object' && value !== null) {
        lines.push(`${key}:`);
        for (const [subKey, subValue] of Object.entries(value)) {
          lines.push(`  ${subKey}: ${subValue}`);
        }
      } else {
        lines.push(`${key}: ${value}`);
      }
    }
    
    lines.push('---');
    return lines.join('\n');
  }
  
  private generateReviewFileHeader(date: string): string {
    return `---
title: ${date} 复习记录
type: review
date: ${date}
---

# ${date} 复习记录

## 已复习卡片

`;
  }
  
  private async readFile(filePath: string): Promise<string> {
    if (isTauri) {
      return tauriFs.readTextFile(filePath);
    }
    throw new Error('Tauri 不可用，无法读取文件');
  }
  
  private async writeFile(filePath: string, content: string): Promise<void> {
    if (isTauri) {
      return tauriFs.saveTextFile(filePath, content);
    }
    throw new Error('Tauri 不可用，无法写入文件');
  }
  
  getVault(): ObsidianVault {
    return this.vault;
  }
}
