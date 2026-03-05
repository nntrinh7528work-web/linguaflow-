import { NextRequest, NextResponse } from 'next/server';
import { callGemini, buildVideoAnalysisPrompt } from '@/lib/gemini';
import { YoutubeTranscript } from 'youtube-transcript';

// Extract video ID wrapper
function extractVideoId(url: string) {
    const match = url.match(/(?:you\.tube\/|youtube\.com\/.*(?:watch|embed|v|shorts)\/?(?:\?.*v=)?)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
}

/**
 * POST /api/ai/video
 * Server-side API route for YouTube video analysis using Gemini.
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { url, language } = body;

        if (!url) {
            return NextResponse.json({ error: 'YouTube URL is required' }, { status: 400 });
        }

        const videoId = extractVideoId(url);
        if (!videoId) {
            return NextResponse.json({ error: 'URL YouTube không hợp lệ' }, { status: 400 });
        }

        // Fetch Transcript
        let transcriptText = "";
        try {
            const transcript = await YoutubeTranscript.fetchTranscript(videoId, { lang: language === 'japanese' ? 'ja' : 'en' });
            transcriptText = transcript.map((i: { text: string }) => i.text).join(' ');
        } catch (e: unknown) {
            const errMsg = e instanceof Error ? e.message : String(e);
            console.log("Error fetching transcript specific lang, falling back:", errMsg);
            try {
                const transcript = await YoutubeTranscript.fetchTranscript(videoId);
                transcriptText = transcript.map((i: { text: string }) => i.text).join(' ');
            } catch {
                return NextResponse.json({ error: 'Không thể lấy phụ đề (transcript) của video này.' }, { status: 400 });
            }
        }

        const langLabel = language === 'japanese' ? 'Tiếng Nhật' : 'Tiếng Anh';
        const prompt = buildVideoAnalysisPrompt(transcriptText, langLabel);
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return NextResponse.json({ error: 'Missing GEMINI_API_KEY' }, { status: 500 });
        }

        const rawResult = await callGemini(prompt, apiKey);

        // Remove markdown wrappers if Gemini returned them
        const cleanedResult = rawResult.replace(/^```json/m, '').replace(/^```/m, '').trim();

        const result = JSON.parse(cleanedResult);

        return NextResponse.json(result);
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Có lỗi xảy ra';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
