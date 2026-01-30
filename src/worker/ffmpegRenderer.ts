import { exec } from 'child_process';
import path from 'path';
import fs from 'fs';
import { Scene } from '@/types';

interface RenderOptions {
    scenes: Scene[];
    audioPath: string;
    subtitlesPath: string;
    aspectRatio: '16:9' | '9:16' | '1:1';
    audioDuration?: number;
    jobId: string;
}

const ASPECT_RATIOS = {
    '16:9': { width: 1920, height: 1080 },
    '9:16': { width: 1080, height: 1920 },
    '1:1': { width: 1080, height: 1080 }
};

export async function renderVideo(options: RenderOptions): Promise<string> {
    const { scenes, audioPath, aspectRatio, audioDuration, jobId } = options;
    const dimensions = ASPECT_RATIOS[aspectRatio];
    const FPS = 25;
    const outputPath = path.join(process.cwd(), 'storage', 'final', `${jobId}.mp4`);
    const sceneDir = path.join(process.cwd(), 'storage', 'scenes', jobId);

    // Calculate actual duration per scene to match audio
    const totalVideoDuration = audioDuration || (scenes.length * 7.5); // Fallback to 7.5s per scene
    const actualSceneDuration = totalVideoDuration / scenes.length;

    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    // Get ffmpeg path
    let ffmpegPath = 'ffmpeg';
    try {
        const installer = require('@ffmpeg-installer/ffmpeg');
        ffmpegPath = installer.path;
    } catch (e) {
        console.log('[FFmpeg] Using system ffmpeg');
    }

    const inputs: string[] = [];
    let filterComplex = '';
    let concatInputs = '';
    let inputIndex = 0;

    // We calculate duration per scene
    const totalVideoFrames = Math.ceil(totalVideoDuration * FPS);
    const framesPerScene = Math.floor(totalVideoFrames / scenes.length);

    console.log(`[FFmpeg] Total Duration: ${totalVideoDuration}s, Frames: ${totalVideoFrames}, Per Scene: ${framesPerScene} frames`);

    for (const scene of scenes) {
        if (scene.imagePath && fs.existsSync(scene.imagePath)) {
            const absPath = path.resolve(scene.imagePath).replace(/\\/g, '/');
            // For Ken Burns zoompan, we just need the single image as input (no loop)
            inputs.push(`-i "${absPath}"`);

            const innerWidth = dimensions.width;
            const innerHeight = dimensions.height;

            // zoompan d=frames parameter determines output duration
            // We scale to a reasonable size (e.g., 3000w) for "smooth" zoom without OOM
            filterComplex += `[${inputIndex}:v]scale=3000:-1,zoompan=z='min(zoom+0.001,1.5)':d=${framesPerScene}:s=${innerWidth}x${innerHeight}:x='iw/2-(iw/zoom)/2':y='ih/2-(ih/zoom)/2',setsar=1,format=yuv420p[v${inputIndex}];`;
            concatInputs += `[v${inputIndex}]`;
            inputIndex++;
        }
    }

    if (inputs.length === 0) {
        throw new Error('No valid scene images found for rendering');
    }

    // Combine all scenes
    filterComplex += `${concatInputs}concat=n=${inputs.length}:v=1:a=0[v]`;

    const audioPathNorm = audioPath.replace(/\\/g, '/');
    const outputPathNorm = outputPath.replace(/\\/g, '/');

    // Build full command
    // Audio is the last input (index = inputs.length)
    const ffmpegCmd = `"${ffmpegPath}" -y ${inputs.join(' ')} -i "${audioPathNorm}" -filter_complex "${filterComplex}" -map "[v]" -map ${inputs.length}:a -r ${FPS} -c:v libx264 -preset fast -crf 23 -pix_fmt yuv420p -shortest -movflags +faststart "${outputPathNorm}"`;

    console.log('[FFmpeg] Executing command...');

    return new Promise((resolve, reject) => {
        exec(ffmpegCmd, { maxBuffer: 100 * 1024 * 1024 }, (error, stdout, stderr) => {
            if (error) {
                console.error('[FFmpeg] Rendering Error:', stderr || error.message);
                // Fallback to simple render
                console.log('[FFmpeg] Ken Burns failed, falling back to simple render...');
                renderSimpleVideo({ ...options, actualSceneDuration }).then(resolve).catch(reject);
                return;
            }

            if (fs.existsSync(outputPath)) {
                console.log('[FFmpeg] Multi-scene rendering completed!');
                resolve(outputPath);
            } else {
                reject(new Error('FFmpeg did not create output file'));
            }
        });
    });
}

// Fallback simple renderer (stitching images with concat)
async function renderSimpleVideo(options: RenderOptions & { actualSceneDuration?: number }): Promise<string> {
    const { scenes, audioPath, aspectRatio, jobId, actualSceneDuration } = options;
    const dimensions = ASPECT_RATIOS[aspectRatio];
    const outputPath = path.join(process.cwd(), 'storage', 'final', `${jobId}.mp4`);
    const sceneDir = path.join(process.cwd(), 'storage', 'scenes', jobId);

    const concatFilePath = path.join(sceneDir, 'concat_simple.txt');
    const duration = actualSceneDuration || 5;

    let concatContent = '';
    scenes.forEach(scene => {
        if (scene.imagePath && fs.existsSync(scene.imagePath)) {
            const filename = path.basename(scene.imagePath);
            concatContent += `file '${filename}'\n`;
            concatContent += `duration ${duration}\n`;
        }
    });
    // Add last image again (FFmpeg concat quirk)
    if (scenes.length > 0 && scenes[scenes.length - 1].imagePath) {
        const lastFilename = path.basename(scenes[scenes.length - 1].imagePath!);
        concatContent += `file '${lastFilename}'\n`;
    }

    fs.writeFileSync(concatFilePath, concatContent);

    let ffmpegPath = 'ffmpeg';
    try {
        const installer = require('@ffmpeg-installer/ffmpeg');
        ffmpegPath = installer.path;
    } catch (e) { }

    const audioPathNorm = audioPath.replace(/\\/g, '/');
    const outputPathNorm = outputPath.replace(/\\/g, '/');
    const concatPathNorm = concatFilePath.replace(/\\/g, '/');

    const ffmpegCmd = `"${ffmpegPath}" -y -f concat -safe 0 -i "${concatPathNorm}" -i "${audioPathNorm}" -vf "scale=${dimensions.width}:${dimensions.height}:force_original_aspect_ratio=decrease,pad=${dimensions.width}:${dimensions.height}:(ow-iw)/2:(oh-ih)/2,format=yuv420p" -c:v libx264 -preset fast -crf 23 -c:a aac -b:a 192k -shortest -movflags +faststart "${outputPathNorm}"`;

    return new Promise((resolve, reject) => {
        exec(ffmpegCmd, { maxBuffer: 50 * 1024 * 1024, cwd: sceneDir }, (error) => {
            if (error) return reject(error);
            resolve(outputPath);
        });
    });
}
