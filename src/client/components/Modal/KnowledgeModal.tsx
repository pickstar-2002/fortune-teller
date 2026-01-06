// 知识库气泡弹窗组件

import { useEffect, useRef } from 'react';
import { useKnowledgeStore } from '../../store/knowledgeStore';
import { X, BookOpen, Upload, Trash2 } from 'lucide-react';
import KnowledgeUploader from '../Knowledge/KnowledgeUploader';
import KnowledgeList from '../Knowledge/KnowledgeList';

interface KnowledgeModalProps {
  onClose: () => void;
}

export default function KnowledgeModal({ onClose }: KnowledgeModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div
        ref={modalRef}
        className="mystic-card max-w-3xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-mystic-gold/20">
          <h2 className="text-2xl font-bold mystic-text flex items-center gap-2">
            <BookOpen className="w-6 h-6" />
            知识库管理
          </h2>
          <button
            onClick={onClose}
            className="text-mystic-text-secondary hover:text-mystic-text p-1"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* 说明文字 */}
          <div className="bg-mystic-gold/10 border border-mystic-gold/20 rounded-lg p-4">
            <p className="mystic-text-secondary text-sm mb-2">
              📚 上传占卜相关资料（txt、md、pdf格式），系统会自动向量化并在占卜时智能召回相关知识。
            </p>
            <p className="mystic-text-muted text-xs">
              支持的文件类型：.txt、.md、.pdf（最大10MB）
            </p>
          </div>

          {/* 上传区域 */}
          <div>
            <h3 className="text-lg font-semibold mystic-text mb-3 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              上传知识库文件
            </h3>
            <KnowledgeUploader />
          </div>

          {/* 知识库列表 */}
          <div>
            <h3 className="text-lg font-semibold mystic-text mb-3 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              已上传的知识库
            </h3>
            <KnowledgeList />
          </div>
        </div>
      </div>
    </div>
  );
}
