'use client';

import { useState, useRef } from 'react';
import { X, Upload, BookOpen, Plus, Tag } from 'lucide-react';
import {
    Book, BookFormData, BookLanguage, BookGenre,
    LANGUAGE_LABELS, GENRE_LABELS,
} from '@/types/books';
import { getTodayDate } from '@/lib/utils';

interface AddBookModalProps {
    onClose: () => void;
    onAdd: (book: Partial<Book>, coverFile?: File) => Promise<void>;
}

const INITIAL_FORM: BookFormData = {
    title: '',
    author: '',
    language: 'vietnamese',
    genre: 'self-help',
    total_chapters: '',
    description: '',
    tags: [],
};

export function AddBookModal({ onClose, onAdd }: AddBookModalProps) {
    const [form, setForm] = useState<BookFormData>(INITIAL_FORM);
    const [tagInput, setTagInput] = useState('');
    const [coverPreview, setCoverPreview] = useState<string | null>(null);
    const [coverFile, setCoverFile] = useState<File | undefined>();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate type
        if (!file.type.startsWith('image/')) {
            setError('Vui lòng chọn file ảnh');
            return;
        }

        setCoverFile(file);
        const reader = new FileReader();
        reader.onload = (ev) => setCoverPreview(ev.target?.result as string);
        reader.readAsDataURL(file);
    };

    const handleTagKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && tagInput.trim()) {
            e.preventDefault();
            const t = tagInput.trim().toLowerCase();
            if (!form.tags.includes(t)) {
                setForm(f => ({ ...f, tags: [...f.tags, t] }));
            }
            setTagInput('');
        }
    };

    const removeTag = (tag: string) => {
        setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.title.trim()) {
            setError('Vui lòng nhập tên sách');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const bookData: Partial<Book> = {
                title: form.title.trim(),
                author: form.author.trim() || undefined,
                language: form.language,
                genre: form.genre,
                total_chapters: form.total_chapters ? parseInt(form.total_chapters) : undefined,
                description: form.description.trim() || undefined,
                tags: form.tags,
                status: 'reading',
                current_chapter: 0,
                started_date: getTodayDate(),
            };
            await onAdd(bookData, coverFile);
            onClose();
        } catch {
            setError('Có lỗi xảy ra, vui lòng thử lại');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-container modal-lg"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="modal-header">
                    <div className="modal-title-row">
                        <BookOpen size={20} className="modal-title-icon" />
                        <h2 className="modal-title">Thêm sách mới</h2>
                    </div>
                    <button className="modal-close" onClick={onClose} aria-label="Đóng">
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-body">
                    {/* Cover upload */}
                    <div className="book-form-cover-row">
                        <div
                            className="book-cover-upload"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {coverPreview ? (
                                <img src={coverPreview} alt="Bìa sách" className="book-cover-preview" />
                            ) : (
                                <div className="book-cover-placeholder">
                                    <BookOpen size={32} className="book-cover-placeholder-icon" />
                                </div>
                            )}
                        </div>
                        <div className="book-cover-upload-info">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload size={14} />
                                Chọn ảnh bìa
                            </button>
                            <p className="book-cover-upload-hint">hoặc để trống (dùng bìa mặc định)</p>
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleCoverChange}
                            style={{ display: 'none' }}
                        />
                    </div>

                    {/* Title */}
                    <div className="form-group">
                        <label className="form-label">
                            Tên sách <span className="form-required">*</span>
                        </label>
                        <input
                            className="input"
                            placeholder="Ví dụ: Atomic Habits"
                            value={form.title}
                            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                            required
                        />
                    </div>

                    {/* Author */}
                    <div className="form-group">
                        <label className="form-label">Tác giả</label>
                        <input
                            className="input"
                            placeholder="Ví dụ: James Clear"
                            value={form.author}
                            onChange={e => setForm(f => ({ ...f, author: e.target.value }))}
                        />
                    </div>

                    {/* Language + Genre row */}
                    <div className="form-row-2">
                        <div className="form-group">
                            <label className="form-label">Ngôn ngữ sách</label>
                            <select
                                className="input"
                                value={form.language}
                                onChange={e => setForm(f => ({ ...f, language: e.target.value as BookLanguage }))}
                            >
                                {(Object.entries(LANGUAGE_LABELS) as [BookLanguage, string][]).map(([val, label]) => (
                                    <option key={val} value={val}>{label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Thể loại</label>
                            <select
                                className="input"
                                value={form.genre}
                                onChange={e => setForm(f => ({ ...f, genre: e.target.value as BookGenre }))}
                            >
                                {(Object.entries(GENRE_LABELS) as [BookGenre, string][]).map(([val, label]) => (
                                    <option key={val} value={val}>{label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Total chapters */}
                    <div className="form-group">
                        <label className="form-label">Tổng số chương (ước tính)</label>
                        <input
                            className="input"
                            type="number"
                            min="1"
                            placeholder="Ví dụ: 20"
                            value={form.total_chapters}
                            onChange={e => setForm(f => ({ ...f, total_chapters: e.target.value }))}
                        />
                        <p className="form-hint">← Có thể cập nhật sau</p>
                    </div>

                    {/* Description */}
                    <div className="form-group">
                        <label className="form-label">Mô tả ngắn (tùy chọn)</label>
                        <textarea
                            className="input textarea"
                            placeholder="Cuốn sách về cách xây dựng thói quen tốt..."
                            rows={3}
                            value={form.description}
                            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                        />
                    </div>

                    {/* Tags */}
                    <div className="form-group">
                        <label className="form-label">Tags (Enter để thêm)</label>
                        <div className="tag-input-wrapper">
                            {form.tags.map(t => (
                                <span key={t} className="tag-chip">
                                    {t}
                                    <button
                                        type="button"
                                        className="tag-chip-remove"
                                        onClick={() => removeTag(t)}
                                        aria-label={`Xóa tag ${t}`}
                                    >
                                        <X size={10} />
                                    </button>
                                </span>
                            ))}
                            <input
                                className="tag-chip-input"
                                placeholder="thêm tag..."
                                value={tagInput}
                                onChange={e => setTagInput(e.target.value)}
                                onKeyDown={handleTagKeyDown}
                            />
                        </div>
                    </div>

                    {error && <p className="form-error">{error}</p>}

                    {/* Footer */}
                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner" />
                                    Đang thêm...
                                </>
                            ) : (
                                <>
                                    <Plus size={16} />
                                    Thêm sách
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
