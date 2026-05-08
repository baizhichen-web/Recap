import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { api } from '@/utils/api';
import type { Book } from '@/types';

interface AddBookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddBookModal({ isOpen, onClose }: AddBookModalProps) {
  const { setBooks } = useStore();
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    tags: '',
    reading_status: 'to-read' as const,
  });
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const book: Partial<Book> = {
        title: formData.title,
        author: formData.author,
        description: formData.description,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        reading_status: formData.reading_status,
      };
      
      await api.books.add(book);
      const updatedBooks = await api.books.getList();
      setBooks(updatedBooks);
      
      setFormData({
        title: '',
        author: '',
        description: '',
        tags: '',
        reading_status: 'to-read',
      });
      onClose();
    } catch (error) {
      console.error('添加书籍失败:', error);
      alert('添加书籍失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card-base w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg text-cream-800">添加书籍</h2>
          <button 
            onClick={onClose}
            className="text-cream-400 hover:text-cream-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-cream-700 mb-1">
              书名 *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-cream-200 rounded-lg focus:ring-2 focus:ring-cream-400 focus:border-transparent"
              placeholder="输入书名"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-cream-700 mb-1">
              作者
            </label>
            <input
              type="text"
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
              className="w-full px-3 py-2 border border-cream-200 rounded-lg focus:ring-2 focus:ring-cream-400 focus:border-transparent"
              placeholder="输入作者"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-cream-700 mb-1">
              描述
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-cream-200 rounded-lg focus:ring-2 focus:ring-cream-400 focus:border-transparent resize-none"
              placeholder="添加书籍描述"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-cream-700 mb-1">
              标签（用逗号分隔）
            </label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full px-3 py-2 border border-cream-200 rounded-lg focus:ring-2 focus:ring-cream-400 focus:border-transparent"
              placeholder="例如：心理学, 自我提升"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-cream-700 mb-1">
              阅读状态
            </label>
            <select
              value={formData.reading_status}
              onChange={(e) => setFormData({ ...formData, reading_status: e.target.value as any })}
              className="w-full px-3 py-2 border border-cream-200 rounded-lg focus:ring-2 focus:ring-cream-400 focus:border-transparent"
            >
              <option value="to-read">待读</option>
              <option value="reading">在读</option>
              <option value="completed">已读</option>
            </select>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-secondary"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 btn-primary flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              {isLoading ? '添加中...' : '添加'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
