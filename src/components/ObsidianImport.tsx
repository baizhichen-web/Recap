import React, { useState } from 'react';
import { X, FolderOpen, Scan, CheckCircle, AlertCircle, BookOpen, Layers, Sparkles, Search } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { scanObsidian, scanDirectoryForBooks, importScanResults, type ScanResult } from '@/utils/obsidianScanner';
import { tauriFs, isTauri } from '@/utils/api';
import type { Book, KnowledgeCard } from '@/types';

interface ObsidianImportProps {
  isOpen: boolean;
  onClose: () => void;
}

type ScanMode = 'vault' | 'directory';

export default function ObsidianImport({ isOpen, onClose }: ObsidianImportProps) {
  const { setBooks, setCards } = useStore();
  const [vaultPath, setVaultPath] = useState('');
  const [scanMode, setScanMode] = useState<ScanMode>('directory');
  const [isScanning, setIsScanning] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);

  if (!isOpen) return null;

  const handleScan = async () => {
    if (!vaultPath.trim()) {
      setError('请输入或选择目录路径');
      return;
    }

    setIsScanning(true);
    setError(null);
    setScanResult(null);

    try {
      let result: ScanResult;
      if (scanMode === 'vault') {
        result = await scanObsidian(vaultPath);
      } else {
        result = await scanDirectoryForBooks(vaultPath);
      }
      setScanResult(result);

      if (result.books.length === 0 && result.concepts.length === 0 && result.sources.length === 0) {
        if (result.errors.length > 0) {
          setError(`未找到可导入的内容。错误信息：${result.errors[0]}`);
        } else {
          setError('该目录下没有找到可识别的 Markdown 文件。请确认路径正确且目录中有 .md 文件。');
        }
      }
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
      await importScanResults(scanResult, setBooks, setCards);
      setImportSuccess(true);
    } catch (err) {
      console.error('导入失败:', err);
      setError(err instanceof Error ? err.message : '导入失败');
    } finally {
      setIsImporting(false);
    }
  };

  const handleClose = () => {
    setScanResult(null);
    setError(null);
    setImportSuccess(false);
    onClose();
  };

  const handleBrowse = async () => {
    if (!isTauri) return;
    try {
      const dir = await tauriFs.selectDirectory();
      if (dir) setVaultPath(dir);
    } catch (err) {
      console.error('选择目录失败:', err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-cream-200">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-cream-600" />
            <h2 className="font-display text-xl text-cream-800">从文件导入</h2>
          </div>
          <button onClick={handleClose} className="text-cream-400 hover:text-cream-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4">
          {importSuccess ? (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="font-display text-lg text-cream-800 mb-2">导入成功！</h3>
              <p className="text-cream-600 mb-4">
                已导入 {scanResult?.books.length || 0} 本书籍和 {scanResult?.concepts.length || 0} 个概念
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
          ) : scanResult && scanResult.books.length > 0 ? (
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

                  {scanResult.books.slice(0, 5).map((book, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 bg-cream-50 rounded ml-4">
                      <BookOpen className="w-3 h-3 text-cream-400" />
                      <span className="text-xs text-cream-700">{book.title}</span>
                      {book.author && <span className="text-xs text-cream-400">— {book.author}</span>}
                    </div>
                  ))}
                  {scanResult.books.length > 5 && (
                    <p className="text-xs text-cream-400 ml-4">...还有 {scanResult.books.length - 5} 本</p>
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
              <div>
                <label className="block text-sm font-medium text-cream-700 mb-2">
                  扫描模式
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setScanMode('directory')}
                    className={`flex-1 p-3 rounded-lg border text-sm transition-colors ${
                      scanMode === 'directory'
                        ? 'border-cream-400 bg-cream-50 text-cream-800'
                        : 'border-cream-200 text-cream-500 hover:border-cream-300'
                    }`}
                  >
                    <Search className="w-4 h-4 mx-auto mb-1" />
                    扫描任意目录
                  </button>
                  <button
                    onClick={() => setScanMode('vault')}
                    className={`flex-1 p-3 rounded-lg border text-sm transition-colors ${
                      scanMode === 'vault'
                        ? 'border-cream-400 bg-cream-50 text-cream-800'
                        : 'border-cream-200 text-cream-500 hover:border-cream-300'
                    }`}
                  >
                    <FolderOpen className="w-4 h-4 mx-auto mb-1" />
                    Obsidian Vault
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-cream-700 mb-1">
                  {scanMode === 'vault' ? 'Obsidian Vault 路径' : '目录路径'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={vaultPath}
                    onChange={(e) => setVaultPath(e.target.value)}
                    placeholder={scanMode === 'vault' ? '输入 Obsidian Vault 的根目录路径' : '输入包含 Markdown 文件的目录路径'}
                    className="flex-1 px-3 py-2 border border-cream-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cream-400"
                  />
                  {isTauri && (
                    <button
                      onClick={handleBrowse}
                      className="px-3 py-2 bg-cream-100 hover:bg-cream-200 text-cream-700 rounded-lg text-sm flex items-center gap-1 transition-colors"
                    >
                      <FolderOpen className="w-4 h-4" />
                      浏览
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-cream-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-cream-700 mb-2">
                  {scanMode === 'vault' ? 'Vault 模式说明' : '目录扫描说明'}
                </h4>
                {scanMode === 'vault' ? (
                  <ol className="text-xs text-cream-600 space-y-1 list-decimal list-inside">
                    <li>扫描 raw/05-books/ 中的书籍笔记</li>
                    <li>提取 wiki/concepts/ 中的核心概念</li>
                    <li>提取 wiki/sources/ 中的来源笔记</li>
                    <li>将关键摘录转换为知识卡片</li>
                  </ol>
                ) : (
                  <ol className="text-xs text-cream-600 space-y-1 list-decimal list-inside">
                    <li>递归扫描目录下所有 .md 文件</li>
                    <li>解析每个文件的 YAML front matter 和内容</li>
                    <li>提取划线、摘要、知识卡片</li>
                    <li>预览后确认导入</li>
                  </ol>
                )}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p className="text-sm">{error}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {!importSuccess && (
          <div className="flex justify-end gap-3 p-4 border-t border-cream-200">
            <button onClick={handleClose} className="btn-secondary">
              取消
            </button>
            {scanResult && scanResult.books.length > 0 ? (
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
                    确认导入 ({scanResult.books.length} 本)
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleScan}
                disabled={isScanning || !vaultPath.trim()}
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
                    扫描目录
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
