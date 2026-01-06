// 知识库上传组件

import { useRef, useEffect } from 'react';
import { useKnowledgeStore } from '../../store/knowledgeStore';

export default function KnowledgeUploader() {
  const { isUploading, uploadProgress, uploadFile } = useKnowledgeStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 验证文件类型
    const validTypes = ['.txt', '.md', '.pdf'];
    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!validTypes.includes(fileExt)) {
      alert(`仅支持 ${validTypes.join(', ')} 格式的文件`);
      return;
    }

    // 验证文件大小 (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      alert('文件大小不能超过10MB');
      return;
    }

    try {
      await uploadFile(file);
      // 重置input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      alert(`上传失败: ${error.message}`);
    }
  };

  return (
    <div className="mystic-card">
      <h3 className="text-xl font-bold mystic-text mb-4">📚 上传知识库</h3>

      <div className="space-y-4">
        <p className="mystic-text-secondary text-sm">
          上传占卜相关资料（txt/md/pdf），AI将自动学习并在解读时参考
        </p>

        <div className="border-2 border-dashed border-mystic-gold/30 rounded-lg p-8 text-center">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.pdf"
            onChange={handleFileSelect}
            disabled={isUploading}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="mystic-button"
          >
            {isUploading ? '上传中...' : '选择文件'}
          </button>
          <p className="mystic-text-muted text-xs mt-3">
            支持 .txt, .md, .pdf 格式，最大10MB
          </p>
        </div>

        {isUploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="mystic-text-secondary">上传进度</span>
              <span className="mystic-text">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-mystic-dark/50 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-mystic-gold to-yellow-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
