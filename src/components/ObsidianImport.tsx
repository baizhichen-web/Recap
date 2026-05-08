import React, { useState } from 'react';
import { X, FolderOpen, Scan, CheckCircle, AlertCircle, BookOpen, Layers, Sparkles } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { importFromObsidian, type ScanResult } from '@/utils/obsidianScanner';
import { tauriFs, isTauri } from '@/utils/api';
import type { Book, KnowledgeCard } from '@/types';

interface ObsidianImportProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ObsidianImport({ isOpen, onClose }: ObsidianImportProps) {
  const { setBooks, setCards } = useStore();
  const [vaultPath, setVaultPath] = useState('e:\\Desktop\\AI_itself\\workspace_with_aiworkspace_with_ai\\bAI\\bAI');
  const [isScanning, setIsScanning] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);
  
  const [selectBooks, setSelectBooks] = useState(true);
  const [selectConcepts, setSelectConcepts] = useState(true);
  const [selectSources, setSelectSources] = useState(true);

  if (!isOpen) return null;

  const handleScan = async () => {
    if (!vaultPath.trim()) {
      setError('请输入 Obsidian Vault 路径');
      return;
    }

    setIsScanning(true);
    setError(null);
    setScanResult(null);

    try {
      const result = await importFromObsidian(vaultPath, setBooks, setCards);
      setScanResult(result);
    } catch (err) {
      console.error('扫描失败:', err);
      setError(err instanceof Error ? err.message : '扫描失败，请检查路径是否正确');
    } finally {
      setIsScanning(false);
    }
  };

  const handleImport = async () => {
    if (!scanResult) return;

    setIsImporting(true);
    setError(null);

    try {
      await importFromObsidian(vaultPath, setBooks, setCards);
      setImportSuccess(true);
    } catch (err) {
      console.error('导入失败:', err);
      setError(err instanceof Error ? err.message : '导入失败');
    } finally {
      setIsImporting(false);
    }
  };

  const handleClose = () => {
    setVaultPath('e:\\Desktop\\AI_itself\\workspace_with_aiworkspace_with_ai\\bAI\\bAI');
    setScanResult(null);
    setError(null);
    setImportSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-cream-200">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-cream-600" />
            <h2 className="font-display text-xl text-cream-800">从 Obsidian 导入</h2>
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
              <p className="text-cream-600 mb-4">
                已从 Obsidian Vault 导入 {scanResult?.books.length || 0} 本书籍和 {scanResult?.concepts.length || 0} 个概念
              </p>
              <div className="flex justify-center gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-cream-700">{scanResult?.totalQuotes || 0}</div>
                  <div className="text-sm text-cream-500">条关键摘录</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-cream-700">{scanResult?.totalCards || 0}</div>
                  <div className="text-sm text-cream-500">张知识卡片</div>
                </div>
              </div>
              <button onClick={handleClose} className="btn-primary">
                完成
              </button>
            </div>
          ) : scanResult ? (
            <div className="space-y-4">
              <div className="card-base p-4">
                <h3 className="font-medium text-cream-800 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cream-600" />
                  扫描结果预览
                </h3>
                
                <div className="space-y-2">
                  {scanResult.books.length > 0 && (
                    <div className="flex items-center justify-between p-2 bg-cream-50 rounded">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-cream-600" />
                        <span className="text-sm text-cream-700">
                          书籍 ({scanResult.books.length} 本)
                        </span>
                      </div>
                      <span className="text-xs text-cream-500">
                        {scanResult.books.reduce((sum, b) => sum + b.highlights.length, 0)} 条划线
                      </span>
                    </div>
                  )}
                  
                  {scanResult.concepts.length > 0 && (
                    <div className="flex items-center justify-between p-2 bg-cream-50 rounded">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-cream-600" />
                        <span className="text-sm text-cream-700">
                          核心概念 ({scanResult.concepts.length} 个)
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {scanResult.sources.length > 0 && (
                    <div className="flex items-center justify-between p-2 bg-cream-50 rounded">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-cream-600" />
                        <span className="text-sm text-cream-700">
                          来源笔记 ({scanResult.sources.length} 篇)
                        </span>
                      </div>
                      <span className="text-xs text-cream-500">
                        {scanResult.sources.reduce((sum, s) => sum + s.keyQuotes.length, 0)} 条摘录
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                  <p className="text-xs text-yellow-700">
                    <strong>即将导入的内容：</strong>
                    <br />• 书籍的关键摘录 → 知识卡片
                    <br />• 核心概念的精确定义 → 概念卡片
                    <br />• 来源笔记的要点 → 复习材料
                  </p>
                </div>
              </div>
              
              {scanResult.errors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-xs text-red-700 mb-2">
                    <strong>部分文件解析失败（不影响导入）：</strong>
                  </p>
                  <ul className="text-xs text-red-600 list-disc list-inside">
                    {scanResult.errors.slice(0, 3).map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                    {scanResult.errors.length > 3 && (
                      <li>...还有 {scanResult.errors.length - 3} 个错误</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Vault Path Input */}
              <div>
                <label className="block text-sm font-medium text-cream-700 mb-1">
                  Obsidian Vault 路径
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={vaultPath}
                    onChange={(e) => setVaultPath(e.target.value)}
                    placeholder="输入 Obsidian Vault 的根目录路径"
                    className="flex-1 px-3 py-2 border border-cream-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cream-400"
                  />
                  {isTauri && (
                    <button
                      onClick={async () => {
                        const dir = await tauriFs.selectDirectory();
                        if (dir) setVaultPath(dir);
                      }}
                      className="px-3 py-2 bg-cream-100 hover:bg-cream-200 text-cream-700 rounded-lg text-sm flex items-center gap-1 transition-colors"
                    >
                      <FolderOpen className="w-4 h-4" />
                      浏览
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Select */}
              <div className="card-base p-4">
                <h4 className="text-sm font-medium text-cream-700 mb-3">导入选项</h4>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectBooks}
                      onChange={(e) => setSelectBooks(e.target.checked)}
                      className="w-4 h-4 text-cream-600 rounded border-cream-300"
                    />
                    <span className="text-sm text-cream-700">
                      导入书籍的关键摘录
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectConcepts}
                      onChange={(e) => setSelectConcepts(e.target.checked)}
                      className="w-4 h-4 text-cream-600 rounded border-cream-300"
                    />
                    <span className="text-sm text-cream-700">
                      导入核心概念的定义
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectSources}
                      onChange={(e) => setSelectSources(e.target.checked)}
                      className="w-4 h-4 text-cream-600 rounded border-cream-300"
                    />
                    <span className="text-sm text-cream-700">
                      导入来源笔记的要点
                    </span>
                  </label>
                </div>
              </div>

              {/* Info Box */}
              <div className="bg-cream-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-cream-700 mb-2">导入流程说明</h4>
                <ol className="text-xs text-cream-600 space-y-1 list-decimal list-inside">
                  <li>扫描 Vault 中的书籍笔记（raw/05-books/）</li>
                  <li>提取核心概念（wiki/concepts/）</li>
                  <li>提取来源笔记的关键摘录（wiki/sources/）</li>
                  <li>将关键摘录转换为知识卡片</li>
                  <li>在阅读回顾工具中复习巩固</li>
                </ol>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p className="text-sm">{error}</p>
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
            {scanResult ? (
              <button
                onClick={handleImport}
                disabled={isImporting}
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
                    确认导入
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleScan}
                disabled={isScanning}
                className="btn-primary flex items-center gap-2"
              >
                {isScanning ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    扫描中...
                  </>
                ) : (
                  <>
                    <Scan className="w-4 h-4" />
                    扫描 Vault
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
