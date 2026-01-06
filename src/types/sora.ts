// Sora2 API 类型定义

// 模型类型
export type SoraModel = 'sora-2' | 'sora-2-pro' | string;

// 分辨率类型
export type Resolution =
  | '1280x720'   // 横向 16:9
  | '720x1280'   // 纵向 9:16
  | '1080x1080'  // 正方形 1:1
  | '1920x1080'  // 全高清横向
  | '1080x1920'  // 全高清纵向
  | string;      // 其他分辨率

// 时长类型（秒）
export type Duration = number;

// 视频生成请求
export interface VideoGenerationRequest {
  prompt: string;
  model?: SoraModel;
  size?: Resolution;
  seconds?: Duration;
  input_reference?: string; // base64 编码的图片
}

// 视频状态
export type VideoStatus = 'queued' | 'in_progress' | 'completed' | 'failed';

// 视频生成响应
export interface VideoGenerationResponse {
  id: string;
  status: VideoStatus;
  created_at: string;
  prompt: string;
  model: SoraModel;
  size: Resolution;
  seconds: Duration;
  error?: string;
}

// 视频详情（完成后）
export interface VideoDetail extends VideoGenerationResponse {
  video_url?: string;
  thumbnail_url?: string;
  completed_at?: string;
}

// 本地存储的视频记录
export interface VideoRecord {
  id: string;
  prompt: string;
  model: SoraModel;
  size: Resolution;
  seconds: Duration;
  status: VideoStatus;
  created_at: string;
  completed_at?: string;
  video_url?: string;
  thumbnail_url?: string;
  error?: string;
}

// API 配置
export interface ApiConfig {
  apiKey: string;
  baseUrl?: string;
}

// 生成器设置
export interface GeneratorSettings {
  model: SoraModel;
  size: Resolution;
  seconds: Duration;
}

// 模型信息
export const MODEL_INFO: Record<string, { name: string; description: string; price: number }> = {
  'sora-2': {
    name: 'Sora 2',
    description: '快速生成，适合探索和迭代',
    price: 0.10,
  },
  'sora-2-pro': {
    name: 'Sora 2 Pro',
    description: '高质量输出，适合最终作品',
    price: 0.30,
  },
};

// 分辨率信息
export const RESOLUTION_INFO: Record<string, { name: string; aspectRatio: string }> = {
  '1280x720': { name: '720p 横向', aspectRatio: '16:9' },
  '720x1280': { name: '720p 纵向', aspectRatio: '9:16' },
  '1080x1080': { name: '正方形', aspectRatio: '1:1' },
  '1920x1080': { name: '1080p 横向', aspectRatio: '16:9' },
  '1080x1920': { name: '1080p 纵向', aspectRatio: '9:16' },
};

// 时长选项
export const DURATION_OPTIONS: number[] = [4, 8, 12, 16, 20];
