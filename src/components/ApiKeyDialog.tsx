'use client';

import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getApiKey, setApiKey, clearApiKey } from '@/lib/api';

interface ApiKeyDialogProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSave?: (key: string) => void;
}

export function ApiKeyDialog({ open, onOpenChange, onSave }: ApiKeyDialogProps) {
    const [key, setKey] = useState('');
    const [saved, setSaved] = useState(false);

    const handleOpen = (isOpen: boolean) => {
        if (isOpen) {
            const existingKey = getApiKey();
            if (existingKey) {
                setKey(existingKey);
            }
            setSaved(false);
        }
        onOpenChange?.(isOpen);
    };

    const handleSave = () => {
        if (key.trim()) {
            setApiKey(key.trim());
            setSaved(true);
            onSave?.(key.trim());
            setTimeout(() => {
                onOpenChange?.(false);
            }, 500);
        }
    };

    const handleClear = () => {
        clearApiKey();
        setKey('');
        setSaved(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>API 设置</DialogTitle>
                    <DialogDescription>
                        配置 API Key 以使用 Sora2 视频生成服务。
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="api-key">API Key</Label>
                        <Input
                            id="api-key"
                            type="password"
                            placeholder="sk-..."
                            value={key}
                            onChange={(e) => setKey(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                            API Key 仅存储在本地浏览器中。
                        </p>
                    </div>
                </div>
                <DialogFooter className="flex gap-2">
                    <Button variant="outline" onClick={handleClear}>
                        清除
                    </Button>
                    <Button onClick={handleSave} disabled={!key.trim()}>
                        {saved ? '✓ 已保存' : '保存'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
