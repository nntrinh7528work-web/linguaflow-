'use client';

import { Clock, ChevronRight, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { Book, LANGUAGE_BADGES, GENRE_LABELS } from '@/types/books';

interface BookCardProps {
    book: Book;
    lastReadDate?: string;
}

function formatRelativeDate(dateStr?: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Đọc gần nhất: hôm nay';
    if (diffDays === 1) return 'Đọc gần nhất: hôm qua';
    if (diffDays < 30) return `Đọc gần nhất: ${diffDays} ngày trước`;
    return `Đọc gần nhất: ${d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}`;
}

function getStatusDot(status: Book['status']): { color: string; label: string } {
    switch (status) {
        case 'reading': return { color: '#22C55E', label: 'Đang đọc' };
        case 'paused': return { color: '#F59E0B', label: 'Tạm dừng' };
        case 'completed': return { color: '#6366F1', label: 'Đã đọc xong' };
        case 'plan_to_read': return { color: '#A3A3A3', label: 'Dự định đọc' };
    }
}

function getBookInitials(title: string): string {
    return title.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

function getBookGradient(language: Book['language']): string {
    switch (language) {
        case 'japanese': return 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)';
        case 'english': return 'linear-gradient(135deg, #10B981 0%, #059669 100%)';
        case 'vietnamese': return 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)';
        default: return 'linear-gradient(135deg, #6B7280 0%, #4B5563 100%)';
    }
}

export function BookCard({ book, lastReadDate }: BookCardProps) {
    const progress = book.total_chapters
        ? Math.min((book.current_chapter / book.total_chapters) * 100, 100)
        : 0;
    const langBadge = LANGUAGE_BADGES[book.language];
    const statusDot = getStatusDot(book.status);

    return (
        <div className="book-card animate-fade-in">
            {/* Cover */}
            <div className="book-card-cover">
                {book.cover_url ? (
                    <img
                        src={book.cover_url}
                        alt={`Bìa ${book.title}`}
                        className="book-cover-img"
                    />
                ) : (
                    <div
                        className="book-cover-default"
                        style={{ background: getBookGradient(book.language) }}
                    >
                        <span className="book-cover-initials">{getBookInitials(book.title)}</span>
                        <BookOpen size={16} className="book-cover-icon" />
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="book-card-content">
                <div className="book-card-top">
                    <div className="book-card-title-row">
                        <h3 className="book-card-title">{book.title}</h3>
                        <div className="book-card-badges">
                            {/* Language badge */}
                            <span
                                className="badge"
                                style={{ color: langBadge.color, background: langBadge.bg }}
                            >
                                {langBadge.label}
                            </span>
                            {/* Status dot */}
                            <span className="book-status-dot" title={statusDot.label}>
                                <span
                                    className="book-status-dot-inner"
                                    style={{ background: statusDot.color }}
                                />
                            </span>
                        </div>
                    </div>

                    {book.author && (
                        <p className="book-card-author">{book.author}</p>
                    )}
                    {book.genre && (
                        <p className="book-card-genre">{GENRE_LABELS[book.genre] || book.genre}</p>
                    )}
                </div>

                {/* Progress */}
                <div className="book-card-progress">
                    <div className="book-progress-bar-track">
                        <div
                            className="book-progress-bar-fill"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <span className="book-progress-label">
                        Chương {book.current_chapter}
                        {book.total_chapters ? ` / ${book.total_chapters}` : ''}
                    </span>
                </div>

                {/* Footer */}
                <div className="book-card-footer">
                    {lastReadDate && (
                        <span className="book-card-last-read">
                            <Clock size={12} />
                            {formatRelativeDate(lastReadDate)}
                        </span>
                    )}
                    <Link
                        href={`/books/${book.id}`}
                        className="btn btn-ghost book-continue-btn"
                    >
                        Tiếp tục đọc
                        <ChevronRight size={14} />
                    </Link>
                </div>
            </div>
        </div>
    );
}
