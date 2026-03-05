'use client';

import { useState, useCallback, useEffect } from 'react';
import { X, Save, Plus, Trash2 } from 'lucide-react';
import { AIFillButton, AIStatus } from '../shared/AIFillButton';
import { ExampleSentenceInput } from '../shared/ExampleSentenceInput';
import { TagInput } from '../shared/TagInput';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
    initialData?: any;
}

export function JPKanjiModal({ isOpen, onClose, onSave, initialData }: Props) {
    const [kanji, setKanji] = useState(initialData?.kanji || '');
    const [meaning, setMeaning] = useState(initialData?.meaning_vi || '');
    const [onyomi, setOnyomi] = useState<string[]>(initialData?.onyomi || []);
    const [kunyomi, setKunyomi] = useState<string[]>(initialData?.kunyomi || []);
    const [strokes, setStrokes] = useState<number>(initialData?.stroke_count || 0);
    const [jlpt, setJlpt] = useState(initialData?.jlpt_level || 'N5');
    const [examples, setExamples] = useState<string[]>(initialData?.example_words || []);
    const [sentences, setSentences] = useState<any[]>(initialData?.example_sentences || []);
    const [hook, setHook] = useState(initialData?.memory_hook || '');
    const [tags, setTags] = useState<string[]>(initialData?.tags || []);

    const [aiStatus, setAiStatus] = useState<AIStatus>('idle');

    useEffect(() => {
        if (isOpen && !initialData) {
            setKanji('');
            setMeaning('');
            setOnyomi([]);
            setKunyomi([]);
            setStrokes(0);
            setJlpt('N5');
            setExamples([]);
            setSentences([]);
            setHook('');
            setTags([]);
            setAiStatus('idle');
        }
    }, [isOpen, initialData]);

    const handleAutoFill = async () => {
        if (!kanji.trim()) return;
        setAiStatus('loading');

        try {
            const res = await fetch('/api/ai/auto-fill', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'jp_kanji', word: kanji }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            const result = data.result;
            if (result.meaning_vi) setMeaning(result.meaning_vi);
            if (result.onyomi) setOnyomi(result.onyomi);
            if (result.kunyomi) setKunyomi(result.kunyomi);
            if (result.stroke_count) setStrokes(result.stroke_count);
            if (result.jlpt_level) setJlpt(result.jlpt_level);
            if (result.example_words) setExamples(result.example_words);
            if (result.example_sentences) setSentences(result.example_sentences);
            if (result.memory_hook) setHook(result.memory_hook);

            setAiStatus('success');
            setTimeout(() => setAiStatus('idle'), 2000);
        } catch (err) {
            setAiStatus('error');
        }
    };

    const save = () => {
        if (!kanji || !meaning) return;
        onSave({
            kanji,
            meaning_vi: meaning,
            onyomi,
            kunyomi,
            stroke_count: strokes,
            jlpt_level: jlpt,
            example_words: examples,
            example_sentences: sentences,
            memory_hook: hook,
            tags,
            assigned_category: 'jp_kanji'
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
                        {initialData ? 'Chỉnh sửa Hán tự' : '[JP] Thêm hán tự mới'}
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
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Hán tự *</label>
                        <input
                            autoFocus
                            value={kanji}
                            onChange={(e) => setKanji(e.target.value)}
                            onBlur={() => kanji.trim() && !meaning && handleAutoFill()}
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 20, outline: 'none', textAlign: 'center' }}
                        />
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Nghĩa (Tiếng Việt) *</label>
                        <input
                            value={meaning}
                            onChange={(e) => setMeaning(e.target.value)}
                            placeholder="ăn, thực phẩm"
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none' }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Âm On'yomi</label>
                            <input
                                value={onyomi.join(' · ')}
                                onChange={(e) => setOnyomi(e.target.value.split(/[·, ]+/).filter(Boolean))}
                                placeholder="ショク · ジキ"
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none' }}
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Âm Kun'yomi</label>
                            <input
                                value={kunyomi.join(' · ')}
                                onChange={(e) => setKunyomi(e.target.value.split(/[·, ]+/).filter(Boolean))}
                                placeholder="た.べる · く.う"
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none' }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Số nét</label>
                            <input
                                type="number"
                                value={strokes}
                                onChange={(e) => setStrokes(parseInt(e.target.value) || 0)}
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none' }}
                            />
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

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Từ chứa hán tự này</label>
                        <input
                            value={examples.join(' · ')}
                            onChange={(e) => setExamples(e.target.value.split(/[·, ]+/).filter(Boolean))}
                            placeholder="VD: 食べる · 食事 · 食料"
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none' }}
                        />
                    </div>

                    <ExampleSentenceInput mode="jp" sentences={sentences} onChange={setSentences} />

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>💡 Mẹo nhớ</label>
                        <textarea
                            value={hook}
                            onChange={(e) => setHook(e.target.value)}
                            placeholder="Hình ảnh hoặc câu chuyện ghi nhớ..."
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none', minHeight: 80 }}
                        />
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Tags</label>
                        <TagInput tags={tags} onChange={setTags} />
                    </div>
                </div>

                <div style={{ marginTop: 32, display: 'flex', gap: 12, paddingTop: 20, borderTop: '1px solid #2E2E2E' }}>
                    <button onClick={onClose} style={{ flex: 1, padding: '12px', borderRadius: 10, background: 'transparent', border: '1px solid #2E2E2E', color: 'white', fontWeight: 600, cursor: 'pointer' }}>Hủy</button>
                    <button
                        onClick={save}
                        disabled={!kanji || !meaning}
                        style={{ flex: 1.5, padding: '12px', borderRadius: 10, background: (!kanji || !meaning) ? '#2E2E2E' : '#6366F1', color: 'white', fontWeight: 700, cursor: 'pointer', border: 'none' }}
                    >
                        {initialData ? 'Cập nhật' : 'Lưu hán tự'}
                    </button>
                </div>
            </div>
        </div>
    );
}
