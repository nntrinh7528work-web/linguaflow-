'use client';

import { ChevronRight, Clock, Quote } from 'lucide-react';
import Link from 'next/link';
import { ChapterNote } from '@/types/books';

interface ChapterCardProps {
    note: ChapterNote;
    bookId: string;
}

function truncate(text: string, max: number): string {
    if (text.length <= max) return text;
    return text.slice(0, max) + '...';
}

export function ChapterCard({ note, bookId }: ChapterCardProps) {
    const firstQuote = note.quotes?.[0];
    const lessonCount = note.key_lessons
        ? note.key_lessons.split('\n').filter(l => l.trim()).length
        : 0;
    const quoteCount = note.quotes?.length ?? 0;

    const displayDate = new Date(note.study_date).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });

    return (
        <Link
            href={`/books/${bookId}/chapter/${note.id}`}
            className="chapter-card"
        >
            {/* Header */}
            <div className="chapter-card-header">
                <div>
                    <div className="chapter-card-number-row">
                        <span className="chapter-card-number">Chương {note.chapter_number}</span>
                        {note.chapter_title && (
                            <span className="chapter-card-title-sep">·</span>
                        )}
                        {note.chapter_title && (
                            <span className="chapter-card-chapter-title">
                                {truncate(note.chapter_title, 40)}
                            </span>
                        )}
                    </div>
                    <div className="chapter-card-meta">
                        <span>{displayDate}</span>
                        {note.reading_minutes > 0 && (
                            <>
                                <span>·</span>
                                <Clock size={11} />
                                <span>{note.reading_minutes} phút đọc</span>
                            </>
                        )}
                    </div>
                </div>
                <ChevronRight size={16} className="chapter-card-arrow" />
            </div>

            {/* Preview */}
            {firstQuote && (
                <p className="chapter-card-quote-preview">
                    <Quote size={12} className="chapter-card-quote-icon" />
                    "{truncate(firstQuote.text, 80)}"
                </p>
            )}

            {/* Stats */}
            <div className="chapter-card-stats">
                {quoteCount > 0 && (
                    <span className="chapter-card-stat">{quoteCount} trích dẫn</span>
                )}
                {lessonCount > 0 && (
                    <span className="chapter-card-stat">{lessonCount} bài học</span>
                )}
                {note.ai_summary && (
                    <span className="chapter-card-stat chapter-stat-ai">🤖 AI</span>
                )}
            </div>
        </Link>
    );
}
