import { NextRequest, NextResponse } from 'next/server';
import { createOpenAIClient, callAIWithErrorHandling } from '@/lib/openai';

/**
 * POST /api/ai/conversation
 * Server-side — AI conversation partner for language practice.
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { messages, language, scenario } = body;

        const openai = createOpenAIClient();
        const langLabel = language === 'japanese' ? 'Tiếng Nhật' : 'Tiếng Anh';

        const scenarioMap: Record<string, string> = {
            restaurant: 'nhà hàng — gọi món, hỏi giá, thanh toán',
            interview: 'phỏng vấn xin việc',
            shopping: 'mua sắm — hỏi giá, mặc cả, tìm sản phẩm',
            friendship: 'kết bạn — tự giới thiệu, hỏi thăm sở thích',
        };

        const scenarioDesc = scenarioMap[scenario] || 'hội thoại tự do';

        const systemPrompt = `Bạn là một native speaker ${langLabel} thân thiện.
Ngữ cảnh: ${scenarioDesc}.

Quy tắc:
- Nói ${langLabel} tự nhiên (không quá khó)
- Sau mỗi câu ${langLabel}, thêm phiên dịch tiếng Việt trong ngoặc đơn
- Sửa lỗi nhẹ nhàng nếu học viên mắc lỗi
- Giữ câu ngắn gọn (1-2 câu mỗi lượt)
- Khuyến khích học viên trả lời`;

        const aiMessages = [
            { role: 'system' as const, content: systemPrompt },
            ...messages.map((m: any) => ({
                role: m.role as 'user' | 'assistant',
                content: m.content,
            })),
        ];

        const result = await callAIWithErrorHandling(async () => {
            const completion = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: aiMessages,
                temperature: 0.8,
                max_tokens: 300,
            });
            return completion.choices[0]?.message?.content || '';
        });

        return NextResponse.json({ reply: result });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Có lỗi xảy ra';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
