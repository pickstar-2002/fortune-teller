// 向量化服务 - 文本分块和向量化

import { getEmbeddings } from './modelscopeService.js';
import { chunkText } from '../utils/text.js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.server' });

const CHUNK_SIZE = parseInt(process.env.CHUNK_SIZE || '800');
const CHUNK_OVERLAP = parseInt(process.env.CHUNK_OVERLAP || '150');

/**
 * 文本分块
 */
export function splitIntoChunks(text: string): string[] {
  return chunkText(text, CHUNK_SIZE, CHUNK_OVERLAP);
}

/**
 * 批量向量化文本
 */
export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) {
    return [];
  }

  try {
    return await getEmbeddings(texts);
  } catch (error: any) {
    console.error('Embedding service error:', error);
    throw error;
  }
}

/**
 * 处理文档：分块 + 向量化
 */
export async function processDocument(
  text: string,
  onProgress?: (current: number, total: number) => void
): Promise<{ chunks: string[]; embeddings: number[][] }> {
  // 1. 分块
  const chunks = splitIntoChunks(text);

  if (onProgress) {
    onProgress(0, chunks.length);
  }

  // 2. 批量向量化
  const embeddings: number[][] = [];

  // 分批处理，每批10个
  const batchSize = 10;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    const batchEmbeddings = await embedTexts(batch);
    embeddings.push(...batchEmbeddings);

    if (onProgress) {
      onProgress(Math.min(i + batchSize, chunks.length), chunks.length);
    }
  }

  return { chunks, embeddings };
}
