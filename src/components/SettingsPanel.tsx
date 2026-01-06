'use client';

import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import {
    SoraModel,
    Resolution,
    Duration,
    GeneratorSettings,
    MODEL_INFO,
    RESOLUTION_INFO,
    DURATION_OPTIONS
} from '@/types/sora';

interface SettingsPanelProps {
    settings: GeneratorSettings;
    onSettingsChange: (settings: GeneratorSettings) => void;
    disabled?: boolean;
}

export function SettingsPanel({ settings, onSettingsChange, disabled }: SettingsPanelProps) {
    const handleModelChange = (model: SoraModel) => {
        onSettingsChange({ ...settings, model });
    };

    const handleSizeChange = (size: Resolution) => {
        onSettingsChange({ ...settings, size });
    };

    const handleDurationChange = (value: number[]) => {
        const duration = DURATION_OPTIONS[value[0]] || 8;
        onSettingsChange({ ...settings, seconds: duration as Duration });
    };

    const durationIndex = DURATION_OPTIONS.indexOf(settings.seconds);
    const currentModel = MODEL_INFO[settings.model];
    const estimatedCost = (currentModel.price * settings.seconds).toFixed(2);

    return (
        <div className="space-y-4">
            {/* 模型选择 */}
            <div className="space-y-2">
                <Label>模型</Label>
                <Select
                    value={settings.model}
                    onValueChange={handleModelChange}
                    disabled={disabled}
                >
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {Object.entries(MODEL_INFO).map(([key, info]) => (
                            <SelectItem key={key} value={key}>
                                <div className="flex flex-col items-start">
                                    <span>{info.name}</span>
                                    <span className="text-xs text-muted-foreground">{info.description}</span>
                                </div>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* 分辨率选择 */}
            <div className="space-y-2">
                <Label>分辨率</Label>
                <Select
                    value={settings.size}
                    onValueChange={handleSizeChange}
                    disabled={disabled}
                >
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {Object.entries(RESOLUTION_INFO).map(([key, info]) => (
                            <SelectItem key={key} value={key}>
                                {info.name} ({info.aspectRatio})
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* 时长选择 */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <Label>时长</Label>
                    <span className="text-sm font-medium">{settings.seconds} 秒</span>
                </div>
                <Slider
                    value={[durationIndex >= 0 ? durationIndex : 1]}
                    onValueChange={handleDurationChange}
                    min={0}
                    max={DURATION_OPTIONS.length - 1}
                    step={1}
                    disabled={disabled}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{DURATION_OPTIONS[0]}秒</span>
                    <span>{DURATION_OPTIONS[DURATION_OPTIONS.length - 1]}秒</span>
                </div>
            </div>

            {/* 预估费用 */}
            <div className="pt-2 border-t">
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">预估费用</span>
                    <span className="font-medium">${estimatedCost}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                    {currentModel.name}: ${currentModel.price}/秒
                </p>
            </div>
        </div>
    );
}
