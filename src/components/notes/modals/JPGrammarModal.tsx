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

export function JPGrammarModal({ isOpen, onClose, onSave, initialData }: Props) {
    const [pattern, setPattern] = useState(initialData?.pattern || '');
    const [romaji, setRomaji] = useState(initialData?.pattern_romaji || '');
    const [explanation, setExplanation] = useState(initialData?.explanation_vi || '');
    const [notes, setNotes] = useState(initialData?.usage_notes || '');
    const [difficulty, setDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>(initialData?.difficulty || 'beginner');
    const [jlpt, setJlpt] = useState(initialData?.jlpt_level || 'N5');
    const [sentences, setSentences] = useState<any[]>(initialData?.example_sentences || []);
    const [tags, setTags] = useState<string[]>(initialData?.tags || []);

    const [aiStatus, setAiStatus] = useState<AIStatus>('idle');

    useEffect(() => {
        if (isOpen && !initialData) {
            setPattern('');
            setRomaji('');
            setExplanation('');
            setNotes('');
            setDifficulty('beginner');
            setJlpt('N5');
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
                body: JSON.stringify({ type: 'jp_grammar', pattern: pattern }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            const result = data.result;
            if (result.pattern_romaji) setRomaji(result.pattern_romaji);
            if (result.explanation_vi) setExplanation(result.explanation_vi);
            if (result.usage_notes) setNotes(result.usage_notes);
            if (result.difficulty) setDifficulty(result.difficulty);
            if (result.jlpt_level) setJlpt(result.jlpt_level);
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
            pattern_romaji: romaji,
            explanation_vi: explanation,
            usage_notes: notes,
            difficulty,
            jlpt_level: jlpt,
            example_sentences: sentences,
            tags,
            assigned_category: 'jp_grammar'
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
                        {initialData ? 'Chỉnh sửa ngữ pháp' : '[JP] Thêm ngữ pháp mới'}
                    </h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </div>

                <div style={{ marginBottom: 24 }}>
                    <AIFillButton status={aiStatus} onClick={handleAutoFill} language="japanese" />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Mẫu câu / Pattern *</label>
                        <input
                            autoFocus
                            value={pattern}
                            onChange={(e) => setPattern(e.target.value)}
                            onBlur={() => pattern.trim() && !explanation && handleAutoFill()}
                            placeholder="VD: 〜てから"
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 15, outline: 'none' }}
                        />
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Romaji pattern</label>
                        <input
                            value={romaji}
                            onChange={(e) => setRomaji(e.target.value)}
                            placeholder="VD: ~te kara"
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none' }}
                        />
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Giải thích (Tiếng Việt) *</label>
                        <textarea
                            value={explanation}
                            onChange={(e) => setExplanation(e.target.value)}
                            placeholder="Cách dùng và cấu trúc..."
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none', minHeight: 100 }}
                        />
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Ghi chú cách dùng</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Sắc thái, điểm lưu ý..."
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none', minHeight: 80 }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Độ khó</label>
                            <select
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value as any)}
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none' }}
                            >
                                <option value="beginner">Sơ cấp</option>
                                <option value="intermediate">Trung cấp</option>
                                <option value="advanced">Nâng cao</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Cấp JLPT</label>
                            <select
                                value={jlpt}
                                onChange={(e) => setJlpt(e.target.value)}
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none' }}
                            >
                                <option value="N5">N5</option>
                                <option value="N4">N4</option>
                                <option value="N3">N3</option>
                                <option value="N2">N2</option>
                                <option value="N1">N1</option>
                                <option value="none">Không rõ</option>
                            </select>
                        </div>
                    </div>

                    <ExampleSentenceInput mode="jp" sentences={sentences} onChange={setSentences} />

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
                        style={{ flex: 1.5, padding: '12px', borderRadius: 10, background: (!pattern || !explanation) ? '#2E2E2E' : '#6366F1', color: 'white', fontWeight: 700, cursor: 'pointer', border: 'none' }}
                    >
                        {initialData ? 'Cập nhật' : 'Lưu ngữ pháp'}
                    </button>
                </div>
            </div>
        </div>
    );
}
