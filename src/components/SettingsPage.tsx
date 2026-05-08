import React, { useEffect, useState } from 'react';
import { FolderOpen, Save } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { api } from '@/utils/api';
import type { AppSettings } from '@/types';

export default function SettingsPage() {
  const { settings, setSettings } = useStore();
  const [localSettings, setLocalSettings] = useState<Partial<AppSettings>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await api.settings.get();
      setSettings(data);
      setLocalSettings(data);
    } catch (error) {
      console.error('加载设置失败:', error);
    }
  };

  const selectBooksDir = async () => {
    try {
      const dirPath = await api.fs.selectDirectory();
      if (dirPath) {
        setLocalSettings(prev => ({ ...prev, books_directory: dirPath }));
      }
    } catch (error) {
      console.error('选择目录失败:', error);
    }
  };

  const selectKnowledgeBaseDir = async () => {
    try {
      const dirPath = await api.fs.selectDirectory();
      if (dirPath) {
        setLocalSettings(prev => ({ ...prev, knowledge_base_directory: dirPath }));
      }
    } catch (error) {
      console.error('选择目录失败:', error);
    }
  };

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      const newSettings: AppSettings = {
        books_directory: localSettings.books_directory,
        knowledge_base_directory: localSettings.knowledge_base_directory,
        auto_save: localSettings.auto_save ?? true,
      };
      const saved = await api.settings.update(newSettings);
      setSettings(saved);
    } catch (error) {
      console.error('保存设置失败:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="card-base p-4">
        <h3 className="font-medium text-cream-800 mb-3">书籍目录</h3>
        <div className="space-y-2">
          <button 
            onClick={selectBooksDir}
            className="w-full btn-secondary flex items-center justify-center gap-2"
          >
            <FolderOpen className="w-4 h-4" />
            选择书籍目录
          </button>
          {localSettings.books_directory && (
            <p className="text-xs text-cream-500 break-all">{localSettings.books_directory}</p>
          )}
        </div>
      </div>

      <div className="card-base p-4">
        <h3 className="font-medium text-cream-800 mb-3">知识库目录</h3>
        <div className="space-y-2">
          <button 
            onClick={selectKnowledgeBaseDir}
            className="w-full btn-secondary flex items-center justify-center gap-2"
          >
            <FolderOpen className="w-4 h-4" />
            选择知识库目录
          </button>
          {localSettings.knowledge_base_directory && (
            <p className="text-xs text-cream-500 break-all">{localSettings.knowledge_base_directory}</p>
          )}
        </div>
      </div>

      <button 
        onClick={saveSettings}
        disabled={isSaving}
        className="w-full btn-primary flex items-center justify-center gap-2"
      >
        <Save className="w-4 h-4" />
        {isSaving ? '保存中...' : '保存设置'}
      </button>
    </div>
  );
}
