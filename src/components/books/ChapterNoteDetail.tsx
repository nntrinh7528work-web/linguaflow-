'use client';

import { ArrowLeft, Edit2, Clock, Calendar, RefreshCw, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { ChapterNote, Book } from '@/types/books';
import { AIBookAssistant } from './AIBookAssistant';

interface ChapterNoteDetailProps {
    note: ChapterNote;
    book: Book;
    onRegenerate?: () => Promise<void>;
    aiLoading?: boolean;
}

function formatDateVi(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

export function ChapterNoteDetail({ note, book, onRegenerate, aiLoading }: ChapterNoteDetailProps) {
    const lessonLines = note.key_lessons
        ? note.key_lessons.split('\n').filter(l => l.trim())
        : [];

    return (
        <div className="chapter-detail-page">
            {/* Header */}
            <div className="chapter-detail-header">
                <div className="chapter-detail-header-left">
                    <Link
                        href={`/books/${book.id}`}
                        className="btn btn-ghost"
                        aria-label="Quay lại"
                    >
                        <ArrowLeft size={18} />
                    </Link>
                    <div>
                        <h1 className="chapter-detail-number">
                            Chương {note.chapter_number}
                        </h1>
                        {note.chapter_title && (
                            <p className="chapter-detail-title">{note.chapter_title}</p>
                        )}
                        <div className="chapter-detail-meta">
                            <span className="chapter-meta-item">
                                <span className="chapter-meta-book">{book.title}</span>
                            </span>
                            <span className="chapter-meta-sep">·</span>
                            <span className="chapter-meta-item">
                                <Calendar size={12} />
                                {formatDateVi(note.study_date)}
                            </span>
                            {note.reading_minutes > 0 && (
                                <>
                                    <span className="chapter-meta-sep">·</span>
                                    <span className="chapter-meta-item">
                                        <Clock size={12} />
                                        {note.reading_minutes} phút
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                <Link
                    href={`/books/${book.id}/chapter/${note.id}/edit`}
                    className="btn btn-secondary"
                >
                    <Edit2 size={14} />
                    Sửa
                </Link>
            </div>

            <div className="chapter-detail-body">
                {/* Summary */}
                {note.summary && (
                    <section className="chapter-section">
                        <h2 className="chapter-section-title">📝 Tóm tắt</h2>
                        <p className="chapter-section-text">{note.summary}</p>
                    </section>
                )}

                {/* Personal thoughts */}
                {note.personal_thoughts && (
                    <section className="chapter-section">
                        <h2 className="chapter-section-title">💭 Cảm nhận</h2>
                        <p className="chapter-section-text">{note.personal_thoughts}</p>
                    </section>
                )}

                {/* Key lessons */}
                {lessonLines.length > 0 && (
                    <section className="chapter-section">
                        <h2 className="chapter-section-title">🎯 Bài học rút ra</h2>
                        <ol className="chapter-lessons-list">
                            {lessonLines.map((line, i) => (
                                <li key={i} className="chapter-lesson-item">
                                    {line.replace(/^\d+\.\s*/, '')}
                                </li>
                            ))}
                        </ol>
                    </section>
                )}

                {/* Quotes */}
                {note.quotes?.length > 0 && (
                    <section className="chapter-section">
                        <h2 className="chapter-section-title">
                            💬 Trích dẫn ({note.quotes.length})
                        </h2>
                        <div className="chapter-quotes-list">
                            {note.quotes.map((q, i) => (
                                <div key={i} className="chapter-quote-card">
                                    <blockquote className="chapter-quote-text">
                                        "{q.text}"
                                    </blockquote>
                                    <div className="chapter-quote-meta">
                                        {q.page && (
                                            <span className="chapter-quote-page">tr.{q.page}</span>
                                        )}
                                        {q.note && (
                                            <span className="chapter-quote-note">{q.note}</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Divider */}
                <div className="chapter-detail-divider" />

                {/* AI section */}
                <AIBookAssistant
                    aiSummary={note.ai_summary}
                    reflectionQuestions={note.ai_reflection_questions}
                    onRegenerate={onRegenerate}
                    loading={aiLoading}
                />

                {!note.ai_summary && !aiLoading && (
                    <div className="ai-not-generated">
                        <p className="ai-empty">
                            🤖 AI chưa phân tích ghi chép này.
                        </p>
                        {onRegenerate && (
                            <button
                                className="btn btn-secondary"
                                onClick={onRegenerate}
                            >
                                <RefreshCw size={14} />
                                Tạo AI phân tích ngay
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
