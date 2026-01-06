// RAG检索服务 - 知识召回和上下文构建

import { getEmbedding } from './modelscopeService.js';
import { search } from './vectorService.js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.server' });

const TOP_K = parseInt(process.env.TOP_K_RETRIEVAL || '5');
const SIMILARITY_THRESHOLD = parseFloat(process.env.SIMILARITY_THRESHOLD || '0.6');

/**
 * RAG检索 - 获取相关知识上下文
 * 注意：此函数设计了优雅降级，当向量化或检索失败时返回空结果而不是抛出错误
 */
export async function retrieveContext(
  query: string,
  knowledgeBaseId?: string
): Promise<{
  context: string;
  sources: Array<{ text: string; score: number; fileName: string }>;
}> {
  try {
    // 1. 问题向量化
    const queryEmbedding = await getEmbedding(query);

    // 2. 检索相关知识
    const results = await search(queryEmbedding, TOP_K, SIMILARITY_THRESHOLD, knowledgeBaseId);

    if (results.length === 0) {
      return {
        context: '',
        sources: [],
      };
    }

    // 3. 构建上下文
    const contextParts = results.map((r, i) => {
      return `[知识${i + 1}] ${r.document.text}`;
    });

    const context = contextParts.join('\n\n');

    // 4. 提取来源信息
    const sources = results.map(r => ({
      text: r.document.text.substring(0, 100) + '...',
      score: r.score,
      fileName: r.document.metadata.fileName,
    }));

    return { context, sources };
  } catch (error: any) {
    // 修复: 优雅降级 - 返回空结果而不是抛出错误
    console.error('[RAG Service] Knowledge retrieval failed, continuing without RAG:', error.message);
    return {
      context: '',
      sources: [],
    };
  }
}

/**
 * 构建带上下文的系统提示词
 */
export function buildSystemPrompt(
  basePrompt: string,
  context: string,
  query: string
): string {
  if (!context) {
    return basePrompt;
  }

  return `${basePrompt}

【参考知识】
${context}

请基于以上参考知识，结合你的专业见解，回答用户的问题。`;
}

/**
 * RAG增强对话
 */
export async function* ragEnhancedChat(
  query: string,
  baseSystemPrompt: string,
  knowledgeBaseId?: string
): AsyncGenerator<{
  type: 'context' | 'content';
  data: any;
}> {
  // 1. 检索相关知识
  const { context, sources } = await retrieveContext(query, knowledgeBaseId);

  // 返回检索到的知识来源
  yield {
    type: 'context',
    data: sources,
  };

  // 2. 构建增强的系统提示词
  const enhancedPrompt = buildSystemPrompt(baseSystemPrompt, context, query);

  // 3. 返回增强后的提示词供调用方使用
  yield {
    type: 'content',
    data: { systemPrompt: enhancedPrompt, query },
  };
}
