import {
    VideoGenerationRequest,
    VideoGenerationResponse,
    VideoDetail,
    VideoStatus
} from '@/types/sora';

// 获取存储的 API Key
export function getApiKey(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('sora_api_key');
}

// 保存 API Key
export function setApiKey(key: string): void {
    localStorage.setItem('sora_api_key', key);
}

// 清除 API Key
export function clearApiKey(): void {
    localStorage.removeItem('sora_api_key');
}

// 获取 Base URL（从环境变量读取）
export function getBaseUrl(): string {
    return process.env.NEXT_PUBLIC_OPENAI_BASE_URL || 'https://api.openai.com/v1';
}

// 模型名称映射（适配云雾 API）
function getModelName(model: string): string {
    const modelMap: Record<string, string> = {
        'sora-2': 'sora-2-all',
        'sora-2-pro': 'official-sora-2-pro',
    };
    return modelMap[model] || model;
}

// 创建视频生成任务（使用 form-data 格式适配云雾 API）
export async function createVideo(
    request: VideoGenerationRequest,
    apiKey?: string
): Promise<VideoGenerationResponse> {
    const key = apiKey || getApiKey();
    if (!key) {
        throw new Error('API Key 未配置');
    }

    // 使用 FormData 格式
    const formData = new FormData();
    formData.append('model', getModelName(request.model || 'sora-2'));
    formData.append('prompt', request.prompt);
    formData.append('seconds', String(request.seconds || 8));
    formData.append('size', request.size || '1280x720');

    // 如果有参考图片，添加到表单
    if (request.input_reference) {
        // 如果是 base64，转换为 Blob
        if (request.input_reference.startsWith('data:')) {
            const response = await fetch(request.input_reference);
            const blob = await response.blob();
            formData.append('image', blob, 'reference.png');
        } else {
            formData.append('image', request.input_reference);
        }
    }

    const response = await fetch(`${getBaseUrl()}/videos`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${key}`,
        },
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        console.error('[Sora API] createVideo 请求失败:', {
            url: `${getBaseUrl()}/videos`,
            status: response.status,
            statusText: response.statusText,
            error: error,
        });
        throw new Error(error.message || error.error?.message || `API 请求失败: ${response.status}`);
    }

    const data = await response.json();
    console.log('[Sora API] createVideo 响应:', data);

    // 适配响应格式
    return {
        id: data.id,
        status: mapStatus(data.status),
        created_at: String(data.created_at || Date.now()),
        prompt: request.prompt,
        model: request.model || 'sora-2',
        size: data.size || request.size || '1280x720',
        seconds: Number(data.seconds) || request.seconds || 8,
    };
}

// 状态映射（云雾 API -> 标准）
function mapStatus(status: string): VideoStatus {
    const statusMap: Record<string, VideoStatus> = {
        'queued': 'queued',
        'pending': 'queued',
        'processing': 'in_progress',
        'in_progress': 'in_progress',
        'completed': 'completed',
        'complete': 'completed',
        'failed': 'failed',
        'error': 'failed',
    };
    return statusMap[status] || 'in_progress';
}

// 查询视频状态
export async function getVideoStatus(
    videoId: string,
    apiKey?: string
): Promise<VideoDetail> {
    const key = apiKey || getApiKey();
    if (!key) {
        throw new Error('API Key 未配置');
    }

    const response = await fetch(`${getBaseUrl()}/videos/${videoId}`, {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${key}`,
        },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        console.error('[Sora API] getVideoStatus 请求失败:', {
            url: `${getBaseUrl()}/videos/${videoId}`,
            status: response.status,
            statusText: response.statusText,
            error: error,
        });
        throw new Error(error.message || error.error?.message || `API 请求失败: ${response.status}`);
    }

    const data = await response.json();
    console.log('[Sora API] getVideoStatus 响应:', data);

    // 获取进度信息
    const pendingInfo = data.detail?.pending_info || data.pending_info || {};
    const progress = pendingInfo.progress_pct || data.progress || 0;

    // 适配响应格式
    return {
        id: data.id,
        status: mapStatus(data.status || data.detail?.status),
        created_at: String(data.created_at || pendingInfo.created_at || Date.now()),
        prompt: data.prompt || pendingInfo.prompt || data.detail?.input?.prompt || '',
        model: data.model || 'sora-2',
        size: data.size || data.detail?.input?.size || '1280x720',
        seconds: Number(data.seconds) || 8,
        video_url: data.video_url || undefined,
        error: data.error || pendingInfo.failure_reason || undefined,
    };
}

// 获取视频内容 URL
export async function getVideoContent(
    videoId: string,
    apiKey?: string
): Promise<string> {
    const key = apiKey || getApiKey();
    if (!key) {
        throw new Error('API Key 未配置');
    }

    const response = await fetch(`${getBaseUrl()}/videos/${videoId}/content`, {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${key}`,
        },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        console.error('[Sora API] getVideoContent 请求失败:', {
            url: `${getBaseUrl()}/videos/${videoId}/content`,
            status: response.status,
            statusText: response.statusText,
            error: error,
        });
        throw new Error(error.message || error.error?.message || `API 请求失败: ${response.status}`);
    }

    // 云雾 API 返回 JSON 包含 video_url
    const data = await response.json();
    console.log('[Sora API] getVideoContent 响应:', data);

    if (data.video_url) {
        return data.video_url;
    }

    throw new Error('视频 URL 不可用');
}

// 轮询视频状态直到完成
export async function pollVideoStatus(
    videoId: string,
    onStatusChange?: (status: VideoStatus, progress?: number) => void,
    apiKey?: string,
    interval = 5000,
    maxAttempts = 120 // 最多等待 10 分钟
): Promise<VideoDetail> {
    let attempts = 0;

    while (attempts < maxAttempts) {
        try {
            const detail = await getVideoStatus(videoId, apiKey);

            if (onStatusChange) {
                onStatusChange(detail.status);
            }

            if (detail.status === 'completed') {
                // 获取视频 URL
                try {
                    const videoUrl = await getVideoContent(videoId, apiKey);
                    detail.video_url = videoUrl;
                } catch (e) {
                    console.warn('[Sora API] 获取视频URL失败:', e);
                }
                return detail;
            }

            if (detail.status === 'failed') {
                return detail;
            }
        } catch (e) {
            console.warn('[Sora API] 轮询状态失败，将重试:', e);
        }

        await new Promise(resolve => setTimeout(resolve, interval));
        attempts++;
    }

    throw new Error('视频生成超时');
}

// 本地存储 - 保存视频记录
export function saveVideoRecord(record: VideoDetail): void {
    if (typeof window === 'undefined') return;

    const records = getVideoRecords();
    const existingIndex = records.findIndex(r => r.id === record.id);

    if (existingIndex >= 0) {
        records[existingIndex] = record;
    } else {
        records.unshift(record);
    }

    // 最多保存 100 条记录
    const trimmed = records.slice(0, 100);
    localStorage.setItem('sora_video_records', JSON.stringify(trimmed));
}

// 本地存储 - 获取所有视频记录
export function getVideoRecords(): VideoDetail[] {
    if (typeof window === 'undefined') return [];

    const data = localStorage.getItem('sora_video_records');
    if (!data) return [];

    try {
        return JSON.parse(data);
    } catch {
        return [];
    }
}

// 本地存储 - 删除视频记录
export function deleteVideoRecord(videoId: string): void {
    if (typeof window === 'undefined') return;

    const records = getVideoRecords();
    const filtered = records.filter(r => r.id !== videoId);
    localStorage.setItem('sora_video_records', JSON.stringify(filtered));
}
