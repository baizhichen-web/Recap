import type { Book, Highlight, Summary, KnowledgeCard } from '@/types';

const generateId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

interface ParsedData {
  book: Omit<Book, 'id' | 'created_at' | 'updated_at'>;
  highlights: Omit<Highlight, 'id' | 'timestamp'>[];
  summaries: Omit<Summary, 'id' | 'timestamp'>[];
  cards: Omit<KnowledgeCard, 'id' | 'created_at' | 'updated_at' | 'mastered'>[];
}

function parseYamlFrontMatter(yamlStr: string, bookData: any) {
  const lines = yamlStr.split('\n');
  let currentKey = '';
  let currentArray: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const colonIndex = trimmed.indexOf(':');
    if (colonIndex > 0 && !trimmed.startsWith('-')) {
      if (currentKey && currentArray.length > 0) {
        bookData[currentKey] = currentArray;
        currentArray = [];
      }

      currentKey = trimmed.substring(0, colonIndex).trim();
      const value = trimmed.substring(colonIndex + 1).trim();

      if (value.startsWith('[') && value.endsWith(']')) {
        bookData[currentKey] = value.slice(1, -1).split(',').map(v => v.trim().replace(/^['"]|['"]$/g, ''));
        currentArray = [];
      } else if (value) {
        bookData[currentKey] = value.replace(/^['"]|['"]$/g, '');
        currentArray = [];
      } else {
        currentArray = [];
      }
    } else if (trimmed.startsWith('-') && currentKey) {
      currentArray.push(trimmed.substring(1).trim().replace(/^['"]|['"]$/g, ''));
    }
  }

  if (currentKey && currentArray.length > 0) {
    bookData[currentKey] = currentArray;
  }
}

export function parseBookMarkdown(content: string): ParsedData {
  const bookData: any = {
    title: '',
    author: '',
    description: '',
    reading_status: 'to-read' as const,
    tags: [],
    highlights: [],
    summaries: [],
  };

  const highlights: Omit<Highlight, 'id' | 'timestamp'>[] = [];
  const summaries: Omit<Summary, 'id' | 'timestamp'>[] = [];
  const cards: Omit<KnowledgeCard, 'id' | 'created_at' | 'updated_at' | 'mastered'>[] = [];

  let workingContent = content;

  const frontMatterRegex = /^---\n([\s\S]*?)\n---/;
  const frontMatterMatch = workingContent.match(frontMatterRegex);
  if (frontMatterMatch) {
    parseYamlFrontMatter(frontMatterMatch[1], bookData);
    workingContent = workingContent.substring(frontMatterMatch[0].length);
  }

  const lines = workingContent.split('\n');
  let currentSection: 'highlights' | 'summaries' | 'cards' | null = null;

  let tempHighlight: any = null;
  let tempSummary: any = null;
  let tempCardType = 'concept';
  let tempCardFront = '';
  let tempCardBack = '';
  let tempCardTags: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd();

    if (line.startsWith('## ')) {
      const header = line.substring(3).trim();
      if (header.includes('划线') || header.toLowerCase().includes('highlight')) {
        currentSection = 'highlights';
      } else if (header.includes('摘要') || header.toLowerCase().includes('summary')) {
        currentSection = 'summaries';
      } else if (header.includes('知识卡片') || header.toLowerCase().includes('card')) {
        currentSection = 'cards';
      } else {
        currentSection = null;
      }
      continue;
    }

    if (line.startsWith('```yaml')) {
      let yamlContent = '';
      let j = i + 1;
      while (j < lines.length && !lines[j].startsWith('```')) {
        yamlContent += lines[j] + '\n';
        j++;
      }
      parseYamlFrontMatter(yamlContent, bookData);
      i = j;
      continue;
    }

    if (currentSection === 'highlights') {
      if (line.startsWith('>')) {
        const quoteContent = line.substring(1).trim();
        if (!quoteContent) continue;

        if (quoteContent.startsWith('—') || quoteContent.startsWith('--') || quoteContent.startsWith('\u2014')) {
          if (tempHighlight) {
            tempHighlight.chapter = quoteContent.replace(/^[\u2014\u2013\-]+\s*/, '');
          }
        } else {
          if (tempHighlight) {
            highlights.push(tempHighlight);
          }
          tempHighlight = { content: quoteContent, chapter: '', page: undefined, color: 'yellow' };
        }
      } else if (line.startsWith('chapter:') && tempHighlight) {
        tempHighlight.chapter = line.substring('chapter:'.length).trim();
      } else if (line.startsWith('page:') && tempHighlight) {
        const pageStr = line.substring('page:'.length).trim();
        const pageNum = parseInt(pageStr);
        tempHighlight.page = isNaN(pageNum) ? undefined : pageNum;
      } else if (line.startsWith('color:') && tempHighlight) {
        tempHighlight.color = line.substring('color:'.length).trim().split(' ')[0];
      }
      continue;
    }

    if (currentSection === 'summaries') {
      if (line.startsWith('### ')) {
        if (tempSummary && tempSummary.content) {
          summaries.push(tempSummary);
        }
        const chapter = line.substring(4).trim();
        tempSummary = { content: '', chapter };
      } else if (tempSummary && line.trim() && !line.startsWith('---')) {
        tempSummary.content = tempSummary.content
          ? tempSummary.content + '\n' + line.trim()
          : line.trim();
      }
      continue;
    }

    if (currentSection === 'cards') {
      if (line.startsWith('### 卡片类型：') || line.startsWith('### 卡片类型:')) {
        if (tempCardFront) {
          cards.push({
            book_id: '',
            book_title: bookData.title,
            card_type: tempCardType,
            front: tempCardFront,
            back: tempCardBack,
            tags: tempCardTags,
          });
        }
        tempCardType = line.replace(/###\s*卡片类型[：:]\s*/, '').trim().toLowerCase();
        tempCardFront = '';
        tempCardBack = '';
        tempCardTags = [];
      } else if (
        line.startsWith('**正面：**') ||
        line.startsWith('**正面:**') ||
        line.startsWith('**问题/正面：**') ||
        line.startsWith('**问题/正面:**')
      ) {
        const prefix = line.match(/\*\*[^*]+\*\*\s*/)?.[0] || '';
        tempCardFront = line.substring(prefix.length).trim();
      } else if (
        line.startsWith('**背面：**') ||
        line.startsWith('**背面:**') ||
        line.startsWith('**答案/背面：**') ||
        line.startsWith('**答案/背面:**')
      ) {
        const prefix = line.match(/\*\*[^*]+\*\*\s*/)?.[0] || '';
        const firstLine = line.substring(prefix.length).trim();
        tempCardBack = firstLine;
        let j = i + 1;
        while (j < lines.length) {
          const nextLine = lines[j].trim();
          if (
            nextLine.startsWith('**标签') ||
            nextLine.startsWith('###') ||
            nextLine.startsWith('---') ||
            nextLine.startsWith('**正面') ||
            nextLine.startsWith('**问题')
          ) {
            break;
          }
          if (nextLine) {
            tempCardBack = tempCardBack ? tempCardBack + '\n' + nextLine : nextLine;
          }
          j++;
        }
      } else if (line.startsWith('**标签：**') || line.startsWith('**标签:**')) {
        const tagStr = line.replace(/\*\*标签[：:]\*\*\s*/, '').trim();
        tempCardTags = tagStr.split(/[,，]/).map(t => t.trim()).filter(Boolean);
      }
      continue;
    }
  }

  if (tempHighlight) {
    highlights.push(tempHighlight);
  }
  if (tempSummary && tempSummary.content) {
    summaries.push(tempSummary);
  }
  if (tempCardFront) {
    cards.push({
      book_id: '',
      book_title: bookData.title,
      card_type: tempCardType,
      front: tempCardFront,
      back: tempCardBack,
      tags: tempCardTags,
    });
  }

  return {
    book: bookData,
    highlights,
    summaries,
    cards,
  };
}

export function generateBookMarkdown(book: Book, highlights: Highlight[], summaries: Summary[], cards: KnowledgeCard[]): string {
  let markdown = `---
title: ${book.title}
author: ${book.author}`;
  if (book.description) {
    markdown += `\ndescription: ${book.description}`;
  }
  markdown += `\nreading_status: ${book.reading_status}`;
  if (book.tags.length > 0) {
    markdown += `\ntags:`;
    for (const tag of book.tags) {
      markdown += `\n  - ${tag}`;
    }
  }
  markdown += `\n---\n\n`;

  if (highlights.length > 0) {
    markdown += `## 划线\n\n`;
    for (const highlight of highlights) {
      markdown += `> ${highlight.content}\n`;
      if (highlight.chapter) {
        markdown += `> — ${highlight.chapter}\n`;
      }
      markdown += `\n`;
    }
    markdown += `---\n\n`;
  }

  if (summaries.length > 0) {
    markdown += `## 摘要\n\n`;
    for (const summary of summaries) {
      if (summary.chapter) {
        markdown += `### ${summary.chapter}\n\n`;
      }
      markdown += `${summary.content}\n\n`;
    }
    markdown += `---\n\n`;
  }

  if (cards.length > 0) {
    markdown += `## 知识卡片\n\n`;
    for (const card of cards) {
      markdown += `### 卡片类型：${card.card_type}\n\n`;
      markdown += `**正面：** ${card.front}\n\n`;
      markdown += `**背面：** ${card.back}\n\n`;
      if (card.tags.length > 0) {
        markdown += `**标签：** ${card.tags.join(', ')}\n\n`;
      }
      markdown += `---\n\n`;
    }
  }

  return markdown;
}
