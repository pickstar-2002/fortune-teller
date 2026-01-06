// 知识库API服务

export interface KnowledgeBase {
  id: string;
  fileName: string;
  fileType: string;
  chunkCount: number;
  uploadTime: string;
}

/**
 * 获取知识库列表
 */
export async function getKnowledgeBases(): Promise<KnowledgeBase[]> {
  const response = await fetch('/api/knowledge/list');
  const data = await response.json();
  if (data.success) {
    return data.data;
  }
  throw new Error(data.error);
}

/**
 * 上传知识库文件
 */
export async function uploadKnowledgeFile(file: File): Promise<{
  knowledgeBaseId: string;
  fileName: string;
  chunkCount: number;
  status: string;
}> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/knowledge/upload', {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();
  if (data.success) {
    return data.data;
  }
  throw new Error(data.error);
}

/**
 * 删除知识库
 */
export async function deleteKnowledgeBase(id: string): Promise<void> {
  const response = await fetch(`/api/knowledge/${id}`, {
    method: 'DELETE',
  });

  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error);
  }
}

/**
 * 测试检索
 */
export async function testSearch(
  query: string,
  topK = 3
): Promise<Array<{ text: string; score: number; source: string }>> {
  const response = await fetch('/api/knowledge/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, topK }),
  });

  const data = await response.json();
  if (data.success) {
    return data.data;
  }
  throw new Error(data.error);
}
