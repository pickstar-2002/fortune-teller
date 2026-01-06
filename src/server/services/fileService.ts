// 文件处理服务

import multer from 'multer';
import fs from 'fs/promises';
import path from 'path';
import pdfParse from 'pdf-parse';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.server' });

const UPLOAD_DIR = process.env.UPLOAD_DIR || './src/data/uploads';
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE || '10485760'); // 10MB
const ALLOWED_TYPES = (process.env.ALLOWED_FILE_TYPES || '.txt,.md,.pdf').split(',');

// 确保上传目录存在
fs.mkdir(UPLOAD_DIR, { recursive: true }).catch(console.error);

// 配置multer
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_TYPES.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`不支持的文件类型: ${ext}。支持的类型: ${ALLOWED_TYPES.join(', ')}`));
    }
  },
});

/**
 * 获取上传中间件
 */
export const uploadMiddleware = upload.single('file');

/**
 * 验证文件类型
 */
export function isValidFileType(filename: string): boolean {
  const ext = path.extname(filename).toLowerCase();
  return ALLOWED_TYPES.includes(ext);
}

/**
 * 解析文件内容
 */
export async function parseFile(buffer: Buffer, fileType: string): Promise<string> {
  switch (fileType) {
    case '.pdf':
      return await parsePdf(buffer);
    case '.txt':
    case '.md':
    default:
      return buffer.toString('utf-8');
  }
}

/**
 * 解析PDF文件
 */
async function parsePdf(buffer: Buffer): Promise<string> {
  try {
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('PDF解析失败，请确保文件未损坏');
  }
}

/**
 * 保存文件到磁盘（可选）
 */
export async function saveFile(filename: string, buffer: Buffer): Promise<string> {
  const filePath = path.join(UPLOAD_DIR, filename);
  await fs.writeFile(filePath, buffer);
  return filePath;
}

/**
 * 删除文件
 */
export async function deleteFile(filename: string): Promise<void> {
  const filePath = path.join(UPLOAD_DIR, filename);
  await fs.unlink(filePath).catch(() => {
    // 文件不存在时忽略错误
  });
}

/**
 * 获取文件信息
 */
export function getFileInfo(file: Express.Multer.File): {
  name: string;
  size: number;
  type: string;
} {
  return {
    name: file.originalname,
    size: file.size,
    type: file.mimetype,
  };
}
