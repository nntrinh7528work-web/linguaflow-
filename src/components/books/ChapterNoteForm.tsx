'use client';

import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Sparkles, Plus, Save, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Book, ChapterNote, ChapterNoteFormData, Quote } from '@/types/books';
import { QuoteInput } from './QuoteInput';
import { getTodayDate } from '@/lib/utils';

interface ChapterNoteFormProps {
    book: Book;
    existingNote?: ChapterNote;
    onSave: (data: ChapterNoteFormData) => Promise<void>;
}

const DRAFT_KEY_PREFIX = 'linguaflow_chapter_draft_';

const INITIAL_FORM: ChapterNoteFormData = {
    chapter_number: 1,
    chapter_title: '',
    summary: '',
    personal_thoughts: '',
    key_lessons: '',
    quotes: [],
    study_date: getTodayDate(),
    reading_minutes: 0,
};

export function ChapterNoteForm({ book, existingNote, onSave }: ChapterNoteFormProps) {
    const router = useRouter();
    const draftKey = `${DRAFT_KEY_PREFIX}${book.id}`;
    const autoSaveRef = useRef<ReturnType<typeof setTimeout>>();

    const [form, setForm] = useState<ChapterNoteFormData>(() => {
        if (existingNote) {
            return {
                chapter_number: existingNote.chapter_number,
                chapter_title: existingNote.chapter_title || '',
                summary: existingNote.summary || '',
                personal_thoughts: existingNote.personal_thoughts || '',
                key_lessons: existingNote.key_lessons || '',
                quotes: existingNote.quotes || [],
                study_date: existingNote.study_date || getTodayDate(),
                reading_minutes: existingNote.reading_minutes || 0,
            };
        }
        // Try to restore draft
        if (typeof window !== 'undefined') {
            try {
                const draft = localStorage.getItem(draftKey);
                if (draft) return { ...INITIAL_FORM, ...JSON.parse(draft) };
            } catch { }
        }
        return {
            ...INITIAL_FORM,
            chapter_number: (book.current_chapter || 0) + 1,
        };
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [draftSaved, setDraftSaved] = useState(false);

    // Auto-save draft every 60s
    useEffect(() => {
        if (existingNote) return; // Don't auto-draft when editing
        const interval = setInterval(() => {
            try {
                localStorage.setItem(draftKey, JSON.stringify(form));
                setDraftSaved(true);
                setTimeout(() => setDraftSaved(false), 2000);
            } catch { }
        }, 60000);
        return () => clearInterval(interval);
    }, [form, draftKey, existingNote]);

    function updateForm(partial: Partial<ChapterNoteFormData>) {
        setForm(f => ({ ...f, ...partial }));
    }

    function addQuote() {
        updateForm({ quotes: [...form.quotes, { text: '', page: undefined, note: undefined }] });
    }

    function updateQuote(index: number, updated: Quote) {
        const quotes = [...form.quotes];
        quotes[index] = updated;
        updateForm({ quotes });
    }

    function removeQuote(index: number) {
        updateForm({ quotes: form.quotes.filter((_, i) => i !== index) });
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (form.chapter_number < 1) {
            setError('Số chương phải lớn hơn 0');
            return;
        }
        setSaving(true);
        setError('');
        try {
            await onSave(form);
            // Clear draft on successful save
            if (!existingNote) {
                try { localStorage.removeItem(draftKey); } catch { }
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="chapter-form-page">
            {/* Sticky header */}
            <div className="chapter-form-header">
                <button
                    className="btn btn-ghost"
                    onClick={() => router.back()}
                    aria-label="Quay lại"
                >
                    <ArrowLeft size={18} />
                </button>
                <div className="chapter-form-header-title">
                    <span className="chapter-form-book-name">{book.title}</span>
                    <span className="chapter-form-subtitle">
                        {existingNote ? 'Chỉnh sửa ghi chép' : 'Ghi chép chương mới'}
                    </span>
                </div>
                <div className="chapter-form-header-actions">
                    {draftSaved && (
                        <span className="draft-saved-indicator">Đã lưu nháp</span>
                    )}
                    <div className="chapter-ai-badge">
                        <Sparkles size={14} />
                        <span>AI hỗ trợ</span>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="chapter-form-body">
                {/* Chapter number + title row */}
                <div className="form-row-2">
                    <div className="form-group">
                        <label className="form-label">
                            Chương <span className="form-required">*</span>
                        </label>
                        <input
                            className="input"
                            type="number"
                            min="1"
                            value={form.chapter_number}
                            onChange={e => updateForm({ chapter_number: parseInt(e.target.value) || 1 })}
                            required
                        />
                    </div>
                    <div className="form-group" style={{ flex: 3 }}>
                        <label className="form-label">Tiêu đề chương (tùy chọn)</label>
                        <input
                            className="input"
                            placeholder="The Cardinal Rule of Behavior Change..."
                            value={form.chapter_title}
                            onChange={e => updateForm({ chapter_title: e.target.value })}
                        />
                    </div>
                </div>

                {/* Date + Reading time */}
                <div className="form-row-2">
                    <div className="form-group">
                        <label className="form-label">Ngày đọc</label>
                        <input
                            className="input"
                            type="date"
                            value={form.study_date}
                            onChange={e => updateForm({ study_date: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Thời gian đọc (phút)</label>
                        <input
                            className="input"
                            type="number"
                            min="0"
                            placeholder="25"
                            value={form.reading_minutes || ''}
                            onChange={e => updateForm({ reading_minutes: parseInt(e.target.value) || 0 })}
                        />
                    </div>
                </div>

                {/* Summary */}
                <div className="form-group">
                    <label className="form-label form-label-section">
                        📝 Tóm tắt nội dung
                    </label>
                    <textarea
                        className="input textarea"
                        placeholder="Chương này nói về gì? Những ý chính là gì?..."
                        rows={5}
                        value={form.summary}
                        onChange={e => updateForm({ summary: e.target.value })}
                    />
                </div>

                {/* Personal thoughts */}
                <div className="form-group">
                    <label className="form-label form-label-section">
                        💭 Cảm nhận cá nhân
                    </label>
                    <textarea
                        className="input textarea"
                        placeholder="Bạn cảm thấy thế nào về nội dung chương này? Điều gì ấn tượng nhất với bạn?..."
                        rows={5}
                        value={form.personal_thoughts}
                        onChange={e => updateForm({ personal_thoughts: e.target.value })}
                    />
                </div>

                {/* Key lessons */}
                <div className="form-group">
                    <label className="form-label form-label-section">
                        🎯 Bài học rút ra
                    </label>
                    <textarea
                        className="input textarea"
                        placeholder="1. Thiết kế môi trường thay vì dựa vào ý chí&#10;2. Đặt sách trên bàn để đọc mỗi tối&#10;3. Giảm ma sát cho thói quen tốt..."
                        rows={5}
                        value={form.key_lessons}
                        onChange={e => updateForm({ key_lessons: e.target.value })}
                    />
                </div>

                {/* Quotes */}
                <div className="form-group">
                    <label className="form-label form-label-section">
                        💬 Câu trích dẫn hay
                    </label>
                    <div className="quotes-list">
                        {form.quotes.map((q, i) => (
                            <QuoteInput
                                key={i}
                                quote={q}
                                index={i}
                                onChange={updateQuote}
                                onRemove={removeQuote}
                            />
                        ))}
                    </div>
                    <button
                        type="button"
                        className="btn btn-secondary add-quote-btn"
                        onClick={addQuote}
                    >
                        <Plus size={14} />
                        Thêm trích dẫn
                    </button>
                </div>

                {error && <p className="form-error">{error}</p>}

                {/* Submit */}
                <div className="chapter-form-footer">
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => router.back()}
                    >
                        Hủy
                    </button>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={saving}
                    >
                        {saving ? (
                            <>
                                <Loader2 size={16} className="spin" />
                                Đang lưu...
                            </>
                        ) : (
                            <>
                                <Save size={16} />
                                Lưu ghi chép chương
                            </>
                        )}
                    </button>
                </div>

                <p className="ai-post-save-note">
                    <Sparkles size={12} />
                    AI sẽ tự động tóm tắt và tạo câu hỏi suy ngẫm sau khi bạn lưu
                </p>
            </form>
        </div>
    );
}
