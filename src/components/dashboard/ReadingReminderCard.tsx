'use client';

import { useState, useEffect } from 'react';
import { BookOpen, Plus, ChevronRight, Loader2, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { Book } from '@/types/books';
import { createClient } from '@/lib/supabase';
import { generateDailyReminder, getCachedReminder, setCachedReminder } from '@/lib/ai/bookAI';

interface ReadingBook {
    book: Book;
    lastReadDate?: string;
}

export function ReadingReminderCard() {
    const [readingBooks, setReadingBooks] = useState<ReadingBook[]>([]);
    const [reminder, setReminder] = useState<string>('');
    const [reminderLoading, setReminderLoading] = useState(false);
    const [loading, setLoading] = useState(true);
    const [lastNote, setLastNote] = useState<{ bookTitle: string; chapterTitle?: string; chapterNumber: number } | null>(null);
    const supabase = createClient();

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setLoading(false); return; }

        // Load reading books
        const { data: booksData } = await supabase
            .from('books')
            .select('*')
            .eq('user_id', user.id)
            .eq('status', 'reading')
            .order('updated_at', { ascending: false })
            .limit(3);

        if (!booksData || booksData.length === 0) {
            setLoading(false);
            return;
        }

        const books = booksData as Book[];
        const bookIds = books.map(b => b.id);

        // Load last read dates
        const { data: notesData } = await supabase
            .from('chapter_notes')
            .select('book_id, study_date, chapter_number, chapter_title')
            .in('book_id', bookIds)
            .order('study_date', { ascending: false });

        const latestDates: Record<string, string> = {};
        if (notesData) {
            notesData.forEach(n => {
                if (!latestDates[n.book_id]) latestDates[n.book_id] = n.study_date;
            });
        }

        const readingData: ReadingBook[] = books.map(b => ({
            book: b,
            lastReadDate: latestDates[b.id],
        }));
        setReadingBooks(readingData);

        // Get the most recent note across all books (yesterday)
        if (notesData && notesData.length > 0) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yStr = yesterday.toISOString().split('T')[0];
            const yesterdayNote = notesData.find(n => n.study_date === yStr);
            if (yesterdayNote) {
                const b = books.find(book => book.id === yesterdayNote.book_id);
                if (b) {
                    setLastNote({
                        bookTitle: b.title,
                        chapterNumber: yesterdayNote.chapter_number,
                        chapterTitle: yesterdayNote.chapter_title,
                    });
                }
            }
        }

        setLoading(false);

        // Load or generate daily reminder
        const cached = getCachedReminder();
        if (cached) {
            setReminder(cached);
        } else {
            generateReminder(books, latestDates);
        }
    }

    async function generateReminder(books: Book[], lastDates: Record<string, string>) {
        setReminderLoading(true);
        try {
            const booksForAI = books.map(b => ({
                title: b.title,
                current_chapter: b.current_chapter,
                total_chapters: b.total_chapters,
            }));

            const lastReadDate = Object.values(lastDates).sort().pop();
            const msg = await generateDailyReminder({ books: booksForAI, last_read_date: lastReadDate });
            setReminder(msg);
            setCachedReminder(msg);
        } catch {
            setReminder('Hôm nay hãy dành một ít thời gian để đọc sách nhé! 📚');
        } finally {
            setReminderLoading(false);
        }
    }

    function getProgressPercent(book: Book): number {
        if (!book.total_chapters) return 0;
        return Math.min((book.current_chapter / book.total_chapters) * 100, 100);
    }

    if (loading) {
        return (
            <div className="card reading-reminder-card">
                <div className="card-header">
                    <h3 className="card-title">📚 Đọc sách hôm nay</h3>
                </div>
                <div className="reading-reminder-loading">
                    <Loader2 size={16} className="spin" />
                </div>
            </div>
        );
    }

    if (readingBooks.length === 0) {
        return (
            <div className="card reading-reminder-card">
                <div className="card-header">
                    <BookOpen size={18} className="card-header-icon" />
                    <h3 className="card-title">📚 Đọc sách hôm nay</h3>
                </div>
                <div className="reading-reminder-empty">
                    <p className="reading-reminder-empty-text">
                        📚 Bắt đầu theo dõi sách đầu tiên của bạn
                    </p>
                    <Link href="/books" className="btn btn-primary" style={{ marginTop: 12 }}>
                        <Plus size={14} />
                        Thêm sách
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="card reading-reminder-card animate-fade-in">
            <div className="card-header">
                <BookOpen size={18} className="card-header-icon" />
                <h3 className="card-title">📚 Đọc sách hôm nay</h3>
                <Link href="/books" className="reading-reminder-see-all">
                    Xem tất cả
                    <ChevronRight size={12} />
                </Link>
            </div>

            {/* AI Reminder */}
            {(reminder || reminderLoading) && (
                <div className="reading-reminder-ai">
                    {reminderLoading ? (
                        <div className="reading-reminder-ai-loading">
                            <Loader2 size={12} className="spin" />
                            <span>Đang tải gợi nhắc...</span>
                        </div>
                    ) : (
                        <p className="reading-reminder-ai-text">
                            🤖 "{reminder}"
                        </p>
                    )}
                </div>
            )}

            {/* Reading books list */}
            <div className="reading-books-list">
                {readingBooks.map(({ book }) => {
                    const progress = getProgressPercent(book);
                    return (
                        <div key={book.id} className="reading-book-row">
                            <div className="reading-book-info">
                                <p className="reading-book-title">{book.title}</p>
                                <p className="reading-book-chapter">
                                    Chương {book.current_chapter}
                                    {book.total_chapters ? `/${book.total_chapters}` : ''}
                                </p>
                            </div>
                            <div className="reading-book-progress-col">
                                <div className="book-progress-bar-track">
                                    <div
                                        className="book-progress-bar-fill"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>
                            <Link
                                href={`/books/${book.id}`}
                                className="btn btn-ghost reading-continue-btn"
                            >
                                Tiếp tục
                                <ChevronRight size={12} />
                            </Link>
                        </div>
                    );
                })}
            </div>

            {/* Yesterday summary */}
            {lastNote && (
                <div className="reading-yesterday">
                    <span className="reading-yesterday-icon">📖</span>
                    <p className="reading-yesterday-text">
                        Hôm qua: Đã ghi chép Chương {lastNote.chapterNumber}
                        {lastNote.chapterTitle ? ` - "${lastNote.chapterTitle}"` : ''} • {lastNote.bookTitle}
                    </p>
                </div>
            )}
        </div>
    );
}
