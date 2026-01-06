'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ApiKeyDialog } from '@/components/ApiKeyDialog';
import { ImageUpload } from '@/components/ImageUpload';
import { SettingsPanel } from '@/components/SettingsPanel';
import { VideoCard } from '@/components/VideoCard';
import { VideoPlayerDialog } from '@/components/VideoPlayerDialog';
import { toast } from 'sonner';
import {
  GeneratorSettings,
  VideoDetail,
  VideoStatus
} from '@/types/sora';
import {
  getApiKey,
  createVideo,
  pollVideoStatus,
  saveVideoRecord,
  getVideoRecords,
  deleteVideoRecord
} from '@/lib/api';

export default function Home() {
  // 状态
  const [prompt, setPrompt] = useState('');
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [settings, setSettings] = useState<GeneratorSettings>({
    model: 'sora-2',
    size: '1280x720',
    seconds: 8,
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingStatus, setGeneratingStatus] = useState<VideoStatus | null>(null);
  const [videos, setVideos] = useState<VideoDetail[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<VideoDetail | null>(null);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);

  // 加载本地视频记录
  useEffect(() => {
    setVideos(getVideoRecords());
    setHasApiKey(!!getApiKey());
  }, []);

  // 生成视频
  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      toast.error('请输入视频描述');
      return;
    }

    if (!getApiKey()) {
      toast.error('请先配置 API Key');
      setApiKeyDialogOpen(true);
      return;
    }

    setIsGenerating(true);
    setGeneratingStatus('queued');

    try {
      // 创建视频生成任务
      const response = await createVideo({
        prompt: prompt.trim(),
        model: settings.model,
        size: settings.size,
        seconds: settings.seconds,
        input_reference: referenceImage || undefined,
      });

      toast.success('视频生成任务已创建');

      // 保存初始记录
      const initialRecord: VideoDetail = {
        ...response,
        prompt: prompt.trim(),
        model: settings.model,
        size: settings.size,
        seconds: settings.seconds,
      };
      saveVideoRecord(initialRecord);
      setVideos(getVideoRecords());

      // 轮询状态
      const result = await pollVideoStatus(
        response.id,
        (status) => setGeneratingStatus(status)
      );

      // 更新记录
      saveVideoRecord(result);
      setVideos(getVideoRecords());

      if (result.status === 'completed') {
        toast.success('视频生成完成！');
        setPrompt('');
        setReferenceImage(null);
      } else {
        toast.error(result.error || '视频生成失败');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '生成失败';
      toast.error(message);
    } finally {
      setIsGenerating(false);
      setGeneratingStatus(null);
    }
  }, [prompt, referenceImage, settings]);

  // 播放视频
  const handlePlay = (video: VideoDetail) => {
    setSelectedVideo(video);
    setPlayerOpen(true);
  };

  // 下载视频
  const handleDownload = (video: VideoDetail) => {
    if (video.video_url) {
      const a = document.createElement('a');
      a.href = video.video_url;
      a.download = `sora-video-${video.id}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success('开始下载');
    }
  };

  // 删除视频记录
  const handleDelete = (video: VideoDetail) => {
    if (confirm('确定要删除这条记录吗？')) {
      deleteVideoRecord(video.id);
      setVideos(getVideoRecords());
      toast.success('已删除');
    }
  };

  // API Key 保存后更新状态
  const handleApiKeySave = () => {
    setHasApiKey(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* 头部 */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Sora2 UI</h1>
              <p className="text-xs text-muted-foreground">AI 视频生成</p>
            </div>
          </div>
          <Button
            variant={hasApiKey ? "outline" : "default"}
            size="sm"
            onClick={() => setApiKeyDialogOpen(true)}
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {hasApiKey ? '设置' : '配置 API Key'}
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-[1fr,320px]">
          {/* 左侧：输入区域 */}
          <div className="space-y-6">
            {/* 提示词输入 */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">描述你想生成的视频</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="例如：一只可爱的猫咪在阳光明媚的花园里追逐蝴蝶，相机缓慢跟随..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={isGenerating}
                  className="min-h-[120px] resize-none"
                />

                {/* 参考图片 */}
                <ImageUpload
                  image={referenceImage}
                  onImageChange={setReferenceImage}
                  disabled={isGenerating}
                  targetSize={settings.size}
                />

                {/* 生成按钮 */}
                <Button
                  className="w-full h-12 text-base"
                  size="lg"
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt.trim()}
                >
                  {isGenerating ? (
                    <>
                      <svg className="w-5 h-5 mr-2 animate-spin" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      {generatingStatus === 'queued' ? '排队中...' : '生成中...'}
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      生成视频
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* 历史视频 */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">历史生成</h2>
                {videos.length > 0 && (
                  <span className="text-sm text-muted-foreground">{videos.length} 个视频</span>
                )}
              </div>

              {videos.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <p>还没有生成过视频</p>
                    <p className="text-sm mt-1">输入描述开始创作吧！</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {videos.map((video) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      onPlay={handlePlay}
                      onDownload={handleDownload}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 右侧：设置面板 */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">生成设置</CardTitle>
              </CardHeader>
              <CardContent>
                <SettingsPanel
                  settings={settings}
                  onSettingsChange={setSettings}
                  disabled={isGenerating}
                />
              </CardContent>
            </Card>

            {/* 提示信息 */}
            <Card className="mt-4 bg-blue-50/50 border-blue-100">
              <CardContent className="py-4">
                <div className="flex gap-3">
                  <svg className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">提示</p>
                    <ul className="text-xs space-y-1 text-blue-700">
                      <li>• 详细描述场景、动作和相机运动</li>
                      <li>• 添加参考图片可以更好地控制风格</li>
                      <li>• 视频生成通常需要 1-5 分钟</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* 对话框 */}
      <ApiKeyDialog
        open={apiKeyDialogOpen}
        onOpenChange={setApiKeyDialogOpen}
        onSave={handleApiKeySave}
      />

      <VideoPlayerDialog
        video={selectedVideo}
        open={playerOpen}
        onOpenChange={setPlayerOpen}
        onDownload={handleDownload}
      />
    </div>
  );
}
