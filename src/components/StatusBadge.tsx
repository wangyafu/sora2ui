'use client';

import { Badge } from '@/components/ui/badge';
import { VideoStatus } from '@/types/sora';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
    status: VideoStatus;
    className?: string;
}

const statusConfig: Record<VideoStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    queued: { label: '排队中', variant: 'secondary' },
    in_progress: { label: '生成中', variant: 'default' },
    completed: { label: '已完成', variant: 'outline' },
    failed: { label: '失败', variant: 'destructive' },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
    const config = statusConfig[status];

    return (
        <Badge
            variant={config.variant}
            className={cn(
                status === 'in_progress' && 'animate-pulse',
                status === 'completed' && 'bg-green-100 text-green-800 border-green-200',
                className
            )}
        >
            {status === 'in_progress' && (
                <svg className="w-3 h-3 mr-1 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
            )}
            {config.label}
        </Badge>
    );
}
