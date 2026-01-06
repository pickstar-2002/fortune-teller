import React, { useState, useEffect } from 'react';
import { FileText, Book, Sparkles, ChevronDown, ChevronRight, Eye, Upload, Trash2 } from 'lucide-react';

interface KnowledgeItem {
  id: string;
  name: string;
  description: string;
  type: 'builtin' | 'custom';
  format: 'json' | 'md' | 'txt' | 'pdf';
  size?: number;
  itemCount?: number;
  lastUpdated: string;
  content?: any;
}

interface BuiltinKnowledge {
  'tarot-meanings': KnowledgeItem;
  'spread-definitions': KnowledgeItem;
  'reading-templates': KnowledgeItem;
}

interface KnowledgeManagerProps {
  onViewContent?: (item: KnowledgeItem) => void;
  onUploadNew?: () => void;
}

export const KnowledgeManager: React.FC<KnowledgeManagerProps> = ({
  onViewContent,
  onUploadNew
}) => {
  const [builtinKnowledge, setBuiltinKnowledge] = useState<BuiltinKnowledge | null>(null);
  const [customKnowledge, setCustomKnowledge] = useState<KnowledgeItem[]>([]);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['builtin']));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBuiltinKnowledge();
    loadCustomKnowledge();
  }, []);

  const loadBuiltinKnowledge = async () => {
    try {
      const items = await Promise.all([
        fetchKnowledgeData('tarot-meanings.json'),
        fetchKnowledgeData('spread-definitions.json'),
        fetchKnowledgeData('reading-templates.json')
      ]);

      setBuiltinKnowledge({
        'tarot-meanings': {
          id: 'tarot-meanings',
          name: '塔罗牌义知识库',
          description: '78张塔罗牌的详细牌义、象征意义和解读要点',
          type: 'builtin',
          format: 'json',
          itemCount: items[0]?.knowledgeBase?.cards?.major_arcana?.length +
                     Object.values(items[0]?.knowledgeBase?.cards?.minor_arcana || {})
                       .reduce((sum: number, arr: any) => sum + arr.length, 0) || 78,
          lastUpdated: items[0]?.knowledgeBase?.lastUpdated || '2025-12-31',
          content: items[0]?.knowledgeBase
        },
        'spread-definitions': {
          id: 'spread-definitions',
          name: '牌阵定义知识库',
          description: '各种经典塔罗牌阵的定义、位置含义和使用指南',
          type: 'builtin',
          format: 'json',
          itemCount: items[1]?.knowledgeBase?.spreads?.length || 10,
          lastUpdated: items[1]?.knowledgeBase?.lastUpdated || '2025-12-31',
          content: items[1]?.knowledgeBase
        },
        'reading-templates': {
          id: 'reading-templates',
          name: '解读模板知识库',
          description: '各种塔罗解读的模板框架、示例和话术',
          type: 'builtin',
          format: 'json',
          itemCount: Object.keys(items[2]?.knowledgeBase?.specific_spread_templates || {}).length +
                   Object.keys(items[2]?.knowledgeBase?.topic_specific_templates || {}).length || 10,
          lastUpdated: items[2]?.knowledgeBase?.lastUpdated || '2025-12-31',
          content: items[2]?.knowledgeBase
        }
      });
    } catch (error) {
      console.error('Failed to load builtin knowledge:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCustomKnowledge = async () => {
    try {
      const stored = localStorage.getItem('custom_knowledge_bases');
      if (stored) {
        setCustomKnowledge(JSON.parse(stored));
      }

      // 添加内置的占卜案例（作为markdown文件）
      setCustomKnowledge(prev => [...prev, {
        id: 'fortune-reading-cases',
        name: '占卜实战案例库',
        description: '真实的塔罗占卜案例，涵盖感情、事业、个人成长等多个领域',
        type: 'custom',
        format: 'md',
        itemCount: 10,
        lastUpdated: '2025-12-31'
      }]);
    } catch (error) {
      console.error('Failed to load custom knowledge:', error);
    }
  };

  const fetchKnowledgeData = async (filename: string) => {
    try {
      const response = await fetch(`/data/knowledge/${filename}`);
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error(`Failed to fetch ${filename}:`, error);
      return null;
    }
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  const handleDeleteCustom = (id: string) => {
    if (id === 'fortune-reading-cases') return; // 不允许删除内置案例

    if (confirm('确定要删除这个知识库吗？')) {
      setCustomKnowledge(prev => {
        const updated = prev.filter(item => item.id !== id);
        localStorage.setItem('custom_knowledge_bases', JSON.stringify(
          updated.filter(item => item.id !== 'fortune-reading-cases')
        ));
        return updated;
      });
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'json': return <Book className="w-4 h-4 text-purple-400" />;
      case 'md': return <FileText className="w-4 h-4 text-blue-400" />;
      default: return <FileText className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTypeBadge = (type: string) => {
    if (type === 'builtin') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
          <Sparkles className="w-3 h-3" />
          内置
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
        <Upload className="w-3 h-3" />
        自定义
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white mb-1">知识库管理</h2>
          <p className="text-sm text-gray-400">
            管理内置和自定义知识库，这些知识库将用于AI占卜解读
          </p>
        </div>
        {onUploadNew && (
          <button
            onClick={onUploadNew}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center gap-2 transition-colors"
          >
            <Upload className="w-4 h-4" />
            上传知识库
          </button>
        )}
      </div>

      {/* 内置知识库 */}
      <div className="bg-gray-900/50 rounded-xl border border-purple-500/20 overflow-hidden">
        <button
          onClick={() => toggleSection('builtin')}
          className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
        >
          <div className="flex items-center gap-2">
            {expandedSections.has('builtin') ? (
              <ChevronDown className="w-5 h-5 text-purple-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-purple-400" />
            )}
            <span className="font-medium text-white">内置知识库</span>
            <span className="text-sm text-gray-400">
              ({builtinKnowledge ? Object.keys(builtinKnowledge).length : 0} 个)
            </span>
          </div>
        </button>

        {expandedSections.has('builtin') && builtinKnowledge && (
          <div className="border-t border-purple-500/20 divide-y divide-gray-800">
            {Object.values(builtinKnowledge).map(item => (
              <div
                key={item.id}
                className="p-4 hover:bg-gray-800/20 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      {getFormatIcon(item.format)}
                      <h3 className="font-medium text-white">{item.name}</h3>
                      {getTypeBadge(item.type)}
                    </div>
                    <p className="text-sm text-gray-400 mb-2">{item.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>包含 {item.itemCount} 个项目</span>
                      <span>更新于 {item.lastUpdated}</span>
                    </div>
                  </div>
                  {onViewContent && (
                    <button
                      onClick={() => onViewContent(item)}
                      className="px-3 py-1.5 text-sm bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg flex items-center gap-1.5 transition-colors flex-shrink-0"
                    >
                      <Eye className="w-4 h-4" />
                      查看内容
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 自定义知识库 */}
      <div className="bg-gray-900/50 rounded-xl border border-blue-500/20 overflow-hidden">
        <button
          onClick={() => toggleSection('custom')}
          className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
        >
          <div className="flex items-center gap-2">
            {expandedSections.has('custom') ? (
              <ChevronDown className="w-5 h-5 text-blue-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-blue-400" />
            )}
            <span className="font-medium text-white">自定义知识库</span>
            <span className="text-sm text-gray-400">
              ({customKnowledge.length} 个)
            </span>
          </div>
        </button>

        {expandedSections.has('custom') && (
          <div className="border-t border-blue-500/20 divide-y divide-gray-800">
            {customKnowledge.length === 0 ? (
              <div className="p-8 text-center">
                <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400 mb-4">还没有自定义知识库</p>
                {onUploadNew && (
                  <button
                    onClick={onUploadNew}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg inline-flex items-center gap-2 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    上传第一个知识库
                  </button>
                )}
              </div>
            ) : (
              customKnowledge.map(item => (
                <div
                  key={item.id}
                  className="p-4 hover:bg-gray-800/20 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        {getFormatIcon(item.format)}
                        <h3 className="font-medium text-white">{item.name}</h3>
                        {getTypeBadge(item.type)}
                      </div>
                      <p className="text-sm text-gray-400 mb-2">{item.description}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        {item.itemCount && <span>包含 {item.itemCount} 个项目</span>}
                        {item.size && <span>大小 {(item.size / 1024).toFixed(1)} KB</span>}
                        <span>更新于 {item.lastUpdated}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {onViewContent && (
                        <button
                          onClick={() => onViewContent(item)}
                          className="px-3 py-1.5 text-sm bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg flex items-center gap-1.5 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          查看
                        </button>
                      )}
                      {item.id !== 'fortune-reading-cases' && (
                        <button
                          onClick={() => handleDeleteCustom(item.id)}
                          className="p-1.5 text-sm bg-gray-800 hover:bg-red-900/30 text-gray-400 hover:text-red-400 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* 提示信息 */}
      <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl">
        <p className="text-sm text-purple-200">
          💡 <strong>提示：</strong>内置知识库是系统提供的专业塔罗知识，涵盖牌义、牌阵和解读模板。
          自定义知识库可以是你上传的占卜案例、个人笔记或其他相关资料。
        </p>
      </div>
    </div>
  );
};
