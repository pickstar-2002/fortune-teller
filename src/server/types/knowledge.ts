// 知识库类型定义

export interface VectorDocument {
  id: string;
  knowledgeBaseId: string;
  chunkIndex: number;
  text: string;
  embedding: number[];
  metadata: {
    fileName: string;
    fileType: string;
    uploadTime: string;
    chunkSize?: number;
  };
}

export interface KnowledgeBase {
  id: string;
  fileName: string;
  fileType: string;
  chunkCount: number;
  uploadTime: string;
  status: 'processing' | 'ready' | 'error';
  errorMessage?: string;
}

export interface SearchResult {
  document: VectorDocument;
  score: number;
}

export interface ChunkInfo {
  index: number;
  text: string;
  size: number;
}

export interface UploadResult {
  knowledgeBaseId: string;
  fileName: string;
  chunkCount: number;
  status: 'processing' | 'ready' | 'error';
}
