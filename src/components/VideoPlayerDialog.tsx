'use client';

import {
    Dialog,
    DialogContent,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { VideoDetail } from '@/types/sora';

interface VideoPlayerDialogProps {
    video: VideoDetail | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onDownload?: (video: VideoDetail) => void;
}

export function VideoPlayerDialog({ video, open, onOpenChange, onDownload }: VideoPlayerDialogProps) {
    if (!video) return null;

    const handleDownload = () => {
        if (video.video_url) {
            const a = document.createElement('a');
            a.href = video.video_url;
            a.download = `sora-video-${video.id}.mp4`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
        onDownload?.(video);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[800px] p-0 overflow-hidden">
                <div className="relative bg-black">
                    {video.video_url ? (
                        <video
                            src={video.video_url}
                            className="w-full"
                            controls
                            autoPlay
                        />
                    ) : (
                        <div className="aspect-video flex items-center justify-center text-white">
                            视频加载中...
                        </div>
                    )}
                </div>
                <div className="p-4">
                    <p className="text-sm mb-3">{video.prompt}</p>
                    <div className="flex items-center justify-between">
                        <div className="text-xs text-muted-foreground">
                            {video.model} • {video.size} • {video.seconds}秒
                        </div>
                        <Button size="sm" onClick={handleDownload}>
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            下载视频
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
