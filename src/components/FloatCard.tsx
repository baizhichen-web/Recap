import React, { useEffect, useState } from 'react';
import { listen } from '@tauri-apps/api/event';
import { invoke } from '@tauri-apps/api/core';
import type { KnowledgeCard } from '@/types';

export default function FloatCard() {
  const [card, setCard] = useState<KnowledgeCard | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isHiding, setIsHiding] = useState(false);

  const loadRandomCard = async () => {
    try {
      const result = await invoke<KnowledgeCard | null>('get_random_card');
      setCard(result);
      setIsFlipped(false);
    } catch (err) {
      console.error('[FloatCard] 获取卡片失败:', err);
    }
  };

  useEffect(() => {
    loadRandomCard();

    const unlisten = Promise.all([
      listen('float-show', () => {
        setIsHiding(false);
        loadRandomCard();
      }),
      listen('float-hide', () => {
        setIsHiding(true);
        setTimeout(() => {
          invoke('hide_float_card').catch(console.error);
        }, 300);
      }),
      listen('float-next', () => {
        loadRandomCard();
      }),
    ]);

    return () => {
      unlisten.then(listeners => {
        listeners.forEach(fn => fn());
      });
    };
  }, []);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    loadRandomCard();
  };

  const handleMastered = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!card) return;
    try {
      await invoke('mark_card_mastered', { cardId: card.id });
      loadRandomCard();
    } catch (err) {
      console.error('[FloatCard] 标记失败:', err);
    }
  };

  const handleClose = () => {
    setIsHiding(true);
    setTimeout(() => {
      invoke('hide_float_card').catch(console.error);
    }, 300);
  };

  if (!card) {
    return (
      <div className="float-card-container">
        <div className="float-card-empty">
          <p>没有可复习的卡片</p>
          <button onClick={handleClose} className="float-close">✕</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`float-card-container ${isHiding ? 'float-hiding' : ''}`}>
      <div className="float-card-drag-region">
        <span className="float-card-badge">Recap</span>
        <div className="float-card-actions">
          <button onClick={handleNext} className="float-action-btn" title="下一张">→</button>
          <button onClick={handleClose} className="float-close" title="关闭">✕</button>
        </div>
      </div>

      <div className="float-card-body" onClick={handleFlip}>
        <div className={`float-card-flipper ${isFlipped ? 'flipped' : ''}`}>
          <div className="float-card-front">
            <p className="float-card-source">{card.book_title || '未知书籍'}</p>
            <p className="float-card-text">{card.front}</p>
            <p className="float-card-hint">点击翻转</p>
          </div>
          <div className="float-card-back">
            <p className="float-card-text">{card.back}</p>
            <div className="float-card-bottom">
              <button onClick={handleMastered} className="float-mastered-btn">
                ✓ 已掌握
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
