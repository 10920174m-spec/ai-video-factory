import fs from 'fs';
import path from 'path';

export interface SubtitleSegment {
    index: number;
    startTime: string;
    endTime: string;
    text: string;
}

export function generateSubtitles(
    script: string,
    audioDuration: number,
    jobId: string
): string {
    const audioDir = path.join(process.cwd(), 'storage', 'audio', jobId);
    const subtitlePath = path.join(audioDir, 'subtitles.srt');

    // Split script into sentences or phrases
    const sentences = script
        .split(/[.!?،؛]/)
        .map(s => s.trim())
        .filter(s => s.length > 0);

    if (sentences.length === 0) {
        throw new Error('No sentences found in script');
    }

    // Calculate time per sentence
    const timePerSentence = audioDuration / sentences.length;

    const segments: SubtitleSegment[] = sentences.map((text, index) => {
        const startTime = index * timePerSentence;
        const endTime = (index + 1) * timePerSentence;

        return {
            index: index + 1,
            startTime: formatSRTTime(startTime),
            endTime: formatSRTTime(endTime),
            text
        };
    });

    // Generate SRT content
    const srtContent = segments
        .map(seg =>
            `${seg.index}\n${seg.startTime} --> ${seg.endTime}\n${seg.text}\n`
        )
        .join('\n');

    fs.writeFileSync(subtitlePath, srtContent, 'utf-8');

    return subtitlePath;
}

function formatSRTTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const milliseconds = Math.floor((seconds % 1) * 1000);

    return `${pad(hours)}:${pad(minutes)}:${pad(secs)},${pad(milliseconds, 3)}`;
}

function pad(num: number, size: number = 2): string {
    return num.toString().padStart(size, '0');
}
