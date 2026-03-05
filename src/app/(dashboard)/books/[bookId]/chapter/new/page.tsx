'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { ChapterNoteForm } from '@/components/books/ChapterNoteForm';
import { Book, ChapterNoteFormData } from '@/types/books';
import { createClient } from '@/lib/supabase';
import { runAIAfterSave } from '@/lib/ai/bookAI';
import { GENRE_LABELS } from '@/types/books';

export default function NewChapterPage() {
    const params = useParams<{ bookId: string }>();
    const router = useRouter();
    const supabase = createClient();
    const [book, setBook] = useState<Book | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadBook();
    }, [params.bookId]);

    async function loadBook() {
        const { data } = await supabase
            .from('books')
            .select('*')
            .eq('id', params.bookId)
            .single();
        setBook(data as Book || null);
        setLoading(false);
    }

    async function handleSave(formData: ChapterNoteFormData) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user || !book) throw new Error('Lỗi xác thực');

        // 1. Save chapter note to DB
        const { data: noteData, error } = await supabase
            .from('chapter_notes')
            .insert({
                user_id: user.id,
                book_id: book.id,
                chapter_number: formData.chapter_number,
                chapter_title: formData.chapter_title || null,
                summary: formData.summary || null,
                personal_thoughts: formData.personal_thoughts || null,
                key_lessons: formData.key_lessons || null,
                quotes: formData.quotes,
                study_date: formData.study_date,
                reading_minutes: formData.reading_minutes,
            })
            .select()
            .single();

        if (error) throw new Error(error.message);

        // 2. Update book's current_chapter if this chapter is ahead
        if (formData.chapter_number > book.current_chapter) {
            await supabase
                .from('books')
                .update({ current_chapter: formData.chapter_number })
                .eq('id', book.id);
        }

        // 3. Navigate first (don't block on AI)
        router.push(`/books/${book.id}/chapter/${noteData.id}`);

        // 4. AI runs in background after navigation
        runAIAfterSave({
            book_title: book.title,
            genre: book.genre ? GENRE_LABELS[book.genre] : undefined,
            chapter_number: formData.chapter_number,
            chapter_title: formData.chapter_title || undefined,
            summary: formData.summary || undefined,
            personal_thoughts: formData.personal_thoughts || undefined,
            key_lessons: formData.key_lessons || undefined,
            quotes: formData.quotes,
        }).then(({ ai_summary, ai_reflection_questions }) => {
            supabase
                .from('chapter_notes')
                .update({ ai_summary, ai_reflection_questions })
                .eq('id', noteData.id)
                .then(() => { });
        }).catch(() => { });
    }

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <Loader2 size={28} className="spin" style={{ color: 'var(--accent-japanese)' }} />
            </div>
        );
    }

    if (!book) return null;

    return <ChapterNoteForm book={book} onSave={handleSave} />;
}
