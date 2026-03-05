import { createOpenAIClient, callAIWithErrorHandling } from '../openai';
import { Book, ChapterNote, Quote } from '../../types/books';

/**
 * Summarizes a chapter note using GPT-4o.
 * Runs AFTER save — never blocks the save action.
 */
export async function summarizeChapter(params: {
    book_title: string;
    genre?: string;
    chapter_number: number;
    chapter_title?: string;
    summary?: string;
    personal_thoughts?: string;
    key_lessons?: string;
    quotes?: Quote[];
}): Promise<string> {
    const openai = createOpenAIClient();

    const quotesText = params.quotes?.length
        ? params.quotes.map(q => `"${q.text}"${q.page ? ` (tr.${q.page})` : ''}`).join('\n')
        : 'Không có';

    const userContent = `Đây là ghi chép của tôi cho chương ${params.chapter_number}${params.chapter_title ? ` - "${params.chapter_title}"` : ''} của cuốn "${params.book_title}"${params.genre ? ` (${params.genre})` : ''}:

Tóm tắt nội dung: ${params.summary || 'Không có'}
Cảm nhận: ${params.personal_thoughts || 'Không có'}
Bài học rút ra: ${params.key_lessons || 'Không có'}
Trích dẫn: ${quotesText}

Hãy viết 1 đoạn tóm tắt ngắn gọn, súc tích bằng tiếng Việt nắm bắt được ý chính và điểm nổi bật nhất của chương này.`;

    return callAIWithErrorHandling(async () => {
        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                {
                    role: 'system',
                    content: 'You are a thoughtful reading companion for a Vietnamese user. Summarize their chapter notes in a clear, insightful way. Respond ONLY in Vietnamese. Be concise (3–5 sentences max).',
                },
                { role: 'user', content: userContent },
            ],
            max_tokens: 300,
        });

        return response.choices[0].message.content || '';
    }, {
        rateLimit: 'AI đang quá tải, tóm tắt sẽ được tạo sau',
        generic: 'Không thể tạo tóm tắt AI lúc này',
    });
}

/**
 * Generates reflection questions based on chapter notes.
 * Runs AFTER save — never blocks the save action.
 */
export async function generateReflections(params: {
    book_title: string;
    genre?: string;
    chapter_number: number;
    chapter_title?: string;
    summary?: string;
    key_lessons?: string;
}): Promise<string[]> {
    const openai = createOpenAIClient();

    const userContent = `Dựa trên ghi chép chương này:
Sách: ${params.book_title}${params.genre ? ` - ${params.genre}` : ''}
Chương: ${params.chapter_number}${params.chapter_title ? ` - ${params.chapter_title}` : ''}
Nội dung: ${params.summary || 'Không có'}
Bài học: ${params.key_lessons || 'Không có'}

Tạo ra 3 câu hỏi suy ngẫm sâu sắc bằng tiếng Việt.
Ít nhất 1 câu liên kết với việc học tiếng Nhật hoặc tiếng Anh (nếu phù hợp với nội dung sách).

Return:
{
  "questions": [
    "câu hỏi 1",
    "câu hỏi 2",
    "câu hỏi 3"
  ]
}

Rules:
- Câu hỏi phải mở, không có đúng/sai
- Khuyến khích áp dụng vào thực tế cá nhân
- Tránh câu hỏi quá chung chung`;

    return callAIWithErrorHandling(async () => {
        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                {
                    role: 'system',
                    content: 'You are a Socratic reading coach for a Vietnamese learner who also studies Japanese and English. Generate thoughtful reflection questions in Vietnamese. Return ONLY valid JSON, no markdown.',
                },
                { role: 'user', content: userContent },
            ],
            response_format: { type: 'json_object' },
            max_tokens: 400,
        });

        const result = JSON.parse(response.choices[0].message.content || '{"questions":[]}');
        return (result.questions || []) as string[];
    }, {
        rateLimit: 'AI đang quá tải, câu hỏi sẽ được tạo sau',
        generic: 'Không thể tạo câu hỏi AI lúc này',
    });
}

/**
 * Generates a daily reading reminder message.
 * Cached for 24h via localStorage — only call if stale.
 */
export async function generateDailyReminder(params: {
    books: Array<{
        title: string;
        current_chapter: number;
        total_chapters?: number;
    }>;
    last_read_date?: string;
}): Promise<string> {
    const openai = createOpenAIClient();

    const booksText = params.books
        .map(b => `- "${b.title}" (Chương ${b.current_chapter}${b.total_chapters ? `/${b.total_chapters}` : ''})`)
        .join('\n');

    const userContent = `Người dùng đang đọc các cuốn sách sau:
${booksText}

Lần đọc gần nhất: ${params.last_read_date ? formatDateVi(params.last_read_date) : 'Chưa rõ'}

Viết 1 gợi nhớ ngắn gọn, thân thiện để khuyến khích họ tiếp tục đọc hôm nay. Đề cập tên sách và chương cụ thể.`;

    return callAIWithErrorHandling(async () => {
        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                {
                    role: 'system',
                    content: 'You are a friendly reading reminder assistant. Respond in Vietnamese. Be warm, encouraging, max 2–3 sentences.',
                },
                { role: 'user', content: userContent },
            ],
            max_tokens: 150,
        });

        return response.choices[0].message.content || '';
    }, {
        rateLimit: 'Không thể tải gợi nhắc hôm nay',
        generic: 'Không thể tải gợi nhắc hôm nay',
    });
}

/**
 * Runs summarizeChapter and generateReflections in parallel after save.
 */
export async function runAIAfterSave(params: {
    book_title: string;
    genre?: string;
    chapter_number: number;
    chapter_title?: string;
    summary?: string;
    personal_thoughts?: string;
    key_lessons?: string;
    quotes?: Quote[];
}): Promise<{ ai_summary: string; ai_reflection_questions: string[] }> {
    const [ai_summary, ai_reflection_questions] = await Promise.all([
        summarizeChapter(params).catch(() => ''),
        generateReflections(params).catch(() => [] as string[]),
    ]);

    return { ai_summary, ai_reflection_questions };
}

// ============================================================
// Cache helpers — store reminder in localStorage (24h TTL)
// ============================================================

const REMINDER_CACHE_KEY = 'linguaflow_reading_reminder';
const REMINDER_TTL_MS = 24 * 60 * 60 * 1000;

interface ReminderCache {
    message: string;
    generatedAt: number;
}

export function getCachedReminder(): string | null {
    if (typeof window === 'undefined') return null;
    try {
        const raw = localStorage.getItem(REMINDER_CACHE_KEY);
        if (!raw) return null;
        const cache: ReminderCache = JSON.parse(raw);
        if (Date.now() - cache.generatedAt > REMINDER_TTL_MS) return null;
        return cache.message;
    } catch {
        return null;
    }
}

export function setCachedReminder(message: string): void {
    if (typeof window === 'undefined') return;
    try {
        const cache: ReminderCache = { message, generatedAt: Date.now() };
        localStorage.setItem(REMINDER_CACHE_KEY, JSON.stringify(cache));
    } catch {
        // ignore
    }
}

// ============================================================
// Helpers
// ============================================================

function formatDateVi(dateStr: string): string {
    const d = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'hôm nay';
    if (diffDays === 1) return 'hôm qua';
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
