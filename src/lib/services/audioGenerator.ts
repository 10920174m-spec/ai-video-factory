import axios from 'axios';
import gTTS from 'gtts';
import fs from 'fs';
import path from 'path';

const STORAGE_DIR = path.resolve(process.cwd(), 'storage');
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;

// ElevenLabs Arabic voices
const ELEVENLABS_VOICES = {
    male: 'onwK4e9ZLuTAKqWW03F9', // Default male (can be changed)
    female: 'EXAVITQu4vr4xnSDxMaL' // Default female
};

// Azure voices
const AZURE_VOICES = {
    male: 'ar-SA-HamedNeural',
    female: 'ar-SA-ZariyahNeural'
};

interface AudioResponse {
    audioPath: string;
    duration: number;
    provider: string;
}

export async function generateAudio(
    script: string,
    voice: 'male' | 'female',
    jobId: string
): Promise<AudioResponse> {
    const audioDir = path.join(STORAGE_DIR, 'audio', jobId);

    if (!fs.existsSync(audioDir)) {
        fs.mkdirSync(audioDir, { recursive: true });
    }

    const outputPath = path.join(audioDir, 'voiceover.mp3');

    // Try providers in order of quality
    const providers = [
        { name: 'ElevenLabs', fn: () => generateWithElevenLabs(script, voice, outputPath) },
        { name: 'gTTS', fn: () => generateWithGTTS(script, outputPath) }
    ];

    for (const provider of providers) {
        try {
            console.log(`[Audio] Trying ${provider.name}...`);
            const duration = await provider.fn();
            console.log(`[Audio] ✅ Success with ${provider.name}`);

            return {
                audioPath: outputPath,
                duration,
                provider: provider.name
            };
        } catch (error: any) {
            console.log(`[Audio] ❌ ${provider.name} failed: ${error.message}`);
        }
    }

    throw new Error('All TTS providers failed');
}

// ElevenLabs - Best quality
async function generateWithElevenLabs(script: string, voice: 'male' | 'female', outputPath: string): Promise<number> {
    if (!ELEVENLABS_API_KEY) {
        throw new Error('ElevenLabs API key not configured');
    }

    const voiceId = ELEVENLABS_VOICES[voice];

    const response = await axios.post(
        `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
        {
            text: script,
            model_id: 'eleven_multilingual_v2',
            voice_settings: {
                stability: 0.5,
                similarity_boost: 0.75
            }
        },
        {
            headers: {
                'Accept': 'audio/mpeg',
                'Content-Type': 'application/json',
                'xi-api-key': ELEVENLABS_API_KEY
            },
            responseType: 'arraybuffer',
            timeout: 60000
        }
    );

    fs.writeFileSync(outputPath, response.data);

    // Estimate duration (ElevenLabs doesn't return this directly)
    const wordCount = script.split(/\s+/).length;
    const duration = Math.max(15, (wordCount / 150) * 60);

    return duration;
}

// gTTS - Always available fallback
async function generateWithGTTS(script: string, outputPath: string): Promise<number> {
    await new Promise<void>((resolve, reject) => {
        const gtts = new gTTS(script, 'ar');
        gtts.save(outputPath, (err: Error | null) => {
            if (err) reject(err);
            else resolve();
        });
    });

    const wordCount = script.split(/\s+/).length;
    const duration = Math.max(15, (wordCount / 150) * 60);

    return duration;
}
