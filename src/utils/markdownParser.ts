import type { Book, Highlight, Summary, KnowledgeCard } from '@/types';

const generateId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

interface ParsedData {
  book: Omit<Book, 'id' | 'created_at' | 'updated_at'>;
  highlights: Omit<Highlight, 'id' | 'timestamp'>[];
  summaries: Omit<Summary, 'id' | 'timestamp'>[];
  cards: Omit<KnowledgeCard, 'id' | 'created_at' | 'updated_at' | 'mastered'>[];
}

export function parseBookMarkdown(content: string): ParsedData {
  const lines = content.split('\n');
  let currentSection: 'book' | 'highlights' | 'summaries' | 'cards' | null = null;
  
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
  
  let tempHighlight: any = null;
  let tempSummary: any = null;
  let tempCard: any = null;
  let inYamlBlock = false;
  let yamlContent = '';
  let tempCardType = 'concept';
  let tempCardFront = '';
  let tempCardBack = '';
  let tempCardTags: string[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd();
    
    // 检查标题识别
    if (line.startsWith('## ')) {
      const header = line.substring(3).trim();
      if (header.includes('书籍信息') || header.includes('book')) {
        currentSection = 'book';
      } else if (header.includes('划线') || header.includes('highlight')) {
        currentSection = 'highlights';
      } else if (header.includes('摘要') || header.includes('summary')) {
        currentSection = 'summaries';
      } else if (header.includes('知识卡片') || header.includes('card')) {
        currentSection = 'cards';
      }
      continue;
    }
    
    // YAML 块处理
    if (line.startsWith('```yaml')) {
      inYamlBlock = true;
      yamlContent = '';
      continue;
    }
    if (line.startsWith('```') && inYamlBlock) {
      inYamlBlock = false;
      parseYamlData(yamlContent, bookData);
      continue;
    }
    if (inYamlBlock) {
      yamlContent += line + '\n';
      continue;
    }
    
    // 处理划线
    if (currentSection === 'highlights') {
      if (line.startsWith('>')) {
        if (tempHighlight) {
          highlights.push(tempHighlight);
        }
        const content = line.substring(1).trim();
        if (content) {
          tempHighlight = { content, chapter: '', page: undefined, color: 'yellow' };
        }
      } else if (tempHighlight && line.startsWith('> ')) {
        const metaLine = line.substring(2).trim();
        if (metaLine.startsWith('chapter:')) {
          tempHighlight.chapter = metaLine.substring('chapter:'.length).trim();
        } else if (metaLine.startsWith('page:')) {
          const pageStr = metaLine.substring('page:'.length).trim();
          const pageNum = parseInt(pageStr);
          tempHighlight.page = isNaN(pageNum) ? undefined : pageNum;
        } else if (metaLine.startsWith('color:')) {
          const color = metaLine.substring('color:'.length).trim().split(' ')[0];
          tempHighlight.color = color;
        }
      }
      continue;
    }
    
    // 处理摘要
    if (currentSection === 'summaries') {
      if (line.startsWith('### ')) {
        if (tempSummary) {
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
    
    // 处理知识卡片
    if (currentSection === 'cards') {
      if (line.startsWith('### 卡片类型：')) {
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
        tempCardType = line.substring('### 卡片类型：'.length).trim().toLowerCase();
        tempCardFront = '';
        tempCardBack = '';
        tempCardTags = [];
      } else if (line.startsWith('**问题/正面：**')) {
        tempCardFront = line.substring('**问题/正面：**'.length).trim();
      } else if (line.startsWith('**答案/背面：**')) {
        // 收集答案内容，直到遇到标签或结束
        let j = i + 1;
        while (j < lines.length) {
          const nextLine = lines[j].trim();
          if (nextLine.startsWith('**标签：**') || nextLine.startsWith('###') || nextLine.startsWith('---')) {
            break;
          }
          if (nextLine) {
            tempCardBack = tempCardBack ? tempCardBack + '\n' + nextLine : nextLine;
          }
          j++;
        }
      } else if (line.startsWith('**标签：**')) {
        const tagStr = line.substring('**标签：**'.length).trim();
        tempCardTags = tagStr.split(',').map(t => t.trim()).filter(Boolean);
      }
      continue;
    }
  }
  
  // 添加最后一个高亮
  if (tempHighlight) {
    highlights.push(tempHighlight);
  }
  // 添加最后一个摘要
  if (tempSummary) {
    summaries.push(tempSummary);
  }
  // 添加最后一个卡片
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

function parseYamlData(yamlContent: string, bookData: any) {
  const lines = yamlContent.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    
    const colonIndex = trimmed.indexOf(':');
    if (colonIndex > 0) {
      const key = trimmed.substring(0, colonIndex).trim();
      const value = trimmed.substring(colonIndex + 1).trim();
      
      if (key === 'title') {
        bookData.title = value;
      } else if (key === 'author') {
        bookData.author = value;
      } else if (key === 'description') {
        bookData.description = value;
      } else if (key === 'reading_status') {
        bookData.reading_status = value || 'to-read';
      }
    } else if (trimmed.startsWith('-')) {
      bookData.tags.push(trimmed.substring(1).trim());
    }
  }
}

export function generateBookMarkdown(book: Book, highlights: Highlight[], summaries: Summary[], cards: KnowledgeCard[]): string {
  let markdown = `# ${book.title}\n\n`;
  
  markdown += `## 📖 书籍信息\n\n`;
  markdown += `\`\`\`yaml\n`;
  markdown += `title: ${book.title}\n`;
  markdown += `author: ${book.author}\n`;
  if (book.description) {
    markdown += `description: ${book.description}\n`;
  }
  markdown += `reading_status: ${book.reading_status}\n`;
  if (book.tags.length > 0) {
    markdown += `tags:\n`;
    for (const tag of book.tags) {
      markdown += `  - ${tag}\n`;
    }
  }
  markdown += `\`\`\`\n\n`;
  
  markdown += `---\n\n`;
  
  if (highlights.length > 0) {
    markdown += `## ✍️ 划线\n\n`;
    for (const highlight of highlights) {
      markdown += `### 划线\n`;
      markdown += `> ${highlight.content}\n`;
      if (highlight.chapter) {
        markdown += `> chapter: ${highlight.chapter}\n`;
      }
      if (highlight.page) {
        markdown += `> page: ${highlight.page}\n`;
      }
      if (highlight.color) {
        markdown += `> color: ${highlight.color}\n`;
      }
      markdown += `\n`;
    }
    markdown += `---\n\n`;
  }
  
  if (summaries.length > 0) {
    markdown += `## 📝 摘要\n\n`;
    for (const summary of summaries) {
      if (summary.chapter) {
        markdown += `### ${summary.chapter}\n`;
      }
      markdown += `${summary.content}\n\n`;
    }
    markdown += `---\n\n`;
  }
  
  if (cards.length > 0) {
    markdown += `## 🃏 知识卡片\n\n`;
    for (const card of cards) {
      markdown += `### 卡片类型：${card.card_type}\n`;
      markdown += `**问题/正面：** ${card.front}\n\n`;
      markdown += `**答案/背面：**\n${card.back}\n\n`;
      if (card.tags.length > 0) {
        markdown += `**标签：** ${card.tags.join(', ')}\n`;
      }
      markdown += `\n---\n\n`;
    }
  }
  
  return markdown;
}
