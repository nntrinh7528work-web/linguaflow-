'use client';

import { useState } from 'react';
import { ArrowLeft, Plus, MoreHorizontal, Check, Pause, Trash2, Edit2, BookOpen, Clock, BookMarked, ScanLine } from 'lucide-react';
import Link from 'next/link';
import { Book, ChapterNote, LANGUAGE_BADGES, GENRE_LABELS, BookStatus } from '@/types/books';
import { ChapterCard } from './ChapterCard';
import { formatDuration } from '@/lib/utils';
import { BookScanModal } from './BookScanModal';

interface BookDetailProps {
    book: Book;
    notes: ChapterNote[];
    onUpdateStatus?: (status: BookStatus) => Promise<void>;
    onDelete?: () => Promise<void>;
}

function getBookGradient(language: Book['language']): string {
    switch (language) {
        case 'japanese': return 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)';
        case 'english': return 'linear-gradient(135deg, #10B981 0%, #059669 100%)';
        case 'vietnamese': return 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)';
        default: return 'linear-gradient(135deg, #6B7280 0%, #4B5563 100%)';
    }
}

export function BookDetail({ book, notes, onUpdateStatus, onDelete }: BookDetailProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [showAll, setShowAll] = useState(false);
    const [showScanModal, setShowScanModal] = useState(false);

    const langBadge = LANGUAGE_BADGES[book.language];
    const progress = book.total_chapters
        ? Math.min((book.current_chapter / book.total_chapters) * 100, 100)
        : 0;

    const totalQuotes = notes.reduce((acc, n) => acc + (n.quotes?.length ?? 0), 0);
    const totalMinutes = notes.reduce((acc, n) => acc + (n.reading_minutes ?? 0), 0);

    const sortedNotes = [...notes].sort((a, b) => b.chapter_number - a.chapter_number);
    const displayedNotes = showAll ? sortedNotes : sortedNotes.slice(0, 5);

    async function handleStatusChange(status: BookStatus) {
        setMenuOpen(false);
        await onUpdateStatus?.(status);
    }

    async function handleDelete() {
        setMenuOpen(false);
        if (confirm('Bạn có chắc muốn xóa cuốn sách này? Tất cả ghi chép sẽ bị xóa.')) {
            await onDelete?.();
        }
    }

    const startedDate = new Date(book.started_date).toLocaleDateString('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
    });

    return (
        <>
            <div className="book-detail-page">
                {/* Header */}
                <div className="book-detail-header">
                    <Link href="/books" className="btn btn-ghost" aria-label="Quay lại">
                        <ArrowLeft size={18} />
                    </Link>
                    <h1 className="book-detail-header-title">{book.title}</h1>
                    <div className="book-detail-menu-wrapper">
                        <button
                            className="btn btn-ghost"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label="Menu"
                        >
                            <MoreHorizontal size={18} />
                        </button>
                        {menuOpen && (
                            <>
                                <div className="dropdown-overlay" onClick={() => setMenuOpen(false)} />
                                <div className="dropdown-menu">
                                    <Link
                                        href={`/books/${book.id}/edit`}
                                        className="dropdown-item"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <Edit2 size={14} />
                                        Chỉnh sửa thông tin
                                    </Link>
                                    {book.status !== 'completed' && (
                                        <button
                                            className="dropdown-item"
                                            onClick={() => handleStatusChange('completed')}
                                        >
                                            <Check size={14} />
                                            Đánh dấu hoàn thành
                                        </button>
                                    )}
                                    {book.status === 'reading' && (
                                        <button
                                            className="dropdown-item"
                                            onClick={() => handleStatusChange('paused')}
                                        >
                                            <Pause size={14} />
                                            Tạm dừng đọc
                                        </button>
                                    )}
                                    {book.status === 'paused' && (
                                        <button
                                            className="dropdown-item"
                                            onClick={() => handleStatusChange('reading')}
                                        >
                                            <BookOpen size={14} />
                                            Tiếp tục đọc
                                        </button>
                                    )}
                                    <button
                                        className="dropdown-item dropdown-item-danger"
                                        onClick={handleDelete}
                                    >
                                        <Trash2 size={14} />
                                        Xóa sách
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="book-detail-body">
                    {/* Book hero section */}
                    <div className="book-hero">
                        {/* Cover */}
                        <div className="book-hero-cover-wrapper">
                            {book.cover_url ? (
                                <img
                                    src={book.cover_url}
                                    alt={`Bìa ${book.title}`}
                                    className="book-hero-cover"
                                />
                            ) : (
                                <div
                                    className="book-hero-cover book-hero-cover-default"
                                    style={{ background: getBookGradient(book.language) }}
                                >
                                    <BookOpen size={40} style={{ color: 'rgba(255,255,255,0.8)' }} />
                                </div>
                            )}
                        </div>

                        {/* Meta */}
                        <div className="book-hero-meta">
                            <h2 className="book-hero-title">{book.title}</h2>
                            <div className="book-hero-subtitle-row">
                                {book.author && <span className="book-hero-author">{book.author}</span>}
                                {book.author && <span>·</span>}
                                <span
                                    className="badge"
                                    style={{ color: langBadge.color, background: langBadge.bg }}
                                >
                                    {langBadge.label}
                                </span>
                                {book.genre && (
                                    <>
                                        <span>·</span>
                                        <span className="book-hero-genre">{GENRE_LABELS[book.genre] || book.genre}</span>
                                    </>
                                )}
                            </div>

                            {/* Progress bar */}
                            <div className="book-hero-progress">
                                <div className="book-progress-bar-track book-progress-track-lg">
                                    <div
                                        className="book-progress-bar-fill"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                <div className="book-hero-progress-labels">
                                    <span className="book-progress-label">
                                        Chương {book.current_chapter}
                                        {book.total_chapters ? ` / ${book.total_chapters}` : ''}
                                    </span>
                                    <span className="book-progress-pct">{Math.round(progress)}%</span>
                                </div>
                            </div>

                            <p className="book-hero-started">Bắt đầu: {startedDate}</p>

                            {/* Primary CTAs */}
                            <div className="book-detail-cta-row">
                                <Link
                                    href={`/books/${book.id}/chapter/new`}
                                    className="btn btn-primary book-detail-cta"
                                    id="add-chapter-note-btn"
                                >
                                    <Plus size={16} />
                                    Ghi chép chương mới
                                </Link>
                                <button
                                    className="btn btn-secondary book-scan-cta"
                                    id="scan-book-btn"
                                    onClick={() => setShowScanModal(true)}
                                >
                                    <ScanLine size={16} />
                                    Scan ảnh sách
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="book-stats-row">
                        <div className="book-stat-card">
                            <BookMarked size={18} className="book-stat-icon" />
                            <div>
                                <p className="book-stat-value">{notes.length}</p>
                                <p className="book-stat-label">Ghi chép</p>
                            </div>
                        </div>
                        <div className="book-stat-card">
                            <span className="book-stat-emoji">💬</span>
                            <div>
                                <p className="book-stat-value">{totalQuotes}</p>
                                <p className="book-stat-label">Trích dẫn</p>
                            </div>
                        </div>
                        <div className="book-stat-card">
                            <Clock size={18} className="book-stat-icon" />
                            <div>
                                <p className="book-stat-value">
                                    {totalMinutes > 0 ? `~${formatDuration(totalMinutes)}` : '0m'}
                                </p>
                                <p className="book-stat-label">Thời gian đọc</p>
                            </div>
                        </div>
                    </div>

                    {/* Chapter notes list */}
                    <div className="book-chapters-section">
                        <h3 className="book-chapters-title">
                            📖 Các chương đã ghi chép ({notes.length})
                        </h3>

                        {notes.length === 0 ? (
                            <div className="book-chapters-empty">
                                <p>Chưa có ghi chép nào. Hãy bắt đầu ghi chép chương đầu tiên!</p>
                                <Link
                                    href={`/books/${book.id}/chapter/new`}
                                    className="btn btn-primary"
                                    style={{ marginTop: 12 }}
                                >
                                    <Plus size={16} />
                                    Ghi chép chương đầu tiên
                                </Link>
                            </div>
                        ) : (
                            <>
                                <div className="chapter-cards-list">
                                    {displayedNotes.map(note => (
                                        <ChapterCard key={note.id} note={note} bookId={book.id} />
                                    ))}
                                </div>
                                {sortedNotes.length > 5 && !showAll && (
                                    <button
                                        className="btn btn-ghost show-all-btn"
                                        onClick={() => setShowAll(true)}
                                    >
                                        Xem tất cả {sortedNotes.length} chương
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Book Scan Modal */}
            {showScanModal && (
                <BookScanModal
                    bookTitle={book.title}
                    onClose={() => setShowScanModal(false)}
                />
            )}
        </>
    );
}
