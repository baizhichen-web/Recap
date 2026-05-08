import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { api } from '@/utils/api';
import { BookOpen, Layers, Settings, RefreshCw, Check, Plus, List, FileText, Database } from 'lucide-react';
import FlashCard from '@/components/FlashCard';
import BooksList from '@/components/BooksList';
import SettingsPage from '@/components/SettingsPage';
import AddBookModal from '@/components/AddBookModal';
import AddCardModal from '@/components/AddCardModal';
import CardsList from '@/components/CardsList';
import ImportModal from '@/components/ImportModal';
import ObsidianImport from '@/components/ObsidianImport';

export default function App() {
  const { 
    books, cards, currentCard, activeTab, showAddBook, loading,
    setBooks, setCards, setCurrentCard, setActiveTab, setShowAddBook, setLoading 
  } = useStore();
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showObsidianImport, setShowObsidianImport] = useState(false);
  const [cardsView, setCardsView] = useState<'flash' | 'list'>('flash');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [booksData, cardsData] = await Promise.all([
        api.books.getList(),
        api.cards.getList(),
      ]);
      setBooks(booksData);
      setCards(cardsData);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRandomCard = async () => {
    setLoading(true);
    setIsFlipped(false);
    try {
      const card = await api.cards.getRandom();
      setCurrentCard(card);
    } catch (error) {
      console.error('获取卡片失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const markMastered = async () => {
    if (!currentCard) return;
    try {
      await api.cards.markMastered(currentCard.id);
      const updatedCards = await api.cards.getList();
      setCards(updatedCards);
      setCurrentCard(null);
    } catch (error) {
      console.error('标记失败:', error);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-cream-100">
      {/* Header */}
      <header className="bg-white shadow-soft px-4 py-3">
        <h1 className="font-display text-lg text-cream-800">阅读回顾</h1>
      </header>

      {/* Tab Navigation */}
      <nav className="flex border-b border-cream-200 bg-white">
        <button 
          onClick={() => setActiveTab('cards')}
          className={`flex-1 flex items-center justify-center gap-1 py-3 text-sm font-medium transition-colors ${
            activeTab === 'cards' ? 'text-cream-800 border-b-2 border-cream-700' : 'text-cream-500 hover:text-cream-700'
          }`}
        >
          <Layers className="w-4 h-4" />
          卡片
        </button>
        <button 
          onClick={() => setActiveTab('books')}
          className={`flex-1 flex items-center justify-center gap-1 py-3 text-sm font-medium transition-colors ${
            activeTab === 'books' ? 'text-cream-800 border-b-2 border-cream-700' : 'text-cream-500 hover:text-cream-700'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          书籍
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={`flex-1 flex items-center justify-center gap-1 py-3 text-sm font-medium transition-colors ${
            activeTab === 'settings' ? 'text-cream-800 border-b-2 border-cream-700' : 'text-cream-500 hover:text-cream-700'
          }`}
        >
          <Settings className="w-4 h-4" />
          设置
        </button>
      </nav>

      {/* Content */}
      <main className="flex-1 overflow-auto p-4">
        {activeTab === 'cards' && (
          <div className="space-y-4">
            {/* Cards View Toggle */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setCardsView('flash');
                  if (!currentCard && cards.length > 0) {
                    getRandomCard();
                  }
                }}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  cardsView === 'flash'
                    ? 'bg-cream-700 text-white'
                    : 'bg-white text-cream-600 hover:bg-cream-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1">
                  <RefreshCw className="w-4 h-4" />
                  抽卡模式
                </div>
              </button>
              <button
                onClick={() => setCardsView('list')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  cardsView === 'list'
                    ? 'bg-cream-700 text-white'
                    : 'bg-white text-cream-600 hover:bg-cream-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1">
                  <List className="w-4 h-4" />
                  列表模式
                </div>
              </button>
            </div>

            {cardsView === 'flash' && (
              <>
                <div className="flex gap-2">
                  <button 
                    onClick={getRandomCard}
                    disabled={loading}
                    className="flex-1 btn-primary flex items-center justify-center gap-2"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    随机卡片
                  </button>
                  <button
                    onClick={() => setShowAddCard(true)}
                    className="btn-secondary flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    添加
                  </button>
                </div>
                
                {currentCard && (
                  <FlashCard 
                    card={currentCard}
                    isFlipped={isFlipped}
                    onFlip={() => setIsFlipped(!isFlipped)}
                    onMastered={markMastered}
                  />
                )}
                
                {!currentCard && !loading && (
                  <div className="card-base p-6 text-center text-cream-500">
                    <Layers className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>还没有知识卡片</p>
                    <p className="text-sm mt-1">点击"随机卡片"开始</p>
                  </div>
                )}
              </>
            )}

            {cardsView === 'list' && (
              <CardsList onAddCard={() => setShowAddCard(true)} />
            )}
          </div>
        )}
        
        {activeTab === 'books' && (
          <BooksList 
            onAddBook={() => setShowAddBook(true)}
            onImport={() => setShowImport(true)}
            onObsidianImport={() => setShowObsidianImport(true)}
          />
        )}
        
        {activeTab === 'settings' && (
          <SettingsPage />
        )}
      </main>

      {/* Modals */}
      <AddBookModal 
        isOpen={showAddBook} 
        onClose={() => setShowAddBook(false)} 
      />
      <AddCardModal 
        isOpen={showAddCard} 
        onClose={() => setShowAddCard(false)} 
      />
      <ImportModal
        isOpen={showImport}
        onClose={() => setShowImport(false)}
      />
      <ObsidianImport
        isOpen={showObsidianImport}
        onClose={() => setShowObsidianImport(false)}
      />
    </div>
  );
}
