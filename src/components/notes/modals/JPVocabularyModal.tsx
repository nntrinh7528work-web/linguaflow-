'use client';

import { useState, useCallback, useEffect } from 'react';
import { X, Save, Plus, Trash2, Edit2 } from 'lucide-react';
import { AIFillButton, AIStatus } from '../shared/AIFillButton';
import { ExampleSentenceInput } from '../shared/ExampleSentenceInput';
import { TagInput } from '../shared/TagInput';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
    initialData?: any;
}

export function JPVocabularyModal({ isOpen, onClose, onSave, initialData }: Props) {
    const [word, setWord] = useState(initialData?.word || '');
    const [reading, setReading] = useState(initialData?.reading_hiragana || '');
    const [romaji, setRomaji] = useState(initialData?.reading_romaji || '');
    const [meaning, setMeaning] = useState(initialData?.meaning_vi || '');
    const [type, setType] = useState(initialData?.word_type || 'noun');
    const [jlpt, setJlpt] = useState(initialData?.jlpt_level || 'N5');
    const [kanjiList, setKanjiList] = useState<any[]>(initialData?.kanji_list || []);
    const [sentences, setSentences] = useState<any[]>(initialData?.example_sentences || []);
    const [hook, setHook] = useState(initialData?.memory_hook || '');
    const [tags, setTags] = useState<string[]>(initialData?.tags || []);

    const [aiStatus, setAiStatus] = useState<AIStatus>('idle');

    // Reset data when opening for new entry
    useEffect(() => {
        if (isOpen && !initialData) {
            setWord('');
            setReading('');
            setRomaji('');
            setMeaning('');
            setType('noun');
            setJlpt('N5');
            setKanjiList([]);
            setSentences([]);
            setHook('');
            setTags([]);
            setAiStatus('idle');
        }
    }, [isOpen, initialData]);

    const handleAutoFill = async () => {
        if (!word.trim()) return;
        setAiStatus('loading');

        try {
            const res = await fetch('/api/ai/auto-fill', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'jp_vocabulary',
                    word: word
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'AI Error');

            const result = data.result;
            if (result.reading_hiragana) setReading(result.reading_hiragana);
            if (result.reading_romaji) setRomaji(result.reading_romaji);
            if (result.meaning_vi) setMeaning(result.meaning_vi);
            if (result.word_type) setType(result.word_type);
            if (result.jlpt_level) setJlpt(result.jlpt_level);
            if (result.kanji_list) setKanjiList(result.kanji_list);
            if (result.example_sentences) setSentences(result.example_sentences);
            if (result.memory_hook) setHook(result.memory_hook);
            if (result.tags) setTags(result.tags);

            setAiStatus('success');
            setTimeout(() => setAiStatus('idle'), 2000);
        } catch (err) {
            console.error(err);
            setAiStatus('error');
        }
    };

    const handleBlur = () => {
        if (word.trim() && !reading && !meaning) {
            handleAutoFill();
        }
    };

    const save = () => {
        if (!word || !meaning) return;
        onSave({
            word,
            reading_hiragana: reading,
            reading_romaji: romaji,
            meaning_vi: meaning,
            word_type: type,
            jlpt_level: jlpt,
            kanji_list: kanjiList,
            example_sentences: sentences,
            memory_hook: hook,
            tags,
            assigned_category: 'jp_vocabulary'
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
                    padding: 24, position: 'relative'
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                        {initialData ? 'Chỉnh sửa từ vựng' : '[JP] Thêm từ vựng mới'}
                    </h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </div>

                <div style={{ marginBottom: 24 }}>
                    <AIFillButton status={aiStatus} onClick={handleAutoFill} language="japanese" />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {/* Main Word */}
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Từ *</label>
                        <input
                            autoFocus
                            value={word}
                            onChange={(e) => setWord(e.target.value)}
                            onBlur={handleBlur}
                            placeholder="Nhập từ, kana, hoặc kanji"
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 15, outline: 'none' }}
                            className="focus-indigo"
                        />
                    </div>

                    {/* Reading & Romaji */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Cách đọc (Hiragana)</label>
                            <input
                                value={reading}
                                onChange={(e) => setReading(e.target.value)}
                                placeholder="たべる"
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none' }}
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Romaji</label>
                            <input
                                value={romaji}
                                onChange={(e) => setRomaji(e.target.value)}
                                placeholder="taberu"
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none' }}
                            />
                        </div>
                    </div>

                    {/* Meaning */}
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Nghĩa (Tiếng Việt) *</label>
                        <input
                            value={meaning}
                            onChange={(e) => setMeaning(e.target.value)}
                            placeholder="ăn, ăn uống"
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none' }}
                        />
                    </div>

                    {/* Type & JLPT */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Loại từ</label>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none' }}
                            >
                                <option value="verb">Động từ</option>
                                <option value="noun">Danh từ</option>
                                <option value="i-adj">Tính từ -い</option>
                                <option value="na-adj">Tính từ -な</option>
                                <option value="adverb">Trạng từ</option>
                                <option value="expression">Thành ngữ</option>
                                <option value="particle">Từ đệm / Trợ từ</option>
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

                    {/* Kanji Section */}
                    <div style={{ borderTop: '1px solid #2E2E2E', paddingTop: 20 }}>
                        <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 }}>
                            ── Kanji trong từ này ──
                        </h3>
                        {kanjiList.map((k, idx) => (
                            <div key={idx} style={{ padding: 12, background: '#111', borderRadius: 10, border: '1px solid #2E2E2E', marginBottom: 12, position: 'relative' }}>
                                <button onClick={() => setKanjiList(kanjiList.filter((_, i) => i !== idx))} style={{ position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer' }}>
                                    <Trash2 size={14} />
                                </button>
                                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{k.kanji}</div>
                                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>{k.onyomi?.join(', ')} / {k.kunyomi?.join(', ')}</div>
                                <div style={{ fontSize: 13 }}>{k.meaning_vi}</div>
                            </div>
                        ))}
                        <button
                            onClick={() => setKanjiList([...kanjiList, { kanji: '', onyomi: [], kunyomi: [], meaning_vi: '' }])}
                            style={{ fontSize: 12, background: 'none', border: 'none', color: '#6366F1', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                        >
                            <Plus size={14} /> Thêm kanji thủ công
                        </button>
                    </div>

                    {/* Sentences Section */}
                    <ExampleSentenceInput mode="jp" sentences={sentences} onChange={setSentences} />

                    {/* Hook */}
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>💡 Mẹo nhớ</label>
                        <textarea
                            value={hook}
                            onChange={(e) => setHook(e.target.value)}
                            placeholder="Mẹo nhớ từ vựng này..."
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none', minHeight: 80, resize: 'vertical' }}
                        />
                    </div>

                    {/* Tags */}
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Tags</label>
                        <TagInput tags={tags} onChange={setTags} />
                    </div>
                </div>

                <div style={{ marginTop: 32, display: 'flex', gap: 12, paddingTop: 20, borderTop: '1px solid #2E2E2E' }}>
                    <button
                        onClick={onClose}
                        style={{ flex: 1, padding: '12px', borderRadius: 10, background: 'transparent', border: '1px solid #2E2E2E', color: 'white', fontWeight: 600, cursor: 'pointer' }}
                    >
                        Hủy
                    </button>
                    <button
                        onClick={save}
                        disabled={!word || !meaning}
                        style={{
                            flex: 1.5, padding: '12px', borderRadius: 10,
                            background: (!word || !meaning) ? '#2E2E2E' : '#6366F1',
                            color: 'white', fontWeight: 700, cursor: (!word || !meaning) ? 'not-allowed' : 'pointer', border: 'none'
                        }}
                    >
                        <Save size={18} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                        {initialData ? 'Cập nhật' : 'Lưu từ vựng'}
                    </button>
                </div>
            </div>

            <style jsx>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .focus-indigo:focus {
          border-color: #6366F1 !important;
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2);
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
        </div>
    );
}
