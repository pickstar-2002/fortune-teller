import React, { useState } from 'react';
import { X, Search, ChevronDown, ChevronRight, Book, FileText, Sparkles } from 'lucide-react';

interface KnowledgeViewerProps {
  knowledgeItem: {
    id: string;
    name: string;
    description: string;
    type: 'builtin' | 'custom';
    format: 'json' | 'md' | 'txt' | 'pdf';
    content?: any;
  };
  onClose: () => void;
}

export const KnowledgeViewer: React.FC<KnowledgeViewerProps> = ({
  knowledgeItem,
  onClose
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<string>('overview');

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

  const renderTabs = () => {
    if (knowledgeItem.id === 'tarot-meanings') {
      return (
        <div className="flex gap-2 border-b border-gray-700 pb-2 mb-4">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'overview'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            概览
          </button>
          <button
            onClick={() => setActiveTab('major')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'major'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            大阿卡纳 (22张)
          </button>
          <button
            onClick={() => setActiveTab('minor')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'minor'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            小阿卡纳 (56张)
          </button>
        </div>
      );
    }

    if (knowledgeItem.id === 'spread-definitions') {
      return (
        <div className="flex gap-2 border-b border-gray-700 pb-2 mb-4">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'overview'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            概览
          </button>
          <button
            onClick={() => setActiveTab('spreads')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'spreads'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            牌阵列表
          </button>
        </div>
      );
    }

    return null;
  };

  const renderContent = () => {
    const content = knowledgeItem.content;

    if (knowledgeItem.id === 'tarot-meanings') {
      return renderTarotMeanings(content);
    }

    if (knowledgeItem.id === 'spread-definitions') {
      return renderSpreadDefinitions(content);
    }

    if (knowledgeItem.id === 'reading-templates') {
      return renderReadingTemplates(content);
    }

    if (knowledgeItem.id === 'fortune-reading-cases') {
      return <div className="text-gray-400">占卜案例库内容较长，建议直接查看源文件</div>;
    }

    return (
      <pre className="text-sm text-gray-300 overflow-auto max-h-96 bg-gray-800 p-4 rounded-lg">
        {JSON.stringify(content, null, 2)}
      </pre>
    );
  };

  const renderTarotMeanings = (data: any) => {
    if (activeTab === 'overview') {
      return (
        <div className="space-y-4">
          <div className="p-4 bg-purple-500/10 rounded-lg border border-purple-500/20">
            <h3 className="font-medium text-purple-300 mb-2">解读原则</h3>
            <ul className="space-y-1 text-sm text-gray-300">
              {data?.interpretation_principles?.map((principle: string, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-purple-400 mt-1">✦</span>
                  <span>{principle}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-800 rounded-lg">
              <h4 className="font-medium text-white mb-2">大阿卡纳</h4>
              <p className="text-2xl font-bold text-purple-400 mb-1">22张</p>
              <p className="text-sm text-gray-400">代表人生重大课题和精神旅程</p>
            </div>
            <div className="p-4 bg-gray-800 rounded-lg">
              <h4 className="font-medium text-white mb-2">小阿卡纳</h4>
              <p className="text-2xl font-bold text-blue-400 mb-1">56张</p>
              <p className="text-sm text-gray-400">代表日常生活的具体事务</p>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'major') {
      const cards = data?.cards?.major_arcana || [];
      const filteredCards = searchQuery
        ? cards.filter((card: any) =>
            card.name.includes(searchQuery) ||
            card.nameEn?.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : cards;

      return (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filteredCards.map((card: any) => (
            <div key={card.id} className="p-3 bg-gray-800 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="font-medium text-white">{card.name}</span>
                  <span className="text-sm text-gray-400 ml-2">({card.nameEn})</span>
                </div>
                <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-300 rounded">
                  {card.element}
                </span>
              </div>
              <p className="text-sm text-gray-400 mb-2">{card.meaning_upright?.description}</p>
              <div className="flex flex-wrap gap-2">
                {card.keywords?.map((kw: string, i: number) => (
                  <span key={i} className="text-xs px-2 py-0.5 bg-gray-700 text-gray-300 rounded">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (activeTab === 'minor') {
      const minorData = data?.cards?.minor_arcana || {};
      const suits = [
        { key: 'wands', name: '权杖', color: 'red' },
        { key: 'cups', name: '圣杯', color: 'blue' },
        { key: 'swords', name: '宝剑', color: 'gray' },
        { key: 'pentacles', name: '星币', color: 'yellow' }
      ];

      return (
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {suits.map(suit => {
            const cards = minorData[suit.key] || [];
            return (
              <div key={suit.key}>
                <button
                  onClick={() => toggleSection(suit.key)}
                  className="w-full flex items-center gap-2 p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  {expandedSections.has(suit.key) ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                  <span className="font-medium text-white">{suit.name}</span>
                  <span className="text-sm text-gray-400">({cards.length}张)</span>
                </button>

                {expandedSections.has(suit.key) && (
                  <div className="mt-2 space-y-2 pl-4">
                    {cards.map((card: any) => (
                      <div key={card.id} className="p-2 bg-gray-800/50 rounded">
                        <span className="text-sm text-white">{card.name}</span>
                        <p className="text-xs text-gray-400 mt-1">{card.meaning_upright}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    }
  };

  const renderSpreadDefinitions = (data: any) => {
    if (activeTab === 'overview') {
      return (
        <div className="space-y-4">
          <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
            <h3 className="font-medium text-blue-300 mb-2">使用原则</h3>
            <ul className="space-y-1 text-sm text-gray-300">
              {data?.usage_principles?.map((principle: string, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-blue-400 mt-1">✦</span>
                  <span>{principle}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-gray-800 rounded-lg text-center">
              <p className="text-2xl font-bold text-green-400 mb-1">初级</p>
              <p className="text-xs text-gray-400">单张、三张牌阵</p>
            </div>
            <div className="p-3 bg-gray-800 rounded-lg text-center">
              <p className="text-2xl font-bold text-yellow-400 mb-1">中级</p>
              <p className="text-xs text-gray-400">马蹄形、关系牌阵</p>
            </div>
            <div className="p-3 bg-gray-800 rounded-lg text-center">
              <p className="text-2xl font-bold text-red-400 mb-1">高级</p>
              <p className="text-xs text-gray-400">凯尔特十字</p>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'spreads') {
      const spreads = data?.spreads || [];
      const filteredSpreads = searchQuery
        ? spreads.filter((s: any) =>
            s.name.includes(searchQuery) ||
            s.nameEn?.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : spreads;

      return (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {filteredSpreads.map((spread: any) => (
            <div key={spread.id} className="p-4 bg-gray-800 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-medium text-white">{spread.name}</h4>
                  <p className="text-sm text-gray-400">{spread.nameEn}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded ${
                  spread.difficulty === '初级' ? 'bg-green-500/20 text-green-300' :
                  spread.difficulty === '中级' ? 'bg-yellow-500/20 text-yellow-300' :
                  'bg-red-500/20 text-red-300'
                }`}>
                  {spread.difficulty}
                </span>
              </div>
              <p className="text-sm text-gray-300 mb-2">{spread.description}</p>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span>{spread.cardCount} 张牌</span>
                <span>•</span>
                <span>{spread.category}</span>
              </div>
            </div>
          ))}
        </div>
      );
    }

    return null;
  };

  const renderReadingTemplates = (data: any) => {
    const structure = data?.reading_structure?.general_template;
    if (!structure) return <div className="text-gray-400">模板数据加载中...</div>;

    return (
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {structure.sections?.map((section: any, index: number) => (
          <div key={index} className="p-4 bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-purple-400 font-medium">{section.order}.</span>
              <h4 className="font-medium text-white">{section.title}</h4>
            </div>
            <p className="text-sm text-gray-400 mb-2">{section.purpose}</p>
            {section.template && (
              <div className="p-2 bg-gray-900 rounded text-sm text-gray-300 font-mono">
                {section.template}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-2xl border border-purple-500/20 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Book className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{knowledgeItem.name}</h2>
              <p className="text-sm text-gray-400">{knowledgeItem.description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* 搜索和标签 */}
        <div className="px-6 py-4 border-b border-gray-700 space-y-3">
          {renderTabs()}

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="搜索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {/* 内容 */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};
