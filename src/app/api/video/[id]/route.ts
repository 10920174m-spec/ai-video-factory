import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    if (!id) {
        return NextResponse.json({ error: 'Missing video ID' }, { status: 400 });
    }

    const videoPath = path.join(process.cwd(), 'storage', 'final', `${id}.mp4`);

    if (!fs.existsSync(videoPath)) {
        return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    }

    try {
        const videoBuffer = fs.readFileSync(videoPath);

        return new NextResponse(videoBuffer, {
            status: 200,
            headers: {
                'Content-Type': 'video/mp4',
                'Content-Disposition': `attachment; filename="video_${id}.mp4"`,
                'Content-Length': videoBuffer.length.toString(),
            },
        });
    } catch (error: any) {
        console.error('Error serving video:', error);
        return NextResponse.json({ error: 'Failed to read video' }, { status: 500 });
    }
}
