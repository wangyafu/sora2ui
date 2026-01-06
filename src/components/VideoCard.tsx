'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/StatusBadge';
import { VideoDetail, RESOLUTION_INFO, MODEL_INFO } from '@/types/sora';
import { cn } from '@/lib/utils';

interface VideoCardProps {
    video: VideoDetail;
    onPlay?: (video: VideoDetail) => void;
    onDownload?: (video: VideoDetail) => void;
    onDelete?: (video: VideoDetail) => void;
    className?: string;
}

export function VideoCard({ video, onPlay, onDownload, onDelete, className }: VideoCardProps) {
    const resolutionInfo = RESOLUTION_INFO[video.size] || { name: video.size, aspectRatio: '16:9' };
    const modelInfo = MODEL_INFO[video.model] || { name: video.model, description: '', price: 0 };

    // 计算宽高比
    const sizeParts = video.size?.split('x') || ['1280', '720'];
    const [width, height] = sizeParts.map(Number);
    const aspectRatio = (width && height) ? width / height : 16 / 9;

    return (
        <Card className={cn('overflow-hidden group', className)}>
            <div
                className="relative bg-muted"
                style={{ aspectRatio: aspectRatio }}
            >
                {video.status === 'completed' && video.thumbnail_url ? (
                    <img
                        src={video.thumbnail_url}
                        alt={video.prompt}
                        className="w-full h-full object-cover"
                    />
                ) : video.status === 'completed' && video.video_url ? (
                    <video
                        src={video.video_url}
                        className="w-full h-full object-cover"
                        muted
                        loop
                        onMouseEnter={(e) => e.currentTarget.play()}
                        onMouseLeave={(e) => {
                            e.currentTarget.pause();
                            e.currentTarget.currentTime = 0;
                        }}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        {video.status === 'in_progress' || video.status === 'queued' ? (
                            <div className="text-center">
                                <svg className="w-8 h-8 mx-auto animate-spin text-muted-foreground" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                <p className="mt-2 text-sm text-muted-foreground">生成中...</p>
                            </div>
                        ) : video.status === 'failed' ? (
                            <div className="text-center text-destructive">
                                <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                                <p className="mt-2 text-sm">{video.error || '生成失败'}</p>
                            </div>
                        ) : (
                            <div className="text-muted-foreground">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                            </div>
                        )}
                    </div>
                )}

                {/* 悬停操作层 */}
                {video.status === 'completed' && (
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        {onPlay && (
                            <Button size="sm" variant="secondary" onClick={() => onPlay(video)}>
                                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                                播放
                            </Button>
                        )}
                        {onDownload && (
                            <Button size="sm" variant="secondary" onClick={() => onDownload(video)}>
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                下载
                            </Button>
                        )}
                    </div>
                )}

                {/* 状态标签 */}
                <div className="absolute top-2 right-2">
                    <StatusBadge status={video.status} />
                </div>
            </div>

            <CardContent className="p-3">
                <p className="text-sm line-clamp-2 mb-2" title={video.prompt}>
                    {video.prompt}
                </p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <span>{modelInfo.name}</span>
                        <span>•</span>
                        <span>{resolutionInfo.aspectRatio}</span>
                        <span>•</span>
                        <span>{video.seconds}秒</span>
                    </div>
                    {onDelete && (
                        <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                            onClick={() => onDelete(video)}
                        >
                            <svg className="w-4 h-4 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
