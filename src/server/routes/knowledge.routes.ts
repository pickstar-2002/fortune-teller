// 知识库路由

import { Router } from 'express';
import { uploadMiddleware, parseFile, getFileInfo } from '../services/fileService.js';
import { processDocument } from '../services/embeddingService.js';
import {
  addDocuments,
  deleteKnowledgeBase,
  listKnowledgeBases,
  setKnowledgeBaseMeta,
} from '../services/vectorService.js';
import { getEmbedding } from '../services/modelscopeService.js';
import { randomUUID } from 'crypto';

const router = Router();

/**
 * 上传知识库
 */
router.post('/upload', async (req, res) => {
  try {
    // 使用multer中间件处理文件上传
    uploadMiddleware(req, res, async (err: any) => {
      if (err) {
        return res.status(400).json({
          success: false,
          error: err.message,
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: '未选择文件',
        });
      }

      try {
        const fileInfo = getFileInfo(req.file);
        const fileExt = '.' + fileInfo.name.split('.').pop();

        // 1. 解析文件内容
        const text = await parseFile(req.file.buffer, fileExt);

        if (text.length < 50) {
          return res.status(400).json({
            success: false,
            error: '文件内容太少，请上传至少50个字符的文件',
          });
        }

        // 2. 生成分块和向量
        const knowledgeBaseId = randomUUID();
        const uploadTime = new Date().toISOString();

        // 保存元数据
        await setKnowledgeBaseMeta(knowledgeBaseId, {
          fileName: fileInfo.name,
          fileType: fileExt,
          chunkCount: 0, // 稍后更新
          uploadTime,
        });

        // 异步处理向量化
        processDocument(text).then(async ({ chunks, embeddings }) => {
          // 创建文档对象
          const documents = chunks.map((chunk, index) => ({
            chunkIndex: index,
            text: chunk,
            embedding: embeddings[index],
            metadata: {
              fileName: fileInfo.name,
              fileType: fileExt,
              uploadTime,
              chunkSize: chunk.length,
            },
          }));

          // 添加到向量库
          await addDocuments(knowledgeBaseId, documents);

          // 更新元数据
          await setKnowledgeBaseMeta(knowledgeBaseId, {
            fileName: fileInfo.name,
            fileType: fileExt,
            chunkCount: chunks.length,
            uploadTime,
          });

          console.log(`Knowledge base ${knowledgeBaseId} processed: ${chunks.length} chunks`);
        }).catch(error => {
          console.error(`Failed to process knowledge base ${knowledgeBaseId}:`, error);
        });

        res.json({
          success: true,
          data: {
            knowledgeBaseId,
            fileName: fileInfo.name,
            chunkCount: 0, // 处理中
            status: 'processing',
          },
        });
      } catch (error: any) {
        res.status(500).json({
          success: false,
          error: error.message,
        });
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * 获取知识库列表
 */
router.get('/list', (req, res) => {
  try {
    const list = listKnowledgeBases();
    res.json({
      success: true,
      data: list,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * 删除知识库
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await deleteKnowledgeBase(id);
    res.json({
      success: true,
      message: '知识库已删除',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * 测试检索
 */
router.post('/search', async (req, res) => {
  try {
    const { query, topK = 3, knowledgeBaseId } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        success: false,
        error: '请提供有效的查询内容',
      });
    }

    // 获取查询向量
    const queryEmbedding = await getEmbedding(query);

    // 导入search函数
    const { search } = await import('../services/vectorService.js');

    // 检索
    const results = await search(
      queryEmbedding,
      parseInt(topK),
      0.3, // 降低阈值以便看到结果
      knowledgeBaseId
    );

    res.json({
      success: true,
      data: results.map(r => ({
        text: r.document.text,
        score: r.score,
        source: r.document.metadata.fileName,
      })),
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
