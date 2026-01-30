export interface VideoRequest {
    prompt: string;
    duration: 15 | 30 | 60;
    aspectRatio: '16:9' | '9:16' | '1:1';
    voice: 'male' | 'female';
}

export interface Scene {
    id: number;
    description: string;
    keywords: string[];
    duration: number; // in seconds
    imagePath?: string;
}

export interface ScriptResponse {
    script: string;
    scenes: Scene[];
    totalDuration: number;
}

export interface AudioConfig {
    text: string;
    voice: 'male' | 'female';
    language: string;
}

export interface AudioResponse {
    audioPath: string;
    duration: number;
}

export interface RenderConfig {
    scenes: Scene[];
    audioPath: string;
    subtitlesPath: string;
    aspectRatio: '16:9' | '9:16' | '1:1';
    outputPath: string;
}

export type JobStatus = 'pending' | 'script_generation' | 'visual_generation' | 'audio_generation' | 'rendering' | 'completed' | 'failed';

export interface RenderingJob {
    id: string;
    status: JobStatus;
    progress: number;
    input_data: VideoRequest;
    metadata?: {
        prompt?: string;
        duration?: number;
        aspectRatio?: string;
        voice?: string;
        script?: string;
        scenes?: Scene[];
        assetPaths?: {
            scenes?: string[];
            audio?: string;
            subtitles?: string;
        };
        audioDuration?: number;
    };
    output_url: string | null;
    error_message: string | null;
    created_at: string;
    updated_at: string;
}
