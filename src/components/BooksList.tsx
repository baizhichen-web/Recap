import React, { useState } from 'react';
import { BookOpen, Plus, FolderOpen, Upload, ChevronRight, Highlighter, FileText, Database } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { api } from '@/utils/api';
import type { Book } from '@/types';
import BookDetail from './BookDetail';

interface BooksListProps {
  onAddBook: () => void;
  onImport?: () => void;
  onObsidianImport?: () => void;
}

export default function BooksList({ onAddBook, onImport, onObsidianImport }: BooksListProps) {
  const { books, setBooks } = useStore();
  const [isScanning, setIsScanning] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const selectAndScanDirectory = async () => {
    try {
      const dirPath = await api.fs.selectDirectory();
      if (dirPath) {
        setIsScanning(true);
        const foundBooks = await api.fs.scanDirectory(dirPath);
        if (foundBooks.length > 0) {
          for (const book of foundBooks) {
            try {
              await api.books.add(book);
            } catch (e) {
              console.error('添加书籍失败:', e);
            }
          }
          const updatedBooks = await api.books.getList();
          setBooks(updatedBooks);
        }
      }
    } catch (error) {
      console.error('扫描目录失败:', error);
    } finally {
      setIsScanning(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const supportedExtensions = ['pdf', 'epub', 'mobi', 'azw3', 'txt', 'md'];
    
    for (const file of files) {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      if (supportedExtensions.includes(ext)) {
        const book: Partial<Book> = {
            title: file.name.replace(/\.[^/.]+$/, ''),
            author: '',
            tags: [],
            reading_status: 'to-read',
            file_path: (file as any).path || file.name,
          };
        try {
          await api.books.add(book);
          const updatedBooks = await api.books.getList();
          setBooks(updatedBooks);
        } catch (e) {
          console.error('添加书籍失败:', e);
        }
      }
    }
  };

  return (
    <div 
      className="space-y-3"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drop Zone */}
      {isDragging && (
        <div className="card-base p-8 border-2 border-dashed border-cream-400 bg-cream-50">
          <div className="text-center">
            <Upload className="w-10 h-10 mx-auto mb-2 text-cream-400" />
            <p className="text-cream-600">释放文件以添加书籍</p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button onClick={onAddBook} className="flex-1 btn-primary flex items-center justify-center gap-2">
          <Plus className="w-4 h-4" />
          添加书籍
        </button>
        {onObsidianImport && (
          <button 
            onClick={onObsidianImport}
            className="btn-secondary flex items-center gap-2"
            title="从 Obsidian Vault 导入"
          >
            <Database className="w-4 h-4" />
            Obsidian
          </button>
        )}
        {onImport && (
          <button 
            onClick={onImport}
            className="btn-secondary flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            导入
          </button>
        )}
        <button 
          onClick={selectAndScanDirectory} 
          disabled={isScanning}
          className="btn-secondary flex items-center gap-2"
        >
          <FolderOpen className="w-4 h-4" />
          {isScanning ? '扫描中...' : '扫描目录'}
        </button>
      </div>

      {/* Books List */}
      {books.length === 0 ? (
        <div className="card-base p-6 text-center text-cream-500">
          <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-50" />
          <p>还没有书籍</p>
          <p className="text-xs mt-1">拖入 PDF/EPUB 文件或扫描目录</p>
        </div>
      ) : (
        <div className="space-y-2">
          {books.map((book) => (
            <div 
              key={book.id} 
              className="card-base p-3 cursor-pointer hover:shadow-card-hover transition-shadow"
              onClick={() => setSelectedBook(book)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-cream-800 text-sm">{book.title}</h3>
                    {book.highlights.length > 0 && (
                      <span className="text-xs text-cream-500 flex items-center gap-1">
                        <Highlighter className="w-3 h-3" />
                        {book.highlights.length}
                      </span>
                    )}
                  </div>
                  {book.author && (
                    <p className="text-xs text-cream-500 mt-0.5">{book.author}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    book.reading_status === 'completed' ? 'bg-green-100 text-green-700' :
                    book.reading_status === 'reading' ? 'bg-blue-100 text-blue-700' :
                    'bg-cream-100 text-cream-700'
                  }`}>
                    {book.reading_status === 'completed' ? '已读' :
                     book.reading_status === 'reading' ? '在读' : '待读'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-cream-400" />
                </div>
              </div>
              {book.file_path && (
                <p className="text-xs text-cream-400 mt-2 truncate">{book.file_path}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Book Detail Modal */}
      {selectedBook && (
        <BookDetail 
          book={selectedBook} 
          onClose={() => setSelectedBook(null)} 
        />
      )}
    </div>
  );
}
