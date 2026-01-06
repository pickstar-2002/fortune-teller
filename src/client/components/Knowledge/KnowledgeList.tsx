// 知识库列表组件 - 展示内置知识库和用户上传的知识库

import { useEffect, useState } from 'react';
import { useKnowledgeStore } from '../../store/knowledgeStore';
import { Trash2, FileText, Clock, Book, Sparkles, ChevronDown, ChevronRight } from 'lucide-react';
import KnowledgeBubble from './KnowledgeBubble';

interface BuiltinKnowledge {
  id: string;
  name: string;
  description: string;
  itemCount: number;
  lastUpdated: string;
  type: 'builtin';
  format: 'json' | 'md';
}

const BUILTIN_KNOWLEDGE_BASES: BuiltinKnowledge[] = [
  {
    id: 'tarot-meanings',
    name: '塔罗牌义知识库',
    description: '78张塔罗牌的详细牌义、象征意义和解读要点',
    itemCount: 78,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'json'
  },
  {
    id: 'spread-definitions',
    name: '牌阵定义知识库',
    description: '各种经典塔罗牌阵的定义、位置含义和使用指南',
    itemCount: 10,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'json'
  },
  {
    id: 'reading-templates',
    name: '解读模板知识库',
    description: '各种塔罗解读的模板框架、示例和话术',
    itemCount: 8,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'json'
  },
  {
    id: 'fortune-reading-cases',
    name: '占卜实战案例库',
    description: '真实的塔罗占卜案例，涵盖感情、事业、个人成长等多个领域',
    itemCount: 20,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'md'
  },
  {
    id: 'symbolism-knowledge',
    name: '塔罗符号学知识库',
    description: '塔罗牌中常见符号的含义：颜色、数字、元素、动物、植物等',
    itemCount: 45,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'json'
  },
  {
    id: 'element-interpretations',
    name: '四元素解读知识库',
    description: '火、水、风、土四元素在塔罗中的含义和应用',
    itemCount: 12,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'json'
  },
  {
    id: 'numerology-in-tarot',
    name: '塔罗数字学知识库',
    description: '数字0-21在塔罗中的深层含义和灵性意义',
    itemCount: 22,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'json'
  },
  {
    id: 'reversed-cards-guide',
    name: '逆位解读指南知识库',
    description: '如何理解和解读逆位塔罗牌，包括逆位的核心原理和方法',
    itemCount: 15,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'json'
  },
  {
    id: 'card-combinations',
    name: '牌阵组合解读知识库',
    description: '塔罗牌之间的组合含义和相互影响关系',
    itemCount: 30,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'json'
  },
  {
    id: 'reading-ethics',
    name: '占卜师职业操守知识库',
    description: '塔罗占卜师的职业道德、伦理规范和最佳实践',
    itemCount: 18,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'md'
  },
  {
    id: 'tarot-history',
    name: '塔罗历史知识库',
    description: '塔罗牌的起源、历史演变和不同流派',
    itemCount: 25,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'md'
  },
  {
    id: 'client-communication',
    name: '客户沟通技巧知识库',
    description: '如何与咨询客户有效沟通、提问和反馈的实用技巧',
    itemCount: 16,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'md'
  },
  {
    id: 'psychological-guidance',
    name: '心理按摩指南知识库',
    description: '塔罗解读中的心理支持和正能量引导方法',
    itemCount: 14,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'md'
  },
  {
    id: 'astrology-correspondences',
    name: '占星对应知识库',
    description: '塔罗牌与占星学、星座、行星的对应关系',
    itemCount: 22,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'json'
  },
  {
    id: 'color-symbolism',
    name: '色彩象征知识库',
    description: '塔罗牌中各种颜色的象征意义和心理学暗示',
    itemCount: 11,
    lastUpdated: '2025-12-31',
    type: 'builtin',
    format: 'json'
  }
];

export default function KnowledgeList() {
  const { knowledgeBases, selectedKnowledgeBase, setSelectedKnowledgeBase, refreshList, deleteKnowledgeBase } =
    useKnowledgeStore();

  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['builtin']));
  const [selectedBubbleKnowledge, setSelectedBubbleKnowledge] = useState<BuiltinKnowledge | null>(null);

  useEffect(() => {
    refreshList();
  }, [refreshList]);

  const handleDelete = async (id: string, fileName: string) => {
    if (!confirm(`确定要删除 "${fileName}" 吗？`)) return;

    try {
      await deleteKnowledgeBase(id);
    } catch (error: any) {
      alert(`删除失败: ${error.message}`);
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

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-4">
      {/* 内置知识库 */}
      <div className="bg-mystic-dark/30 rounded-xl border border-purple-500/20 overflow-hidden">
        <button
          onClick={() => toggleSection('builtin')}
          className="w-full px-4 py-3 flex items-center justify-between hover:bg-mystic-gold/10 transition-colors"
        >
          <div className="flex items-center gap-2">
            {expandedSections.has('builtin') ? (
              <ChevronDown className="w-5 h-5 text-purple-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-purple-400" />
            )}
            <span className="font-medium mystic-text">内置知识库</span>
            <span className="text-sm mystic-text-secondary">
              ({BUILTIN_KNOWLEDGE_BASES.length} 个)
            </span>
          </div>
          <Sparkles className="w-4 h-4 text-purple-400" />
        </button>

        {expandedSections.has('builtin') && (
          <div className="border-t border-purple-500/20 divide-y divide-mystic-dark/30">
            {BUILTIN_KNOWLEDGE_BASES.map((kb) => (
              <div
                key={kb.id}
                onClick={() => setSelectedBubbleKnowledge(kb)}
                className="p-3 hover:bg-mystic-gold/10 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                    <Book className="w-5 h-5 text-purple-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="mystic-text font-medium text-sm">{kb.name}</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        <Sparkles className="w-3 h-3" />
                        内置
                      </span>
                    </div>
                    <p className="mystic-text-secondary text-xs truncate">{kb.description}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs mystic-text-muted">
                      <span>{kb.itemCount} 个项目</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 用户上传的知识库 */}
      <div className="bg-mystic-dark/30 rounded-xl border border-blue-500/20 overflow-hidden">
        <button
          onClick={() => toggleSection('custom')}
          className="w-full px-4 py-3 flex items-center justify-between hover:bg-mystic-gold/10 transition-colors"
        >
          <div className="flex items-center gap-2">
            {expandedSections.has('custom') ? (
              <ChevronDown className="w-5 h-5 text-blue-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-blue-400" />
            )}
            <span className="font-medium mystic-text">自定义知识库</span>
            <span className="text-sm mystic-text-secondary">
              ({knowledgeBases.length} 个)
            </span>
          </div>
        </button>

        {expandedSections.has('custom') && (
          <div className="border-t border-blue-500/20 divide-y divide-mystic-dark/30">
            {knowledgeBases.length === 0 ? (
              <div className="p-6 text-center">
                <FileText className="w-10 h-10 mx-auto mb-2 text-mystic-gold/30" />
                <p className="mystic-text-muted text-sm">暂无自定义知识库</p>
                <p className="mystic-text-secondary text-xs mt-1">上传文件后，AI将自动学习其中的内容</p>
              </div>
            ) : (
              knowledgeBases.map((kb) => (
                <div
                  key={kb.id}
                  className={`p-3 flex items-center justify-between hover:bg-mystic-gold/10 transition-colors ${
                    selectedKnowledgeBase === kb.id ? 'bg-mystic-gold/20' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-blue-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mystic-text font-medium text-sm truncate">{kb.fileName}</div>
                      <div className="flex items-center gap-3 text-xs mt-1">
                        <span className="mystic-text-muted flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(kb.uploadTime)}
                        </span>
                        <span className="mystic-text-secondary">{kb.chunkCount}个片段</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(kb.id, kb.fileName);
                    }}
                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* 知识库简介气泡 */}
      {selectedBubbleKnowledge && (
        <KnowledgeBubble
          knowledge={selectedBubbleKnowledge}
          onClose={() => setSelectedBubbleKnowledge(null)}
        />
      )}
    </div>
  );
}
