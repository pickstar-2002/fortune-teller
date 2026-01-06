// 文本处理工具函数

/**
 * 按段落分割文本
 */
export function splitByParagraphs(text: string): string[] {
  return text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
}

/**
 * 按句子分割文本（支持中英文标点）
 */
export function splitBySentences(text: string): string[] {
  // 匹配中文句子末尾的标点符号
  const chinesePattern = /[^。！？.!?]+[。！？.!?]+/g;
  const matches = text.match(chinesePattern);

  if (matches) {
    return matches.map(s => s.trim()).filter(s => s.length > 0);
  }

  // 如果没有匹配到，按换行符分割
  return text.split(/\n/).map(s => s.trim()).filter(s => s.length > 0);
}

/**
 * 智能文本分块
 * @param text 原始文本
 * @param chunkSize 分块大小（字符数）
 * @param overlap 重叠大小（字符数）
 */
export function chunkText(
  text: string,
  chunkSize: number = 800,
  overlap: number = 150
): string[] {
  const chunks: string[] = [];
  let position = 0;

  while (position < text.length) {
    // 计算当前块的结束位置
    let end = Math.min(position + chunkSize, text.length);

    // 如果不是最后一块，尝试在句子边界处分割
    if (end < text.length) {
      // 向前查找最近的句子结束符号
      const sentenceEnd = text.lastIndexOf('.', end);
      const chineseEnd = Math.max(
        text.lastIndexOf('。', end),
        text.lastIndexOf('！', end),
        text.lastIndexOf('？', end)
      );

      // 找到最近的断点
      const breakPoint = Math.max(sentenceEnd, chineseEnd);

      if (breakPoint > position + chunkSize / 2) {
        end = breakPoint + 1;
      }
    }

    // 提取当前块
    const chunk = text.substring(position, end).trim();

    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    // 移动到下一个块的起始位置（应用重叠）
    position = end - overlap;

    // 避免死循环
    if (position <= 0) {
      position = end;
    }
  }

  return chunks;
}

/**
 * 清理文本（移除多余空白、特殊字符等）
 */
export function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ')  // 多个空白字符替换为单个空格
    .replace(/[\r\n]+/g, '\n')  // 多个换行符替换为单个
    .trim();
}

/**
 * 计算文本字符数（中英文统一计算）
 */
export function countChars(text: string): number {
  return text.length;
}

/**
 * 计算近似token数（粗略估计：中文1字符≈1token，英文1词≈1token）
 */
export function estimateTokens(text: string): number {
  // 中文字符数
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  // 英文单词数
  const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;

  return chineseChars + englishWords;
}
