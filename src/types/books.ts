// ============================================================
// LinguaFlow — Books Feature Types
// ============================================================

export type BookLanguage = 'vietnamese' | 'english' | 'japanese' | 'other';
export type BookGenre = 'self-help' | 'novel' | 'skill' | 'other';
export type BookStatus = 'reading' | 'completed' | 'paused' | 'plan_to_read';

export interface Book {
    id: string;
    user_id?: string;
    title: string;
    author?: string;
    language: BookLanguage;
    genre?: BookGenre;
    cover_url?: string;
    total_chapters?: number;
    description?: string;
    status: BookStatus;
    current_chapter: number;
    started_date: string;
    completed_date?: string;
    tags: string[];
    created_at: string;
    updated_at?: string;
}

export interface Quote {
    text: string;
    page?: number;
    note?: string;
}

export interface ChapterNote {
    id: string;
    user_id?: string;
    book_id: string;
    chapter_number: number;
    chapter_title?: string;
    summary?: string;
    personal_thoughts?: string;
    key_lessons?: string;
    quotes: Quote[];
    ai_summary?: string;
    ai_reflection_questions?: string[];
    study_date: string;
    reading_minutes: number;
    created_at: string;
    updated_at?: string;
}

export interface BookProgress {
    book: Book;
    total_notes: number;
    total_quotes: number;
    total_reading_minutes: number;
    last_read_date?: string;
    chapters_noted: number[];
}

// Form types
export interface BookFormData {
    title: string;
    author: string;
    language: BookLanguage;
    genre: BookGenre;
    total_chapters: string;
    description: string;
    tags: string[];
    cover_file?: File;
}

export interface ChapterNoteFormData {
    chapter_number: number;
    chapter_title: string;
    summary: string;
    personal_thoughts: string;
    key_lessons: string;
    quotes: Quote[];
    study_date: string;
    reading_minutes: number;
}

// Label maps
export const LANGUAGE_LABELS: Record<BookLanguage, string> = {
    vietnamese: 'Tiếng Việt',
    english: 'Tiếng Anh',
    japanese: 'Tiếng Nhật',
    other: 'Khác',
};

export const LANGUAGE_BADGES: Record<BookLanguage, { label: string; color: string; bg: string }> = {
    vietnamese: { label: 'VI', color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.1)' },
    english: { label: 'EN', color: '#10B981', bg: 'rgba(16, 185, 129, 0.1)' },
    japanese: { label: 'JP', color: '#6366F1', bg: 'rgba(99, 102, 241, 0.1)' },
    other: { label: '??', color: '#A3A3A3', bg: 'rgba(163, 163, 163, 0.1)' },
};

export const GENRE_LABELS: Record<BookGenre, string> = {
    'self-help': 'Phát triển bản thân',
    novel: 'Tiểu thuyết',
    skill: 'Kỹ năng',
    other: 'Khác',
};

export const STATUS_LABELS: Record<BookStatus, string> = {
    reading: 'Đang đọc',
    completed: 'Đã đọc xong',
    paused: 'Tạm dừng',
    plan_to_read: 'Dự định đọc',
};
