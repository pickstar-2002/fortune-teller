import React, { useState } from 'react';
import { ArrowLeft, Settings, Sparkles } from 'lucide-react';
import { KnowledgeManager, KnowledgeViewer } from '../components/Knowledge';

interface KnowledgeItem {
  id: string;
  name: string;
  description: string;
  type: 'builtin' | 'custom';
  format: 'json' | 'md' | 'txt' | 'pdf';
  content?: any;
}

export const KnowledgePage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [selectedKnowledge, setSelectedKnowledge] = useState<KnowledgeItem | null>(null);

  const handleViewContent = (item: KnowledgeItem) => {
    setSelectedKnowledge(item);
  };

  const handleCloseViewer = () => {
    setSelectedKnowledge(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
      {/* 星空背景效果 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-0.5 h-0.5 bg-white rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                opacity: Math.random() * 0.7 + 0.3
              }}
            />
          ))}
        </div>
      </div>

      {/* 主内容 */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* 头部 */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-400" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-white mb-1 flex items-center gap-3">
                <Sparkles className="w-8 h-8 text-purple-400" />
                知识库管理
              </h1>
              <p className="text-gray-400">
                管理塔罗占卜知识库，为AI解读提供专业支持
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
              <Settings className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        {/* 主要内容区域 */}
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-purple-500/20 p-6">
          <KnowledgeManager
            onViewContent={handleViewContent}
          />
        </div>

        {/* 统计信息 */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-purple-500/20 p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Sparkles className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">内置知识库</p>
                <p className="text-2xl font-bold text-white">3 个</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-400">总条目数</p>
                <p className="text-2xl font-bold text-white">110+ 条</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-green-500/20 p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-400">状态</p>
                <p className="text-2xl font-bold text-white">就绪</p>
              </div>
            </div>
          </div>
        </div>

        {/* 使用提示 */}
        <div className="mt-6 p-4 bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-xl border border-purple-500/20">
          <h3 className="font-medium text-white mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            知识库使用指南
          </h3>
          <ul className="space-y-1 text-sm text-gray-300">
            <li>• 内置知识库包含专业塔罗知识，无需额外配置即可使用</li>
            <li>• 点击"查看内容"可以浏览知识库的详细信息</li>
            <li>• 这些知识库将增强AI占卜解读的准确性和专业性</li>
            <li>• 自定义知识库功能即将推出，支持上传个人占卜案例</li>
          </ul>
        </div>
      </div>

      {/* 知识库查看器 */}
      {selectedKnowledge && (
        <KnowledgeViewer
          knowledgeItem={selectedKnowledge}
          onClose={handleCloseViewer}
        />
      )}
    </div>
  );
};
