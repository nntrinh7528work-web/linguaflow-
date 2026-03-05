'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { ChapterNoteDetail } from '@/components/books/ChapterNoteDetail';
import { Book, ChapterNote } from '@/types/books';
import { createClient } from '@/lib/supabase';
import { runAIAfterSave } from '@/lib/ai/bookAI';
import { GENRE_LABELS } from '@/types/books';

export default function ChapterDetailPage() {
    const params = useParams<{ bookId: string; chapterId: string }>();
    const router = useRouter();
    const supabase = createClient();
    const [book, setBook] = useState<Book | null>(null);
    const [note, setNote] = useState<ChapterNote | null>(null);
    const [aiLoading, setAiLoading] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [params.chapterId]);

    async function loadData() {
        const [{ data: bookData }, { data: noteData }] = await Promise.all([
            supabase.from('books').select('*').eq('id', params.bookId).single(),
            supabase.from('chapter_notes').select('*').eq('id', params.chapterId).single(),
        ]);

        setBook(bookData as Book || null);
        setNote(noteData as ChapterNote || null);
        setLoading(false);

        // If no AI content yet, generate it now
        if (noteData && !noteData.ai_summary) {
            generateAI(bookData as Book, noteData as ChapterNote);
        }
    }

    async function generateAI(b: Book, n: ChapterNote) {
        setAiLoading(true);
        try {
            const { ai_summary, ai_reflection_questions } = await runAIAfterSave({
                book_title: b.title,
                genre: b.genre ? GENRE_LABELS[b.genre] : undefined,
                chapter_number: n.chapter_number,
                chapter_title: n.chapter_title || undefined,
                summary: n.summary || undefined,
                personal_thoughts: n.personal_thoughts || undefined,
                key_lessons: n.key_lessons || undefined,
                quotes: n.quotes || [],
            });

            await supabase
                .from('chapter_notes')
                .update({ ai_summary, ai_reflection_questions })
                .eq('id', n.id);

            setNote(prev => prev ? { ...prev, ai_summary, ai_reflection_questions } : prev);
        } catch {
            // silently fail
        } finally {
            setAiLoading(false);
        }
    }

    async function handleRegenerate() {
        if (!book || !note) return;
        await generateAI(book, note);
    }

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <Loader2 size={28} className="spin" style={{ color: 'var(--accent-japanese)' }} />
            </div>
        );
    }

    if (!book || !note) return null;

    return (
        <ChapterNoteDetail
            book={book}
            note={note}
            onRegenerate={handleRegenerate}
            aiLoading={aiLoading}
        />
    );
}
