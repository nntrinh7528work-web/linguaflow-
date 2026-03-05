'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { ChapterNoteForm } from '@/components/books/ChapterNoteForm';
import { Book, ChapterNote, ChapterNoteFormData } from '@/types/books';
import { createClient } from '@/lib/supabase';
import { runAIAfterSave } from '@/lib/ai/bookAI';
import { GENRE_LABELS as BookGenreLabels } from '@/types/books';

export default function EditChapterPage() {
    const params = useParams<{ bookId: string; chapterId: string }>();
    const router = useRouter();
    const supabase = createClient();
    const [book, setBook] = useState<Book | null>(null);
    const [note, setNote] = useState<ChapterNote | null>(null);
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
    }

    async function handleSave(formData: ChapterNoteFormData) {
        if (!book || !note) throw new Error('Dữ liệu không hợp lệ');

        const { error } = await supabase
            .from('chapter_notes')
            .update({
                chapter_number: formData.chapter_number,
                chapter_title: formData.chapter_title || null,
                summary: formData.summary || null,
                personal_thoughts: formData.personal_thoughts || null,
                key_lessons: formData.key_lessons || null,
                quotes: formData.quotes,
                study_date: formData.study_date,
                reading_minutes: formData.reading_minutes,
                // Clear AI fields so they regenerate
                ai_summary: null,
                ai_reflection_questions: [],
            })
            .eq('id', note.id);

        if (error) throw new Error(error.message);

        // Navigate back to detail
        router.push(`/books/${book.id}/chapter/${note.id}`);

        // Regenerate AI in background
        runAIAfterSave({
            book_title: book.title,
            genre: book.genre ? BookGenreLabels[book.genre] : undefined,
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
                .eq('id', note.id)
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

    if (!book || !note) return null;

    return <ChapterNoteForm book={book} existingNote={note} onSave={handleSave} />;
}
