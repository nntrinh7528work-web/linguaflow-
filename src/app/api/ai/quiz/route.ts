import { NextRequest, NextResponse } from 'next/server';
import { createOpenAIClient, callAIWithErrorHandling } from '@/lib/openai';

/**
 * POST /api/ai/quiz
 * Server-side — generates quiz questions from user's notes.
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { notes, language } = body;

        if (!notes || notes.length === 0) {
            return NextResponse.json(
                { error: 'Cần ít nhất 1 ghi chú để tạo trắc nghiệm' },
                { status: 400 }
            );
        }

        const openai = createOpenAIClient();
        const langLabel = language === 'japanese' ? 'Tiếng Nhật' : 'Tiếng Anh';

        const systemPrompt = `Bạn là LinguaFlow AI Quiz Generator.
Tạo câu hỏi trắc nghiệm bằng tiếng Việt từ ghi chú của học viên.
Ngôn ngữ đang học: ${langLabel}.
Trả về JSON array với format:
[{ "question": "...", "options": ["A", "B", "C", "D"], "correct": 0, "explanation": "..." }]`;

        const userPrompt = `Tạo 5 câu trắc nghiệm từ các ghi chú sau:

${notes.map((n: any, i: number) => {
            if (n.word) return `${i + 1}. Từ vựng: ${n.word} (${n.reading}) = ${n.meaning}`;
            if (n.pattern) return `${i + 1}. Ngữ pháp: ${n.pattern} — ${n.explanation}`;
            return `${i + 1}. ${n.title}: ${n.content?.substring(0, 100)}`;
        }).join('\n')}

Trả về JSON array, KHÔNG có text khác.`;

        const result = await callAIWithErrorHandling(async () => {
            const completion = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
                temperature: 0.5,
                max_tokens: 1500,
                response_format: { type: 'json_object' },
            });
            const raw = completion.choices[0]?.message?.content || '{"questions":[]}';
            return JSON.parse(raw);
        });

        return NextResponse.json(result);
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Có lỗi xảy ra';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
