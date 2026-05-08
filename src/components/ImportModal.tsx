import React, { useState, useRef } from 'react';
import { X, Upload, FileText, CheckCircle, AlertCircle, Download, FolderOpen } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { api, tauriFs, isTauri } from '@/utils/api';
import { parseBookMarkdown } from '@/utils/markdownParser';

const BOOK_TEMPLATE = `---
title: 书籍标题
author: 作者名
description: 一句话描述这本书
reading_status: reading
tags:
  - 标签1
  - 标签2
---

## 划线

> 第一条划线内容
> — 第X章，第Y页

> 第二条划线内容
> — 第X章

## 摘要

### 第一章 章节名

这一章的核心观点总结...

### 第二章 章节名

这一章的核心观点总结...

## 知识卡片

### 卡片类型：概念

**正面：** 什么是XXX？

**背面：** XXX是......

### 卡片类型：对比

**正面：** A和B的区别是什么？

**背面：** A是......，B是......
`;

const SAMPLE_BOOK = `---
title: 深度工作
author: 卡尔·纽波特
description: 在注意力碎片化的时代，如何培养深度工作的能力
reading_status: finished
tags:
  - 生产力
  - 注意力
  - 工作方法
---

## 划线

> 深度工作（Deep Work）：在无干扰的状态下专注进行的职业活动，使你的认知能力达到极限。这种努力能够创造新价值，提升你的技能，而且难以复制。
> — 第一章

> 浮浅工作（Shallow Work）：对认知要求不高的事务性任务，往往在受到干扰的情况下开展。此类工作通常不会为世界创造太多新价值，且容易复制。
> — 第一章

> 最小阻力原则：在没有明确反馈指标的情况下，人们倾向于采用最简单的行为模式。
> — 第二章

> 如果你不产出，就不会成功，不管你的技艺多么纯熟。
> — 第三章

> 习惯性的深度工作是你能培养的最重要的技能。
> — 第四章

## 摘要

### 第一章 深度工作是有价值的

深度工作的价值在于它能够帮助你快速掌握复杂技能并产出高质量成果。在当今经济中，深度工作的能力越来越稀缺，因此也越来越有价值...

### 第二章 深度工作是稀缺的

现代职场中，各种即时通讯工具、会议和开放式办公环境都在不断切割我们的注意力。浮浅工作占据了大量时间，而深度工作的时间被严重挤压...

### 第三章 深度工作是有意义的

从心理学角度看，深度工作带来的心流体验本身就是令人满足的。当你全神贯注于一项有挑战性的任务时，你的大脑会进入最佳状态...

## 知识卡片

### 卡片类型：概念

**正面：** 什么是深度工作？

**背面：** 在无干扰的状态下专注进行的职业活动，使认知能力达到极限。能创造新价值、提升技能、难以复制。

### 卡片类型：对比

**正面：** 深度工作与浮浅工作的区别？

**背面：** 深度工作需要高度专注、认知能力达极限、创造新价值、难以复制；浮浅工作认知要求低、易受干扰、不创造太多价值、容易复制。

### 卡片类型：概念

**正面：** 什么是最小阻力原则？

**背面：** 在没有明确反馈指标的情况下，人们倾向于采用最简单的行为模式。这导致我们默认选择浮浅工作而非深度工作。
`;

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ImportModal({ isOpen, onClose }: ImportModalProps) {
  const { setBooks, setCards } = useStore();
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const [stats, setStats] = useState<{ highlights: number; summaries: number; cards: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (isTauri && (file as any).path) {
      try {
        const content = await tauriFs.readTextFile((file as any).path);
        setImportText(content);
        setImportError(null);
        return;
      } catch {
        // fallback to FileReader
      }
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportText(content);
      setImportError(null);
    };
    reader.readAsText(file);
  };

  const handlePickFile = async () => {
    if (!isTauri) return;
    try {
      const filePath = await tauriFs.pickFile();
      if (filePath) {
        const content = await tauriFs.readTextFile(filePath);
        setImportText(content);
        setImportError(null);
      }
    } catch (err) {
      setImportError('读取文件失败: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const downloadFile = async (content: string, filename: string) => {
    if (isTauri) {
      try {
        const saved = await tauriFs.saveFileDialog(filename, content);
        if (!saved) {
          fallbackDownload(content, filename);
        }
      } catch {
        fallbackDownload(content, filename);
      }
    } else {
      fallbackDownload(content, filename);
    }
  };

  const fallbackDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadTemplate = () => {
    downloadFile(BOOK_TEMPLATE, 'BOOK_TEMPLATE.md');
  };

  const handleDownloadSample = () => {
    downloadFile(SAMPLE_BOOK, '深度工作.md');
  };

  const handleImport = async () => {
    if (!importText.trim()) {
      setImportError('请输入内容或选择文件');
      return;
    }

    setIsImporting(true);
    setImportError(null);
    
    try {
      const parsedData = parseBookMarkdown(importText);
      
      if (!parsedData.book.title || !parsedData.book.author) {
        throw new Error('书籍标题和作者不能为空');
      }
      
      const newBook = await api.books.add({
        title: parsedData.book.title,
        author: parsedData.book.author,
        description: parsedData.book.description,
        reading_status: parsedData.book.reading_status,
        tags: parsedData.book.tags,
        highlights: [],
        summaries: [],
      });
      
      for (const highlight of parsedData.highlights) {
        await api.highlights.add(newBook.id, highlight);
      }
      
      for (const summary of parsedData.summaries) {
        await api.summaries.add(newBook.id, summary);
      }
      
      const newCards = [];
      for (const card of parsedData.cards) {
        const newCard = await api.cards.add({
          ...card,
          book_id: newBook.id,
          book_title: newBook.title,
        });
        newCards.push(newCard);
      }
      
      const updatedBooks = await api.books.getList();
      setBooks(updatedBooks);
      
      const updatedCards = await api.cards.getList();
      setCards(updatedCards);
      
      setStats({
        highlights: parsedData.highlights.length,
        summaries: parsedData.summaries.length,
        cards: parsedData.cards.length,
      });
      setImportSuccess(true);
      
    } catch (error) {
      console.error('导入失败:', error);
      setImportError(error instanceof Error ? error.message : '导入失败，请检查格式');
    } finally {
      setIsImporting(false);
    }
  };

  const handleClose = () => {
    setImportText('');
    setImportError(null);
    setImportSuccess(false);
    setStats(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-cream-200">
          <div>
            <h2 className="font-display text-xl text-cream-800">导入书籍</h2>
            <p className="text-sm text-cream-500 mt-1">
              支持 Markdown (.md) 和 Text (.txt) 文件
            </p>
          </div>
          <button onClick={handleClose} className="text-cream-400 hover:text-cream-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4">
          {importSuccess ? (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="font-display text-lg text-cream-800 mb-2">导入成功！</h3>
              <div className="text-cream-600 mb-4">
                {stats && (
                  <div className="flex justify-center gap-6 mt-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-cream-700">{stats.highlights}</div>
                      <div className="text-sm text-cream-500">划线</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-cream-700">{stats.summaries}</div>
                      <div className="text-sm text-cream-500">摘要</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-cream-700">{stats.cards}</div>
                      <div className="text-sm text-cream-500">知识卡片</div>
                    </div>
                  </div>
                )}
              </div>
              <button onClick={handleClose} className="btn-primary">
                完成
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleDownloadTemplate}
                  className="flex items-center justify-center gap-2 bg-cream-100 hover:bg-cream-200 text-cream-700 py-3 rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                  下载格式模板
                </button>
                <button
                  onClick={handleDownloadSample}
                  className="flex items-center justify-center gap-2 bg-cream-100 hover:bg-cream-200 text-cream-700 py-3 rounded-lg transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  下载示例文件
                </button>
              </div>

              {isTauri && (
                <button
                  onClick={handlePickFile}
                  className="w-full flex items-center justify-center gap-2 bg-cream-50 hover:bg-cream-100 text-cream-700 py-3 rounded-lg border border-cream-200 transition-colors"
                >
                  <FolderOpen className="w-4 h-4" />
                  选择文件...
                </button>
              )}

              <div
                className="border-2 border-dashed border-cream-300 rounded-lg p-8 text-center hover:border-cream-400 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".md,.txt"
                  className="hidden"
                  onChange={handleFileSelect}
                />
                <Upload className="w-12 h-12 text-cream-400 mx-auto mb-3" />
                <p className="text-cream-600">
                  点击或拖拽文件到此处
                </p>
                <p className="text-sm text-cream-400 mt-1">
                  支持 .md 和 .txt 文件
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-cream-700 mb-1">
                  或粘贴内容（Markdown格式）
                </label>
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="将你的书籍内容粘贴到这里..."
                  rows={12}
                  className="w-full px-3 py-2 border border-cream-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-cream-400"
                />
              </div>

              {importError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p className="text-sm">{importError}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {!importSuccess && (
          <div className="flex justify-end gap-3 p-4 border-t border-cream-200">
            <button onClick={handleClose} className="btn-secondary">
              取消
            </button>
            <button
              onClick={handleImport}
              disabled={isImporting || !importText.trim()}
              className="btn-primary flex items-center gap-2"
            >
              {isImporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  导入中...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  导入
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
