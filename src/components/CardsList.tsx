import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { api } from '@/utils/api';
import { Trash2, Check, X, Plus } from 'lucide-react';
import type { KnowledgeCard } from '@/types';

interface CardsListProps {
  onAddCard: () => void;
}

export default function CardsList({ onAddCard }: CardsListProps) {
  const { cards, setCards } = useStore();
  const [filter, setFilter] = useState<'all' | 'unmastered' | 'mastered'>('all');

  const filteredCards = cards.filter(card => {
    if (filter === 'unmastered') return !card.mastered;
    if (filter === 'mastered') return card.mastered;
    return true;
  });

  const handleDelete = async (cardId: string) => {
    if (!confirm('确定要删除这张卡片吗？')) return;
    
    try {
      await api.cards.delete(cardId);
      const updatedCards = await api.cards.getList();
      setCards(updatedCards);
    } catch (error) {
      console.error('删除卡片失败:', error);
      alert('删除卡片失败，请重试');
    }
  };

  const handleToggleMastered = async (card: KnowledgeCard) => {
    try {
      if (card.mastered) {
        await api.cards.update(card.id, { mastered: false });
      } else {
        await api.cards.markMastered(card.id);
      }
      const updatedCards = await api.cards.getList();
      setCards(updatedCards);
    } catch (error) {
      console.error('更新卡片状态失败:', error);
    }
  };

  const getCardTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      concept: '概念',
      quote: '引用',
      question: '问题',
      note: '笔记',
    };
    return labels[type] || type;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-cream-800">
          所有卡片 ({filteredCards.length})
        </h3>
        <button
          onClick={onAddCard}
          className="btn-primary text-sm flex items-center gap-1"
        >
          <Plus className="w-4 h-4" />
          添加卡片
        </button>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1 text-sm rounded-full ${
            filter === 'all'
              ? 'bg-cream-700 text-white'
              : 'bg-cream-100 text-cream-600 hover:bg-cream-200'
          }`}
        >
          全部
        </button>
        <button
          onClick={() => setFilter('unmastered')}
          className={`px-3 py-1 text-sm rounded-full ${
            filter === 'unmastered'
              ? 'bg-cream-700 text-white'
              : 'bg-cream-100 text-cream-600 hover:bg-cream-200'
          }`}
        >
          未掌握
        </button>
        <button
          onClick={() => setFilter('mastered')}
          className={`px-3 py-1 text-sm rounded-full ${
            filter === 'mastered'
              ? 'bg-cream-700 text-white'
              : 'bg-cream-100 text-cream-600 hover:bg-cream-200'
          }`}
        >
          已掌握
        </button>
      </div>

      {filteredCards.length === 0 ? (
        <div className="card-base p-6 text-center text-cream-500">
          <p>没有卡片</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCards.map(card => (
            <div key={card.id} className="card-base p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-cream-100 text-cream-700 px-2 py-0.5 rounded">
                    {card.book_title || '未知书籍'}
                  </span>
                  <span className="text-xs bg-cream-50 text-cream-500 px-2 py-0.5 rounded">
                    {getCardTypeLabel(card.card_type)}
                  </span>
                  {card.mastered && (
                    <span className="text-xs text-green-600 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      已掌握
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleToggleMastered(card)}
                    className={`p-1 rounded ${
                      card.mastered
                        ? 'text-green-600 hover:bg-green-50'
                        : 'text-cream-400 hover:text-cream-600 hover:bg-cream-50'
                    }`}
                    title={card.mastered ? '标记为未掌握' : '标记为已掌握'}
                  >
                    {card.mastered ? (
                      <X className="w-4 h-4" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => handleDelete(card.id)}
                    className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
                    title="删除卡片"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-cream-800 text-sm mb-2">{card.front}</p>
              <p className="text-cream-600 text-sm whitespace-pre-line">{card.back}</p>
              {card.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {card.tags.map(tag => (
                    <span
                      key={tag}
                      className="text-xs bg-cream-50 text-cream-500 px-2 py-0.5 rounded"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
