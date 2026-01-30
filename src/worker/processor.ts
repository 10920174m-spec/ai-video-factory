import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs';
import { supabase } from '@/lib/supabase';
import { RenderingJob, Scene } from '@/types';
import { renderVideo } from './ffmpegRenderer';

// Ensure storage directories exist
const STORAGE_DIR = path.resolve(process.cwd(), 'storage');
const DIRS = ['audio', 'scenes', 'final'].map(d => path.join(STORAGE_DIR, d));

function ensureDirs() {
    if (!fs.existsSync(STORAGE_DIR)) fs.mkdirSync(STORAGE_DIR);
    DIRS.forEach(d => {
        if (!fs.existsSync(d)) fs.mkdirSync(d);
    });
}

export async function processJob(job: RenderingJob) {
    console.log(`[Worker] Starting job ${job.id}`);
    ensureDirs();

    try {
        // Extract metadata
        const metadata = job.metadata;
        if (!metadata || !metadata.scenes || !metadata.assetPaths) {
            throw new Error('Job metadata is incomplete');
        }

        const { scenes, assetPaths, aspectRatio } = metadata;

        await updateProgress(job.id, 75);
        console.log(`[Worker] Job ${job.id}: starting FFmpeg rendering...`);

        // Render video using FFmpeg
        const outputPath = await renderVideo({
            scenes: scenes as Scene[],
            audioPath: assetPaths.audio!,
            subtitlesPath: assetPaths.subtitles!,
            aspectRatio: (aspectRatio as '16:9' | '9:16' | '1:1') || '16:9',
            audioDuration: metadata.audioDuration,
            jobId: job.id
        });

        await updateProgress(job.id, 95);

        // Serve via API route
        const publicUrl = `/api/video/${job.id}`;

        await supabase
            .from('rendering_jobs')
            .update({
                status: 'completed',
                progress: 100,
                output_url: publicUrl,
                updated_at: new Date().toISOString()
            })
            .eq('id', job.id);

        console.log(`[Worker] Job ${job.id} COMPLETED`);

    } catch (error: any) {
        console.error(`[Worker] Job ${job.id} FAILED:`, error);
        await supabase
            .from('rendering_jobs')
            .update({
                status: 'failed',
                error_message: error.message || 'Unknown error',
                updated_at: new Date().toISOString()
            })
            .eq('id', job.id);
    }
}

async function updateProgress(id: string, progress: number) {
    await supabase
        .from('rendering_jobs')
        .update({ progress, status: 'rendering', updated_at: new Date().toISOString() })
        .eq('id', id);
}
