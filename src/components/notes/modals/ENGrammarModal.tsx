'use client';

import { useState, useCallback, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { AIFillButton, AIStatus } from '../shared/AIFillButton';
import { ExampleSentenceInput } from '../shared/ExampleSentenceInput';
import { TagInput } from '../shared/TagInput';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
    initialData?: any;
}

export function ENGrammarModal({ isOpen, onClose, onSave, initialData }: Props) {
    const [pattern, setPattern] = useState(initialData?.pattern || '');
    const [explanation, setExplanation] = useState(initialData?.explanation_vi || '');
    const [notes, setNotes] = useState(initialData?.usage_notes || '');
    const [difficulty, setDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>(initialData?.difficulty || 'beginner');
    const [category, setCategory] = useState(initialData?.category || 'tense');
    const [mistakes, setMistakes] = useState(initialData?.common_mistakes || '');
    const [sentences, setSentences] = useState<any[]>(initialData?.example_sentences || []);
    const [tags, setTags] = useState<string[]>(initialData?.tags || []);

    const [aiStatus, setAiStatus] = useState<AIStatus>('idle');

    useEffect(() => {
        if (isOpen && !initialData) {
            setPattern('');
            setExplanation('');
            setNotes('');
            setDifficulty('beginner');
            setCategory('tense');
            setMistakes('');
            setSentences([]);
            setTags([]);
            setAiStatus('idle');
        }
    }, [isOpen, initialData]);

    const handleAutoFill = async () => {
        if (!pattern.trim()) return;
        setAiStatus('loading');

        try {
            const res = await fetch('/api/ai/auto-fill', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'en_grammar', pattern: pattern }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            const result = data.result;
            if (result.explanation_vi) setExplanation(result.explanation_vi);
            if (result.usage_notes) setNotes(result.usage_notes);
            if (result.difficulty) setDifficulty(result.difficulty);
            if (result.category) setCategory(result.category);
            if (result.common_mistakes) setMistakes(result.common_mistakes);
            if (result.example_sentences) setSentences(result.example_sentences);
            if (result.tags) setTags(result.tags);

            setAiStatus('success');
            setTimeout(() => setAiStatus('idle'), 2000);
        } catch (err) {
            setAiStatus('error');
        }
    };

    const save = () => {
        if (!pattern || !explanation) return;
        onSave({
            pattern,
            explanation_vi: explanation,
            usage_notes: notes,
            difficulty,
            category,
            common_mistakes: mistakes,
            example_sentences: sentences,
            tags,
            assigned_category: 'en_grammar'
        });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
            <div
                className="modal-content animate-slide-up"
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '95%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto',
                    background: '#1A1A1A', border: '1px solid #2E2E2E', borderRadius: 16,
                    padding: 24
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                        {initialData ? 'Edit Grammar' : '[ENG] Thêm ngữ pháp mới'}
                    </h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </div>

                <div style={{ marginBottom: 24 }}>
                    <AIFillButton status={aiStatus} onClick={handleAutoFill} language="english" />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Mẫu câu / Pattern *</label>
                        <input
                            autoFocus
                            value={pattern}
                            onChange={(e) => setPattern(e.target.value)}
                            onBlur={() => pattern.trim() && !explanation && handleAutoFill()}
                            placeholder="VD: not only... but also..."
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 15, outline: 'none' }}
                        />
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Giải thích (Tiếng Việt) *</label>
                        <textarea
                            value={explanation}
                            onChange={(e) => setExplanation(e.target.value)}
                            placeholder="Cấu trúc và ý nghĩa..."
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none', minHeight: 100 }}
                        />
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Ghi chú cách dùng</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none', minHeight: 60 }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Độ khó</label>
                            <select
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value as any)}
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 13, outline: 'none' }}
                            >
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Phân loại</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 13, outline: 'none' }}
                            >
                                <option value="tense">Thì (Tense)</option>
                                <option value="conditional">Điều kiện</option>
                                <option value="modal">Modal Verbs</option>
                                <option value="passive">Bị động</option>
                                <option value="reported_speech">Gián tiếp</option>
                                <option value="emphasis">Nhấn mạnh</option>
                                <option value="other">Khác</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>⚠️ Lỗi người Việt hay mắc</label>
                        <textarea
                            value={mistakes}
                            onChange={(e) => setMistakes(e.target.value)}
                            placeholder="VD: Không đảo ngữ..."
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none', minHeight: 80 }}
                        />
                    </div>

                    <ExampleSentenceInput mode="en" sentences={sentences} onChange={setSentences} />

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Tags</label>
                        <TagInput tags={tags} onChange={setTags} />
                    </div>
                </div>

                <div style={{ marginTop: 32, display: 'flex', gap: 12, paddingTop: 20, borderTop: '1px solid #2E2E2E' }}>
                    <button onClick={onClose} style={{ flex: 1, padding: '12px', borderRadius: 10, background: 'transparent', border: '1px solid #2E2E2E', color: 'white', fontWeight: 600, cursor: 'pointer' }}>Hủy</button>
                    <button
                        onClick={save}
                        disabled={!pattern || !explanation}
                        style={{ flex: 1.5, padding: '12px', borderRadius: 10, background: (!pattern || !explanation) ? '#2E2E2E' : '#10B981', color: 'white', fontWeight: 700, cursor: 'pointer', border: 'none' }}
                    >
                        {initialData ? 'Update' : 'Lưu ngữ pháp'}
                    </button>
                </div>
            </div>
        </div>
    );
}
