import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { api } from '@/utils/api';
import type { KnowledgeCard } from '@/types';

interface AddCardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddCardModal({ isOpen, onClose }: AddCardModalProps) {
  const { books, setCards } = useStore();
  const [formData, setFormData] = useState({
    bookId: books[0]?.id || '',
    front: '',
    back: '',
    tags: '',
    cardType: 'concept' as const,
  });
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const selectedBook = books.find(b => b.id === formData.bookId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const card: Partial<KnowledgeCard> = {
        book_id: formData.bookId,
        book_title: selectedBook?.title,
        front: formData.front,
        back: formData.back,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        card_type: formData.cardType,
      };
      
      await api.cards.add(card);
      const updatedCards = await api.cards.getList();
      setCards(updatedCards);
      
      setFormData({
        bookId: books[0]?.id || '',
        front: '',
        back: '',
        tags: '',
        cardType: 'concept',
      });
      onClose();
    } catch (error) {
      console.error('添加卡片失败:', error);
      alert('添加卡片失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="card-base w-full max-w-md my-4">
        <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg text-cream-800">添加知识卡片</h2>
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
              关联书籍 *
            </label>
            <select
              value={formData.bookId}
              onChange={(e) => setFormData({ ...formData, bookId: e.target.value })}
              className="w-full px-3 py-2 border border-cream-200 rounded-lg focus:ring-2 focus:ring-cream-400 focus:border-transparent"
            >
              {books.map(book => (
                <option key={book.id} value={book.id}>
                  {book.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-cream-700 mb-1">
              卡片类型
            </label>
            <select
              value={formData.cardType}
              onChange={(e) => setFormData({ ...formData, cardType: e.target.value as any })}
              className="w-full px-3 py-2 border border-cream-200 rounded-lg focus:ring-2 focus:ring-cream-400 focus:border-transparent"
            >
              <option value="concept">概念</option>
              <option value="quote">引用</option>
              <option value="question">问题</option>
              <option value="note">笔记</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-cream-700 mb-1">
              正面（问题/概念）*
            </label>
            <textarea
              required
              value={formData.front}
              onChange={(e) => setFormData({ ...formData, front: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-cream-200 rounded-lg focus:ring-2 focus:ring-cream-400 focus:border-transparent resize-none"
              placeholder="输入问题或概念"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-cream-700 mb-1">
              背面（答案/解释）*
            </label>
            <textarea
              required
              value={formData.back}
              onChange={(e) => setFormData({ ...formData, back: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 border border-cream-200 rounded-lg focus:ring-2 focus:ring-cream-400 focus:border-transparent resize-none"
              placeholder="输入答案或解释"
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
              placeholder="例如：核心概念, 重要"
            />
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
