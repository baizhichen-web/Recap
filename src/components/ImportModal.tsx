import React, { useState, useRef } from 'react';
import { X, Upload, FileText, CheckCircle, AlertCircle, Download } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { api } from '@/utils/api';
import { parseBookMarkdown } from '@/utils/markdownParser';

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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportText(content);
      setImportError(null);
    };
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    fetch('/BOOK_TEMPLATE.md')
      .then(response => response.text())
      .then(text => {
        const blob = new Blob([text], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'BOOK_TEMPLATE.md';
        a.click();
        URL.revokeObjectURL(url);
      })
      .catch(err => {
        console.error('下载模板失败:', err);
        setImportError('下载模板失败，请手动从项目目录复制');
      });
  };

  const handleDownloadSample = () => {
    fetch('/SAMPLE_BOOK.md')
      .then(response => response.text())
      .then(text => {
        const blob = new Blob([text], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = '深度工作.md';
        a.click();
        URL.revokeObjectURL(url);
      })
      .catch(err => {
        console.error('下载示例失败:', err);
        setImportError('下载示例失败');
      });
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
      
      // 创建书籍
      const newBook = await api.books.add({
        title: parsedData.book.title,
        author: parsedData.book.author,
        description: parsedData.book.description,
        reading_status: parsedData.book.reading_status,
        tags: parsedData.book.tags,
        highlights: [],
        summaries: [],
      });
      
      // 添加划线
      for (const highlight of parsedData.highlights) {
        await api.highlights.add(newBook.id, highlight);
      }
      
      // 添加摘要
      for (const summary of parsedData.summaries) {
        await api.summaries.add(newBook.id, summary);
      }
      
      // 添加卡片
      const newCards = [];
      for (const card of parsedData.cards) {
        const newCard = await api.cards.add({
          ...card,
          book_id: newBook.id,
          book_title: newBook.title,
        });
        newCards.push(newCard);
      }
      
      // 更新状态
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
        {/* Header */}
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

        {/* Body */}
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
              {/* Download buttons */}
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

              {/* File upload */}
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

              {/* Text input */}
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

              {/* Error */}
              {importError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p className="text-sm">{importError}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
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
