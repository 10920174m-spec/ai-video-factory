import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { Scene } from '@/types';

const PEXELS_API_KEY = process.env.PEXELS_API_KEY!;
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY!;
const STORAGE_DIR = path.resolve(process.cwd(), 'storage');

export async function generateVisuals(scenes: Scene[], jobId: string): Promise<Scene[]> {
    const sceneDir = path.join(STORAGE_DIR, 'scenes', jobId);

    // Ensure directory exists
    if (!fs.existsSync(sceneDir)) {
        fs.mkdirSync(sceneDir, { recursive: true });
    }

    const updatedScenes: Scene[] = [];
    let lastSuccessfulImage: string | null = null;

    for (const scene of scenes) {
        try {
            const query = scene.keywords.join(' ');
            let imagePath: string;

            // Try Pexels first (better quality)
            try {
                imagePath = await searchAndDownloadPexels(query, scene.id, sceneDir);
                console.log(`[Visual] Downloaded from Pexels: scene ${scene.id}`);
                lastSuccessfulImage = imagePath;
            } catch (pexelsError) {
                console.log(`[Visual] Pexels failed, trying Pixabay...`);
                // Fallback to Pixabay
                try {
                    imagePath = await searchAndDownloadPixabay(query, scene.id, sceneDir);
                    console.log(`[Visual] Downloaded from Pixabay: scene ${scene.id}`);
                    lastSuccessfulImage = imagePath;
                } catch (pixabayError) {
                    // If both fail, reuse last successful image
                    if (lastSuccessfulImage) {
                        const fallbackPath = path.join(sceneDir, `scene_${scene.id}.jpg`);
                        fs.copyFileSync(lastSuccessfulImage, fallbackPath);
                        imagePath = fallbackPath;
                        console.log(`[Visual] Using fallback for scene ${scene.id}`);
                    } else {
                        throw pixabayError;
                    }
                }
            }

            updatedScenes.push({
                ...scene,
                imagePath
            });

        } catch (error) {
            console.error(`Failed to get visual for scene ${scene.id}:`, error);
            throw error;
        }
    }

    return updatedScenes;
}


async function searchAndDownloadPexels(query: string, sceneId: number, sceneDir: string): Promise<string> {
    const response = await axios.get('https://api.pexels.com/v1/search', {
        headers: {
            Authorization: PEXELS_API_KEY
        },
        params: {
            query,
            per_page: 1,
            orientation: 'landscape'
        },
        timeout: 10000
    });

    if (response.data.photos && response.data.photos.length > 0) {
        const imageUrl = response.data.photos[0].src.large2x;
        const imagePath = path.join(sceneDir, `scene_${sceneId}.jpg`);

        const imageResponse = await axios.get(imageUrl, {
            responseType: 'arraybuffer',
            timeout: 15000
        });

        fs.writeFileSync(imagePath, imageResponse.data);
        return imagePath;
    }

    throw new Error('No images found on Pexels');
}

async function searchAndDownloadPixabay(query: string, sceneId: number, sceneDir: string): Promise<string> {
    const response = await axios.get('https://pixabay.com/api/', {
        params: {
            key: PIXABAY_API_KEY,
            q: query,
            image_type: 'photo',
            orientation: 'horizontal',
            per_page: 3,
            safesearch: true
        },
        timeout: 10000
    });

    if (response.data.hits && response.data.hits.length > 0) {
        const imageUrl = response.data.hits[0].largeImageURL;
        const imagePath = path.join(sceneDir, `scene_${sceneId}.jpg`);

        const imageResponse = await axios.get(imageUrl, {
            responseType: 'arraybuffer',
            timeout: 15000
        });

        fs.writeFileSync(imagePath, imageResponse.data);
        return imagePath;
    }

    throw new Error('No images found on Pixabay');
}
