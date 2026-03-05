import { NextRequest, NextResponse } from 'next/server';
import { createOpenAIClient, callAIWithErrorHandling } from '@/lib/openai';

/**
 * POST /api/ai/enhance
 * Server-side API route.
 * Enhances a vocabulary note with meanings, examples, and memory hooks.
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { word, language } = body;

        if (!word) {
            return NextResponse.json({ error: 'Word is required' }, { status: 400 });
        }

        const openai = createOpenAIClient();
        const langLabel = language === 'japanese' ? 'Tiếng Nhật' : 'Tiếng Anh';

        const systemPrompt = `Bạn là LinguaFlow AI — trợ lý về từ vựng.
Ngôn ngữ đích: ${langLabel}.
Nhiệm vụ: Phân tích từ vựng do người dùng cung cấp và trả về JSON chuẩn xác.`;

        const userPrompt = `Hãy cung cấp thông tin chi tiết cho từ/cụm từ sau: "${word}"

Trả về ĐÚNG ĐỊNH DẠNG JSON sau (không kèm mã markdown hay text nào khác):
{
  "reading": "cách đọc (nếu là tiếng Nhật cần có Hiragana/Romaji, tiếng Anh thì phiên âm IPA)",
  "meaning": "nghĩa tiếng Việt ngắn gọn",
  "explanation": "giải thích thêm hoặc ngữ cảnh sử dụng (1 câu ngắn)",
  "example": "1 câu ví dụ sử dụng bằng ${langLabel}",
  "exampleTranslation": "dịch câu ví dụ sang tiếng Việt"
}`;

        const result = await callAIWithErrorHandling(async () => {
            const completion = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
                temperature: 0.3,
                max_tokens: 500,
                response_format: { type: 'json_object' },
            });
            const raw = completion.choices[0]?.message?.content || '{}';
            return JSON.parse(raw);
        });

        return NextResponse.json(result);
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Có lỗi xảy ra';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
