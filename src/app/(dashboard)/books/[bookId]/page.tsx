'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { BookDetail } from '@/components/books/BookDetail';
import { Book, ChapterNote, BookStatus } from '@/types/books';
import { createClient } from '@/lib/supabase';

export default function BookDetailPage() {
    const params = useParams<{ bookId: string }>();
    const router = useRouter();
    const supabase = createClient();
    const [book, setBook] = useState<Book | null>(null);
    const [notes, setNotes] = useState<ChapterNote[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadBook();
    }, [params.bookId]);

    async function loadBook() {
        const { data: bookData } = await supabase
            .from('books')
            .select('*')
            .eq('id', params.bookId)
            .single();

        if (!bookData) {
            router.replace('/books');
            return;
        }
        setBook(bookData as Book);

        const { data: notesData } = await supabase
            .from('chapter_notes')
            .select('*')
            .eq('book_id', params.bookId)
            .order('chapter_number', { ascending: false });

        setNotes((notesData as ChapterNote[]) || []);
        setLoading(false);
    }

    async function handleUpdateStatus(status: BookStatus) {
        const { error } = await supabase
            .from('books')
            .update({
                status,
                ...(status === 'completed' ? { completed_date: new Date().toISOString().split('T')[0] } : {}),
            })
            .eq('id', params.bookId);

        if (!error && book) {
            setBook({ ...book, status });
        }
    }

    async function handleDelete() {
        await supabase.from('books').delete().eq('id', params.bookId);
        router.replace('/books');
    }

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <Loader2 size={28} className="spin" style={{ color: 'var(--accent-japanese)' }} />
            </div>
        );
    }

    if (!book) return null;

    return (
        <BookDetail
            book={book}
            notes={notes}
            onUpdateStatus={handleUpdateStatus}
            onDelete={handleDelete}
        />
    );
}
