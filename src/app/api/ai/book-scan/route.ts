import { NextRequest, NextResponse } from 'next/server';
import { createOpenAIClient } from '@/lib/openai';

// ─── Book-specific Vision Prompt ───

const BOOK_SCAN_PROMPT = `
You are an expert reading assistant for a Vietnamese user who is reading books (in any language).

Carefully read the text visible in this book page image. Extract the meaningful content.

Return ONLY valid JSON in this exact structure:
{
  "detected_language": "vietnamese" | "english" | "japanese" | "other",
  "page_number": null or a number if visible,
  "raw_text": "all visible text, transcribed verbatim",
  "summary": "3-5 sentences summarizing the main idea of this page/passage in Vietnamese",
  "key_lessons": ["lesson 1 in Vietnamese", "lesson 2 in Vietnamese"],
  "notable_quotes": [
    { "text": "exact quote from the page", "page": null or page number, "note": "brief note in Vietnamese about why it's notable" }
  ],
  "personal_reflection_prompt": "one open-ended question in Vietnamese to help the reader reflect on this content"
}

Rules:
- summary must be in Vietnamese (even if the book is in English or Japanese)
- key_lessons: extract 2-5 clear, actionable lessons or insights
- notable_quotes: extract 1-3 memorable or impactful sentences from the text — exact wording
- personal_reflection_prompt: one thoughtful question to encourage deeper thinking
- if the image is not a book page (e.g. photo, diagram only), return summary: "Không phát hiện nội dung sách rõ ràng" and empty arrays
`;

// ─── GPT-4o Vision ───
async function callGPT4oBookScan(imageBase64: string, mimeType: string) {
    const openai = createOpenAIClient();
    const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        max_tokens: 2000,
        messages: [
            {
                role: 'user',
                content: [
                    {
                        type: 'image_url',
                        image_url: { url: `data:${mimeType};base64,${imageBase64}`, detail: 'high' }
                    },
                    { type: 'text', text: BOOK_SCAN_PROMPT }
                ]
            }
        ],
        response_format: { type: 'json_object' }
    });
    return JSON.parse(response.choices[0]?.message?.content ?? '{}');
}

// ─── Gemini 1.5 Pro fallback ───
async function callGeminiBookScan(imageBase64: string, mimeType: string) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('Missing GEMINI_API_KEY');

    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            { inlineData: { data: imageBase64, mimeType } },
                            { text: BOOK_SCAN_PROMPT + '\nReturn ONLY valid raw JSON, no markdown.' }
                        ]
                    }
                ],
                generationConfig: { responseMimeType: 'application/json' }
            })
        }
    );

    if (!response.ok) throw new Error(`Gemini error: ${await response.text()}`);
    const data = await response.json();
    const text = data.candidates[0].content.parts[0].text;
    return JSON.parse(text);
}

// ─── POST Handler ───
export async function POST(request: NextRequest) {
    try {
        const { image_base64, mime_type } = await request.json();

        if (!image_base64) {
            return NextResponse.json({ error: 'Chưa có ảnh.' }, { status: 400 });
        }

        const mimeType = mime_type || 'image/jpeg';
        let result: any;
        let modelUsed: string;

        // Try GPT-4o first, fallback to Gemini
        try {
            result = await callGPT4oBookScan(image_base64, mimeType);
            modelUsed = 'gpt-4o-vision';
        } catch (err) {
            console.warn('[book-scan] GPT-4o failed, falling back to Gemini:', err);
            result = await callGeminiBookScan(image_base64, mimeType);
            modelUsed = 'gemini-1.5-pro-vision';
        }

        // Normalize the response
        const final = {
            detected_language: result.detected_language || 'english',
            page_number: result.page_number ?? null,
            raw_text: result.raw_text || '',
            summary: result.summary || '',
            key_lessons: Array.isArray(result.key_lessons) ? result.key_lessons : [],
            notable_quotes: Array.isArray(result.notable_quotes) ? result.notable_quotes : [],
            personal_reflection_prompt: result.personal_reflection_prompt || '',
        };

        return NextResponse.json({ result: final, modelUsed });
    } catch (error: any) {
        console.error('[book-scan] Error:', error);
        return NextResponse.json({ error: error.message || 'Có lỗi xảy ra' }, { status: 500 });
    }
}
