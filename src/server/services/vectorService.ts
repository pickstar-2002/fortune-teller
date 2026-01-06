// 向量存储与检索服务

import { VectorDocument, SearchResult } from '../types/knowledge.js';
import { cosineSimilarity } from '../utils/vector.js';
import fs from 'fs/promises';
import path from 'path';

// 内存存储
const vectorStore = new Map<string, VectorDocument[]>();

// 知识库元数据存储
const knowledgeStore = new Map<string, {
  fileName: string;
  fileType: string;
  chunkCount: number;
  uploadTime: string;
}>();

// 持久化文件路径
const STORAGE_DIR = process.env.UPLOAD_DIR ? path.join(process.env.UPLOAD_DIR, '../vectors') : './src/data/vectors';
const VECTORS_FILE = path.join(STORAGE_DIR, 'vectors.json');
const METADATA_FILE = path.join(STORAGE_DIR, 'metadata.json');

/**
 * 初始化存储（从文件加载）
 */
export async function initVectorStore(): Promise<void> {
  try {
    await fs.mkdir(STORAGE_DIR, { recursive: true });

    // 加载向量数据
    const vectorsData = await fs.readFile(VECTORS_FILE, 'utf-8').catch(() => null);
    if (vectorsData) {
      const data = JSON.parse(vectorsData);
      for (const [kbId, docs] of Object.entries(data)) {
        vectorStore.set(kbId, docs as VectorDocument[]);
      }
    }

    // 加载元数据
    const metadataData = await fs.readFile(METADATA_FILE, 'utf-8').catch(() => null);
    if (metadataData) {
      const data = JSON.parse(metadataData);
      for (const [kbId, meta] of Object.entries(data)) {
        knowledgeStore.set(kbId, meta as any);
      }
    }

    console.log('Vector store loaded from disk');
  } catch (error) {
    console.error('Failed to load vector store:', error);
  }
}

/**
 * 保存向量到文件
 */
export async function saveVectorStore(): Promise<void> {
  try {
    await fs.mkdir(STORAGE_DIR, { recursive: true });

    // 保存向量数据
    const vectorsData: Record<string, VectorDocument[]> = {};
    for (const [kbId, docs] of vectorStore.entries()) {
      vectorsData[kbId] = docs;
    }
    await fs.writeFile(VECTORS_FILE, JSON.stringify(vectorsData, null, 2));

    // 保存元数据
    const metadataData: Record<string, any> = {};
    for (const [kbId, meta] of knowledgeStore.entries()) {
      metadataData[kbId] = meta;
    }
    await fs.writeFile(METADATA_FILE, JSON.stringify(metadataData, null, 2));

    console.log('Vector store saved to disk');
  } catch (error) {
    console.error('Failed to save vector store:', error);
  }
}

/**
 * 添加向量文档
 */
export async function addDocuments(
  knowledgeBaseId: string,
  documents: Omit<VectorDocument, 'id' | 'knowledgeBaseId'>[]
): Promise<void> {
  const docs: VectorDocument[] = documents.map((doc, index) => ({
    id: `${knowledgeBaseId}_chunk_${index}`,
    knowledgeBaseId,
    ...doc,
  }));

  // 存储到内存
  const existing = vectorStore.get(knowledgeBaseId) || [];
  vectorStore.set(knowledgeBaseId, [...existing, ...docs]);

  // 持久化
  await saveVectorStore();
}

/**
 * 获取知识库的所有文档
 */
export function getDocuments(knowledgeBaseId: string): VectorDocument[] {
  return vectorStore.get(knowledgeBaseId) || [];
}

/**
 * 获取所有文档（跨所有知识库）
 */
export function getAllDocuments(): VectorDocument[] {
  const allDocs: VectorDocument[] = [];
  for (const docs of vectorStore.values()) {
    allDocs.push(...docs);
  }
  return allDocs;
}

/**
 * 向量检索
 */
export async function search(
  queryEmbedding: number[],
  topK: number = 5,
  threshold: number = 0.6,
  knowledgeBaseId?: string
): Promise<SearchResult[]> {
  // 获取要搜索的文档
  const documents = knowledgeBaseId
    ? getDocuments(knowledgeBaseId)
    : getAllDocuments();

  if (documents.length === 0) {
    return [];
  }

  // 计算相似度
  const results: SearchResult[] = documents.map(doc => ({
    document: doc,
    score: cosineSimilarity(queryEmbedding, doc.embedding),
  }));

  // 过滤低于阈值的结果
  const filtered = results.filter(r => r.score >= threshold);

  // 排序并返回Top-K
  filtered.sort((a, b) => b.score - a.score);
  return filtered.slice(0, topK);
}

/**
 * 删除知识库
 */
export async function deleteKnowledgeBase(knowledgeBaseId: string): Promise<void> {
  vectorStore.delete(knowledgeBaseId);
  knowledgeStore.delete(knowledgeBaseId);
  await saveVectorStore();
}

/**
 * 获取知识库元数据
 */
export function getKnowledgeBaseMeta(knowledgeBaseId: string) {
  return knowledgeStore.get(knowledgeBaseId);
}

/**
 * 设置知识库元数据
 */
export async function setKnowledgeBaseMeta(
  knowledgeBaseId: string,
  meta: { fileName: string; fileType: string; chunkCount: number; uploadTime: string }
): Promise<void> {
  knowledgeStore.set(knowledgeBaseId, meta);
  await saveVectorStore();
}

/**
 * 获取所有知识库列表
 */
export function listKnowledgeBases(): Array<{
  id: string;
  fileName: string;
  fileType: string;
  chunkCount: number;
  uploadTime: string;
}> {
  return Array.from(knowledgeStore.entries()).map(([id, meta]) => ({
    id,
    ...meta,
  }));
}

/**
 * 清空所有数据
 */
export async function clearAll(): Promise<void> {
  vectorStore.clear();
  knowledgeStore.clear();
  await saveVectorStore();
}

// 初始化时加载已有数据
initVectorStore().catch(console.error);
