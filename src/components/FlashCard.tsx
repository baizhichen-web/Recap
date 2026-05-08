import React from 'react';
import { Check, BookOpen } from 'lucide-react';
import type { KnowledgeCard } from '@/types';

interface FlashCardProps {
  card: KnowledgeCard;
  isFlipped: boolean;
  onFlip: () => void;
  onMastered: () => void;
}

export default function FlashCard({ card, isFlipped, onFlip, onMastered }: FlashCardProps) {
  return (
    <div className="perspective-1000">
      <div 
        className={`flip-card relative w-full aspect-[3/4] cursor-pointer ${isFlipped ? 'flipped' : ''}`}
        onClick={onFlip}
      >
        {/* Front */}
        <div className="absolute inset-0 backface-hidden">
          <div className="card-base h-full p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs bg-cream-100 text-cream-700 px-2 py-1 rounded">
                {card.book_title || '未知书籍'}
              </span>
              {card.mastered && (
                <span className="text-xs text-green-600 flex items-center gap-1">
                  <Check className="w-3 h-3" /> 已掌握
                </span>
              )}
            </div>
            
            <div className="flex-1 flex items-center justify-center">
              <p className="text-cream-800 text-center leading-relaxed">
                {card.front}
              </p>
            </div>
            
            <div className="text-center text-xs text-cream-400 pt-4">
              点击翻转查看答案
            </div>
          </div>
        </div>
        
        {/* Back */}
        <div className="absolute inset-0 backface-hidden rotate-y-180">
          <div className="card-base h-full p-6 flex flex-col bg-cream-50">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-cream-500">答案</span>
            </div>
            
            <div className="flex-1 flex items-center justify-center overflow-auto">
              <p className="text-cream-800 text-center leading-relaxed whitespace-pre-line">
                {card.back}
              </p>
            </div>
            
            <div className="pt-4">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onMastered();
                }}
                className="w-full btn-secondary"
              >
                <Check className="w-4 h-4 inline mr-1" />
                标记已掌握
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
