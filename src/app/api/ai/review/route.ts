import { NextRequest, NextResponse } from 'next/server';
import { createOpenAIClient, callAIWithErrorHandling } from '@/lib/openai';

/**
 * POST /api/ai/review
 * Server-side API route — OpenAI key stays on the server.
 * Generates a daily review summary based on the user's study data.
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { notes, sessions, intentions, language } = body;

        const openai = createOpenAIClient();

        const langLabel = language === 'japanese' ? 'Tiếng Nhật' : 'Tiếng Anh';

        const systemPrompt = `Bạn là LinguaFlow AI — trợ lý học ngôn ngữ thân thiện.
Nhiệm vụ: Tạo bản tóm tắt ôn tập hàng ngày bằng tiếng Việt.
Phong cách: Động viên, cụ thể, có emoji.
Ngôn ngữ đang học: ${langLabel}.`;

        const userPrompt = `Đây là dữ liệu học tập hôm nay:

${sessions?.length ? `📊 Phiên học: ${sessions.map((s: any) => `${s.topic} (${s.duration} phút)`).join(', ')}` : 'Chưa có phiên học nào hôm nay.'}

${notes?.length ? `📚 Ghi chú mới: ${notes.map((n: any) => n.word || n.pattern || n.title).join(', ')}` : 'Chưa có ghi chú mới.'}

${intentions?.length ? `🎯 Mục tiêu: ${intentions.map((i: any) => `${i.text} (${i.done ? '✅' : '⬜'})`).join(', ')}` : 'Chưa đặt mục tiêu.'}

Hãy tạo tóm tắt ôn tập bao gồm:
1. 📋 Tổng quan hôm nay (2-3 câu)
2. ✅ Điểm tốt (những gì đã làm được)
3. 💡 Gợi ý cải thiện
4. 📝 3-5 từ/mẫu câu nên ôn lại
5. 🎯 Gợi ý mục tiêu cho ngày mai`;

        const result = await callAIWithErrorHandling(async () => {
            const completion = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
                temperature: 0.7,
                max_tokens: 1000,
            });
            return completion.choices[0]?.message?.content || 'Không có kết quả.';
        });

        return NextResponse.json({ summary: result });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Có lỗi xảy ra';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
