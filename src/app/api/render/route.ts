import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { generateScript } from '@/lib/services/scriptGenerator';
import { generateVisuals } from '@/lib/services/visualGenerator';
import { generateAudio } from '@/lib/services/audioGenerator';
import { generateSubtitles } from '@/lib/services/subtitleGenerator';
import { VideoRequest } from '@/types';

export async function POST(request: Request) {
    let jobId: string | null = null;

    try {
        const body = await request.json();
        const videoRequest: VideoRequest = body.input_data;

        if (!videoRequest || !videoRequest.prompt) {
            return NextResponse.json({ error: 'Missing video request data' }, { status: 400 });
        }

        // 1. Create initial job
        const { data: job, error: jobError } = await supabase
            .from('rendering_jobs')
            .insert([
                {
                    input_data: videoRequest,
                    status: 'script_generation',
                    progress: 0,
                    metadata: {
                        prompt: videoRequest.prompt,
                        duration: videoRequest.duration,
                        aspectRatio: videoRequest.aspectRatio,
                        voice: videoRequest.voice
                    }
                }
            ])
            .select()
            .single();

        if (jobError || !job) {
            console.error('Job creation error:', jobError);
            return NextResponse.json({ error: jobError?.message || 'Failed to create job' }, { status: 500 });
        }

        jobId = job.id;

        // 2. Generate Script
        if (!jobId) throw new Error('Job ID is missing');

        await updateJobProgress(jobId, 'script_generation', 10);
        const scriptResponse = await generateScript(videoRequest.prompt, videoRequest.duration);

        await updateJobProgress(jobId, 'visual_generation', 25);

        // 3. Generate Visuals
        const scenesWithImages = await generateVisuals(scriptResponse.scenes, jobId);

        await updateJobProgress(jobId, 'audio_generation', 50);

        // 4. Generate Audio
        const audioResponse = await generateAudio(scriptResponse.script, videoRequest.voice, jobId);

        await updateJobProgress(jobId, 'audio_generation', 65);

        // 5. Generate Subtitles
        const subtitlesPath = generateSubtitles(scriptResponse.script, audioResponse.duration, jobId);

        // 6. Update job with all metadata and mark as pending rendering
        await supabase
            .from('rendering_jobs')
            .update({
                status: 'pending',
                progress: 70,
                metadata: {
                    ...job.metadata,
                    script: scriptResponse.script,
                    scenes: scenesWithImages,
                    assetPaths: {
                        scenes: scenesWithImages.map(s => s.imagePath!),
                        audio: audioResponse.audioPath,
                        subtitles: subtitlesPath
                    },
                    audioDuration: audioResponse.duration
                },
                updated_at: new Date().toISOString()
            })
            .eq('id', jobId);

        return NextResponse.json({ id: jobId, status: 'pending', progress: 70 });

    } catch (error: any) {
        console.error('Pipeline error:', error);

        if (jobId) {
            await supabase
                .from('rendering_jobs')
                .update({
                    status: 'failed',
                    error_message: error.message || 'Unknown error during pipeline',
                    updated_at: new Date().toISOString()
                })
                .eq('id', jobId);
        }

        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

async function updateJobProgress(jobId: string, status: string, progress: number) {
    await supabase
        .from('rendering_jobs')
        .update({ status, progress, updated_at: new Date().toISOString() })
        .eq('id', jobId);
}
