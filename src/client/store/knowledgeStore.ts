// 知识库状态管理

import { create } from 'zustand';

export interface KnowledgeBase {
  id: string;
  fileName: string;
  fileType: string;
  chunkCount: number;
  uploadTime: string;
  status: 'processing' | 'ready' | 'error';
}

interface KnowledgeStore {
  // 状态
  knowledgeBases: KnowledgeBase[];
  isUploading: boolean;
  uploadProgress: number;
  selectedKnowledgeBase: string | null;

  // 操作
  setKnowledgeBases: (bases: KnowledgeBase[]) => void;
  addKnowledgeBase: (base: KnowledgeBase) => void;
  removeKnowledgeBase: (id: string) => void;
  setUploading: (isUploading: boolean) => void;
  setUploadProgress: (progress: number) => void;
  setSelectedKnowledgeBase: (id: string | null) => void;
  refreshList: () => Promise<void>;
  uploadFile: (file: File) => Promise<void>;
  deleteKnowledgeBase: (id: string) => Promise<void>;
}

export const useKnowledgeStore = create<KnowledgeStore>((set, get) => ({
  // 初始状态
  knowledgeBases: [],
  isUploading: false,
  uploadProgress: 0,
  selectedKnowledgeBase: null,

  // 设置知识库列表
  setKnowledgeBases: (bases) => {
    set({ knowledgeBases: bases });
  },

  // 添加知识库
  addKnowledgeBase: (base) => {
    set((state) => ({
      knowledgeBases: [...state.knowledgeBases, base],
    }));
  },

  // 删除知识库
  removeKnowledgeBase: (id) => {
    set((state) => ({
      knowledgeBases: state.knowledgeBases.filter((b) => b.id !== id),
    }));
  },

  // 设置上传状态
  setUploading: (isUploading) => {
    set({ isUploading });
  },

  // 设置上传进度
  setUploadProgress: (progress) => {
    set({ uploadProgress: progress });
  },

  // 设置选中的知识库
  setSelectedKnowledgeBase: (id) => {
    set({ selectedKnowledgeBase: id });
  },

  // 刷新知识库列表
  refreshList: async () => {
    try {
      const response = await fetch('/api/knowledge/list');
      const data = await response.json();
      if (data.success) {
        set({ knowledgeBases: data.data });
      }
    } catch (error) {
      console.error('Failed to refresh knowledge bases:', error);
    }
  },

  // 上传文件
  uploadFile: async (file) => {
    const { refreshList } = get();
    set({ isUploading: true, uploadProgress: 0 });

    try {
      const formData = new FormData();
      formData.append('file', file);

      const xhr = new XMLHttpRequest();

      // 监听上传进度
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          set({ uploadProgress: progress });
        }
      });

      // 返回Promise
      await new Promise<void>((resolve, reject) => {
        xhr.addEventListener('load', () => {
          if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);
            if (data.success) {
              resolve();
            } else {
              reject(new Error(data.error));
            }
          } else {
            reject(new Error('Upload failed'));
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('Upload failed'));
        });

        xhr.open('POST', '/api/knowledge/upload');
        xhr.send(formData);
      });

      // 刷新列表
      await refreshList();
    } catch (error: any) {
      console.error('Failed to upload file:', error);
      throw error;
    } finally {
      set({ isUploading: false, uploadProgress: 0 });
    }
  },

  // 删除知识库
  deleteKnowledgeBase: async (id) => {
    try {
      const response = await fetch(`/api/knowledge/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (data.success) {
        set((state) => ({
          knowledgeBases: state.knowledgeBases.filter((b) => b.id !== id),
        }));
      }
    } catch (error) {
      console.error('Failed to delete knowledge base:', error);
      throw error;
    }
  },
}));
