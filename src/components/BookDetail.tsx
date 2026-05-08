import React, { useState } from 'react';
import { X, Plus, BookOpen, Highlighter, FileText, Bookmark, ChevronRight, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { api } from '@/utils/api';
import type { Book, Highlight, Summary } from '@/types';

interface BookDetailProps {
  book: Book;
  onClose: () => void;
}

export default function BookDetail({ book, onClose }: BookDetailProps) {
  const { setBooks, setCards } = useStore();
  const [activeTab, setActiveTab] = useState<'highlights' | 'summaries'>('highlights');
  const [showAddHighlight, setShowAddHighlight] = useState(false);
  const [showAddSummary, setShowAddSummary] = useState(false);
  const [newHighlight, setNewHighlight] = useState({
    content: '',
    chapter: '',
    page: '',
    color: 'yellow' as const,
  });
  const [newSummary, setNewSummary] = useState({
    content: '',
    chapter: '',
  });

  const handleAddHighlight = async () => {
    if (!newHighlight.content.trim()) return;
    
    try {
      await api.highlights.add(book.id, {
        content: newHighlight.content,
        chapter: newHighlight.chapter || undefined,
        page: newHighlight.page ? parseInt(newHighlight.page) : undefined,
        color: newHighlight.color,
      });
      
      const updatedBooks = await api.books.getList();
      setBooks(updatedBooks);
      
      setNewHighlight({ content: '', chapter: '', page: '', color: 'yellow' });
      setShowAddHighlight(false);
    } catch (error) {
      console.error('添加划线失败:', error);
      alert('添加划线失败');
    }
  };

  const handleAddSummary = async () => {
    if (!newSummary.content.trim()) return;
    
    try {
      await api.summaries.add(book.id, {
        content: newSummary.content,
        chapter: newSummary.chapter || undefined,
      });
      
      const updatedBooks = await api.books.getList();
      setBooks(updatedBooks);
      
      setNewSummary({ content: '', chapter: '' });
      setShowAddSummary(false);
    } catch (error) {
      console.error('添加摘要失败:', error);
      alert('添加摘要失败');
    }
  };

  const handleDeleteHighlight = async (highlightId: string) => {
    if (!confirm('确定删除这条划线吗？')) return;
    
    try {
      await api.highlights.delete(book.id, highlightId);
      const updatedBooks = await api.books.getList();
      setBooks(updatedBooks);
    } catch (error) {
      console.error('删除划线失败:', error);
    }
  };

  const handleDeleteSummary = async (summaryId: string) => {
    if (!confirm('确定删除这个摘要吗？')) return;
    
    try {
      await api.summaries.delete(book.id, summaryId);
      const updatedBooks = await api.books.getList();
      setBooks(updatedBooks);
    } catch (error) {
      console.error('删除摘要失败:', error);
    }
  };

  const handleCreateCardFromHighlight = async (highlight: Highlight) => {
    try {
      const card = await api.cards.add({
        book_id: book.id,
        book_title: book.title,
        card_type: 'quote',
        front: `这段内容的核心观点是什么？`,
        back: highlight.content,
        tags: ['划线摘录'],
        highlight_id: highlight.id,
      });
      
      const updatedCards = await api.cards.getList();
      setCards(updatedCards);
      alert('已从划线创建知识卡片！');
    } catch (error) {
      console.error('创建卡片失败:', error);
      alert('创建卡片失败');
    }
  };

  const getHighlightColor = (color?: string) => {
    const colors: Record<string, string> = {
      yellow: 'bg-yellow-100 border-yellow-300',
      green: 'bg-green-100 border-green-300',
      blue: 'bg-blue-100 border-blue-300',
      pink: 'bg-pink-100 border-pink-300',
      orange: 'bg-orange-100 border-orange-300',
    };
    return colors[color || 'yellow'];
  };

  const getReadingStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'to-read': '待读',
      'reading': '在读',
      'completed': '已读',
    };
    return labels[status] || status;
  };

  const getReadingStatusClass = (status: string) => {
    const classes: Record<string, string> = {
      'to-read': 'bg-cream-100 text-cream-700',
      'reading': 'bg-blue-100 text-blue-700',
      'completed': 'bg-green-100 text-green-700',
    };
    return classes[status] || 'bg-cream-100 text-cream-700';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-cream-200">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="w-5 h-5 text-cream-600" />
              <h2 className="font-display text-xl text-cream-800">{book.title}</h2>
            </div>
            <p className="text-cream-500 text-sm">{book.author}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${getReadingStatusClass(book.reading_status)}`}>
                {getReadingStatusLabel(book.reading_status)}
              </span>
              {book.highlights.length > 0 && (
                <span className="text-xs text-cream-500">
                  {book.highlights.length} 条划线
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} className="text-cream-400 hover:text-cream-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-cream-200">
          <button
            onClick={() => setActiveTab('highlights')}
            className={`flex-1 flex items-center justify-center gap-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'highlights' ? 'text-cream-800 border-b-2 border-cream-700' : 'text-cream-500 hover:text-cream-700'
            }`}
          >
            <Highlighter className="w-4 h-4" />
            划线 ({book.highlights.length})
          </button>
          <button
            onClick={() => setActiveTab('summaries')}
            className={`flex-1 flex items-center justify-center gap-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'summaries' ? 'text-cream-800 border-b-2 border-cream-700' : 'text-cream-500 hover:text-cream-700'
            }`}
          >
            <FileText className="w-4 h-4" />
            摘要 ({book.summaries.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          {activeTab === 'highlights' && (
            <div className="space-y-3">
              {/* Add Highlight Form */}
              {showAddHighlight && (
                <div className="card-base p-4 space-y-3">
                  <input
                    type="text"
                    placeholder="章节（可选）"
                    value={newHighlight.chapter}
                    onChange={(e) => setNewHighlight({ ...newHighlight, chapter: e.target.value })}
                    className="w-full px-3 py-2 border border-cream-200 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="页码（可选）"
                    value={newHighlight.page}
                    onChange={(e) => setNewHighlight({ ...newHighlight, page: e.target.value })}
                    className="w-full px-3 py-2 border border-cream-200 rounded-lg text-sm"
                  />
                  <textarea
                    placeholder="划线内容"
                    value={newHighlight.content}
                    onChange={(e) => setNewHighlight({ ...newHighlight, content: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-cream-200 rounded-lg text-sm resize-none"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-cream-500">颜色：</span>
                    {['yellow', 'green', 'blue', 'pink', 'orange'].map((color) => (
                      <button
                        key={color}
                        onClick={() => setNewHighlight({ ...newHighlight, color: color as any })}
                        className={`w-6 h-6 rounded-full ${
                          newHighlight.color === color ? 'ring-2 ring-cream-500 ring-offset-1' : ''
                        } bg-${color}-400`}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowAddHighlight(false)}
                      className="flex-1 btn-secondary text-sm"
                    >
                      取消
                    </button>
                    <button onClick={handleAddHighlight} className="flex-1 btn-primary text-sm">
                      添加划线
                    </button>
                  </div>
                </div>
              )}

              {/* Highlights List */}
              {book.highlights.length === 0 ? (
                <div className="card-base p-6 text-center text-cream-500">
                  <Highlighter className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>还没有划线</p>
                  <button onClick={() => setShowAddHighlight(true)} className="btn-secondary mt-3 text-sm">
                    添加划线
                  </button>
                </div>
              ) : (
                <>
                  {book.highlights.map((highlight) => (
                    <div
                      key={highlight.id}
                      className={`card-base p-4 border-l-4 ${getHighlightColor(highlight.color)}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-cream-800 text-sm leading-relaxed">{highlight.content}</p>
                          <div className="flex items-center gap-3 mt-2 text-xs text-cream-500">
                            {highlight.chapter && (
                              <span className="flex items-center gap-1">
                                <Bookmark className="w-3 h-3" />
                                {highlight.chapter}
                              </span>
                            )}
                            {highlight.page && (
                              <span>第 {highlight.page} 页</span>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1 ml-3">
                          <button
                            onClick={() => handleCreateCardFromHighlight(highlight)}
                            className="p-2 text-cream-500 hover:text-cream-700 hover:bg-cream-50 rounded transition-colors"
                            title="从划线创建卡片"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteHighlight(highlight.id)}
                            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="删除划线"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {/* Add Button */}
              {!showAddHighlight && book.highlights.length > 0 && (
                <button
                  onClick={() => setShowAddHighlight(true)}
                  className="w-full btn-secondary text-sm flex items-center justify-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  添加划线
                </button>
              )}
            </div>
          )}

          {activeTab === 'summaries' && (
            <div className="space-y-3">
              {/* Add Summary Form */}
              {showAddSummary && (
                <div className="card-base p-4 space-y-3">
                  <input
                    type="text"
                    placeholder="章节（可选）"
                    value={newSummary.chapter}
                    onChange={(e) => setNewSummary({ ...newSummary, chapter: e.target.value })}
                    className="w-full px-3 py-2 border border-cream-200 rounded-lg text-sm"
                  />
                  <textarea
                    placeholder="摘要内容"
                    value={newSummary.content}
                    onChange={(e) => setNewSummary({ ...newSummary, content: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-cream-200 rounded-lg text-sm resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowAddSummary(false)}
                      className="flex-1 btn-secondary text-sm"
                    >
                      取消
                    </button>
                    <button onClick={handleAddSummary} className="flex-1 btn-primary text-sm">
                      添加摘要
                    </button>
                  </div>
                </div>
              )}

              {/* Summaries List */}
              {book.summaries.length === 0 ? (
                <div className="card-base p-6 text-center text-cream-500">
                  <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>还没有摘要</p>
                  <button onClick={() => setShowAddSummary(true)} className="btn-secondary mt-3 text-sm">
                    添加摘要
                  </button>
                </div>
              ) : (
                <>
                  {book.summaries.map((summary) => (
                    <div key={summary.id} className="card-base p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          {summary.chapter && (
                            <p className="text-xs text-cream-500 mb-1">{summary.chapter}</p>
                          )}
                          <p className="text-cream-800 text-sm leading-relaxed">{summary.content}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteSummary(summary.id)}
                          className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="删除摘要"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {/* Add Button */}
              {!showAddSummary && book.summaries.length > 0 && (
                <button
                  onClick={() => setShowAddSummary(true)}
                  className="w-full btn-secondary text-sm flex items-center justify-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  添加摘要
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
